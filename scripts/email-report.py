#!/usr/bin/env python3
"""Emails the results of a "Playwright Tests" run, with one zipped report per language attached.

    python scripts/email-report.py <folder with one sub-folder per language report>

Settings come from the environment (GitHub secrets; the repo is public, so never put them in code):
  SMTP_HOST, SMTP_PORT (465 = SSL, anything else = STARTTLS; default 587), SMTP_USERNAME,
  SMTP_PASSWORD, MAIL_TO (comma-separated), MAIL_FROM (default: SMTP_USERNAME)
About the run: SUITE, APP_LANGUAGE, ENV, RUN_URL, TEST_RESULT (result of the test jobs).

Videos and traces are left out of the attachments (one trace can be 170 MB); the email links to
the run page, which has the complete reports.
"""
import io
import os
import re
import smtplib
import ssl
import sys
import zipfile
from email.message import EmailMessage
from pathlib import Path

LANGUAGES = {"en": "English", "hi": "Hindi", "te": "Telugu", "kn": "Kannada", "as": "Assamese"}
MAX_ATTACHMENTS = 15 * 1024 * 1024  # grows by a third when encoded; most mail servers stop at 20-25 MB
LEFT_OUT = {".zip", ".webm", ".mp4"}


def count(html: str, card: str) -> int:
    found = re.search(rf'class="card {card}"[^>]*><div class="value">(\d+)<', html)
    if not found:
        raise SystemExit(f"No '{card}' count in the report: has CustomTTAReporter.ts changed?")
    return int(found.group(1))


def zip_report(folder: Path) -> bytes:
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", zipfile.ZIP_DEFLATED) as archive:
        for file in sorted(folder.rglob("*")):
            if file.is_file() and file.suffix.lower() not in LEFT_OUT:
                archive.write(file, file.relative_to(folder))
    return data.getvalue()


def build(root: Path, env) -> EmailMessage:
    expected = list(LANGUAGES) if env["APP_LANGUAGE"] == "all" else [env["APP_LANGUAGE"]]
    lines, attachments, failed_total, missing = [], [], 0, False
    for lang in expected:
        name = LANGUAGES.get(lang, lang)
        index = next(iter(root.glob(f"report-*-{lang}/*/index.html")), None)
        if index is None:
            missing = True
            lines.append(f"{name}: no report was produced")
            continue
        html = index.read_text(encoding="utf-8")
        total, passed, failed, skipped = (count(html, c) for c in ("total", "passed", "failed", "skipped"))
        failed_total += failed
        lines.append(f"{name}: {passed} of {total} passed, {failed} failed, {skipped} skipped")
        attachments.append((f"report-{env['SUITE']}-{lang}.zip", zip_report(index.parent)))

    if failed_total:
        status = f"{failed_total} failed"
    elif missing or env["TEST_RESULT"] != "success":
        status = "did not finish"
    else:
        status = "all passed"

    body = [f"ALL app tests on {env['ENV']} ({env['SUITE']}): {status}.", "", *lines, ""]
    if status == "did not finish":
        body += ["Some tests did not run, so these counts may be incomplete. See the run page.", ""]
    attach = bool(attachments) and sum(len(data) for _, data in attachments) <= MAX_ATTACHMENTS
    if attach:
        body.append("To open a report, unzip the attachment and open index.html. Videos and traces of failed tests are only in the full report.")
    elif attachments:
        body.append("The reports are too large to attach.")
    body.append(f"Full reports (sign in to GitHub, then see Artifacts at the bottom): {env['RUN_URL']}")

    message = EmailMessage()
    message["Subject"] = f"ALL tests, {env['ENV']}: {status} ({env['SUITE']}, {', '.join(LANGUAGES.get(l, l) for l in expected)})"
    message["From"] = env.get("MAIL_FROM") or env["SMTP_USERNAME"]
    message["To"] = env["MAIL_TO"]
    message.set_content("\n".join(body))
    if attach:
        for filename, data in attachments:
            message.add_attachment(data, maintype="application", subtype="zip", filename=filename)
    return message


def main() -> None:
    env = os.environ
    absent = [k for k in ("SMTP_HOST", "SMTP_USERNAME", "SMTP_PASSWORD", "MAIL_TO") if not env.get(k)]
    if absent:
        print(f"::warning::No email sent. Missing GitHub secrets: {', '.join(absent)}")
        return
    message = build(Path(sys.argv[1]), env)
    host, port, tls = env["SMTP_HOST"], int(env.get("SMTP_PORT") or 587), ssl.create_default_context()
    if port == 465:
        server = smtplib.SMTP_SSL(host, port, timeout=60, context=tls)
    else:
        server = smtplib.SMTP(host, port, timeout=60)
        server.starttls(context=tls)
    with server:
        server.login(env["SMTP_USERNAME"], env["SMTP_PASSWORD"])
        server.send_message(message)
    print("Email sent.")


if __name__ == "__main__":
    main()
