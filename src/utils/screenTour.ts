import fs from 'fs';
import path from 'path';
import type { Page } from '@playwright/test';
import { resolveEnvName } from '../../config/environments';
import type { AppLanguage } from './languages';

/**
 * Screenshot collector for the mechanics tour (src/tests/tour/mechanics-tour.spec.ts).
 *
 * Screenshots go to screenshots/<env>-<lang>/<section>/<nn>-<kind>.png, where a section is one
 * mechanic in one level ("F2 · L1 Letter Train"). Each kind of screen is captured once per section.
 * Every capture is recorded in manifest.json, and index.html (the gallery) is rebuilt from it after
 * each capture, so a partial or re-run tour still has a complete gallery. Re-running a section
 * replaces that section's screenshots.
 */
export interface TourShot {
  section: string;
  kind: string;
  file: string;
  url: string;
  at: string;
}

interface Manifest {
  env: string;
  lang: string;
  sections: string[];
  shots: TourShot[];
}

/** Kinds shown right after an answer: give the feedback animation a moment to settle. */
const SETTLE = /feedback|answered|built|complete|passed|not-yet/;

export class ScreenTour {
  readonly dir: string;
  private section = '';
  private seen = new Set<string>();
  private resetSections = new Set<string>();

  constructor(private readonly lang: AppLanguage) {
    this.dir = path.resolve(__dirname, '../../screenshots', `${resolveEnvName()}-${lang.code}`);
  }

  /** Start (or restart) a section: its earlier screenshots are replaced. */
  begin(section: string): void {
    this.section = section;
    for (const key of [...this.seen]) if (key.startsWith(`${section}\u0000`)) this.seen.delete(key);
    if (!this.resetSections.has(section)) {
      const m = this.read();
      m.shots = m.shots.filter((s) => s.section !== section);
      fs.rmSync(path.join(this.dir, slug(section)), { recursive: true, force: true });
      if (!m.sections.includes(section)) m.sections.push(section);
      this.write(m);
      this.resetSections.add(section);
    }
  }

  has(kind: string | RegExp): boolean {
    for (const key of this.seen) {
      const [section, k] = key.split('\u0000');
      if (section === this.section && (typeof kind === 'string' ? k === kind : kind.test(k))) return true;
    }
    return false;
  }

  /** Screenshot `page` as `kind` in the current section, unless that kind was already captured. */
  async shot(page: Page, kind: string, { force = false } = {}): Promise<void> {
    const key = `${this.section}\u0000${kind}`;
    if (!force && this.seen.has(key)) return;
    this.seen.add(key);
    // Celebration screens animate confetti over the title for a couple of seconds.
    if (/complete|passed/.test(kind)) await page.waitForTimeout(2500);
    else if (SETTLE.test(kind)) await page.waitForTimeout(400);
    const m = this.read();
    const n = m.shots.filter((s) => s.section === this.section).length + 1;
    const file = path.join(slug(this.section), `${String(n).padStart(2, '0')}-${slug(kind)}.png`);
    fs.mkdirSync(path.join(this.dir, path.dirname(file)), { recursive: true });
    try {
      await page.screenshot({ path: path.join(this.dir, file), timeout: 10_000 });
    } catch (e) {
      console.warn(`[tour] screenshot "${kind}" failed: ${String(e).split('\n')[0]}`);
      return;
    }
    m.shots.push({ section: this.section, kind, file: file.split(path.sep).join('/'), url: page.url(), at: new Date().toISOString() });
    this.write(m);
  }

  /** The hook to pass as `onScreen` to FoundationPage / MasteryPage. */
  hook(page: Page): (kind: string) => Promise<void> {
    return (kind) => this.shot(page, kind);
  }

  private manifestPath() { return path.join(this.dir, 'manifest.json'); }

  private read(): Manifest {
    try {
      return JSON.parse(fs.readFileSync(this.manifestPath(), 'utf8')) as Manifest;
    } catch {
      return { env: resolveEnvName(), lang: this.lang.code, sections: [], shots: [] };
    }
  }

  private write(m: Manifest): void {
    fs.mkdirSync(this.dir, { recursive: true });
    fs.writeFileSync(this.manifestPath(), JSON.stringify(m, null, 2));
    fs.writeFileSync(path.join(this.dir, 'index.html'), gallery(m, this.lang));
  }
}

/** A file-name-safe version of a label; keeps letters of any script. */
function slug(s: string): string {
  return s.normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'screen';
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

function gallery(m: Manifest, lang: AppLanguage): string {
  const sections = m.sections.filter((s) => m.shots.some((x) => x.section === s));
  const levels = [...new Set(sections.map((s) => s.split(' · ')[0]))];
  const nav = levels.map((l) => `<a href="#${esc(slug(l))}">${esc(l)}</a>`).join('');
  const body = levels.map((level) => {
    const parts = sections.filter((s) => s.split(' · ')[0] === level).map((section) => {
      const shots = m.shots.filter((s) => s.section === section);
      const cards = shots.map((s) => `
        <figure>
          <a href="${esc(s.file)}" target="_blank"><img src="${esc(s.file)}" alt="${esc(s.kind)}" loading="lazy"></a>
          <figcaption>${esc(s.kind)}</figcaption>
        </figure>`).join('');
      return `<section><h3>${esc(section.split(' · ').slice(1).join(' · ') || section)} <span>${shots.length}</span></h3><div class="grid">${cards}</div></section>`;
    }).join('');
    return `<h2 id="${esc(slug(level))}">${esc(level)}</h2>${parts}`;
  }).join('');
  const updated = m.shots.map((s) => s.at).sort().at(-1) ?? '';
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ALL Mechanics Tour</title>
<style>
:root { --bg:#f7f7f5; --fg:#1c1c1a; --muted:#6b6b66; --card:#fff; --line:#e2e2dc; --accent:#2f5d8a; }
@media (prefers-color-scheme: dark) { :root { --bg:#161615; --fg:#ececea; --muted:#9a9a94; --card:#20201f; --line:#33332f; --accent:#8db4dc; } }
* { box-sizing:border-box; }
body { margin:0; background:var(--bg); color:var(--fg); font:15px/1.45 system-ui, sans-serif; }
header { position:sticky; top:0; background:var(--bg); border-bottom:1px solid var(--line); padding:12px 16px; z-index:1; }
header h1 { margin:0 0 4px; font-size:18px; }
header p { margin:0 0 8px; color:var(--muted); font-size:13px; }
nav { display:flex; flex-wrap:wrap; gap:6px; }
nav a { color:var(--accent); text-decoration:none; border:1px solid var(--line); border-radius:999px; padding:2px 10px; font-size:13px; }
main { padding:8px 16px 48px; max-width:1400px; margin:0 auto; }
h2 { margin:28px 0 4px; font-size:22px; scroll-margin-top:96px; }
h3 { margin:16px 0 8px; font-size:15px; }
h3 span { color:var(--muted); font-weight:400; font-size:13px; margin-left:6px; }
.grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:12px; }
figure { margin:0; background:var(--card); border:1px solid var(--line); border-radius:8px; overflow:hidden; }
figure img { display:block; width:100%; height:auto; border-bottom:1px solid var(--line); }
figcaption { padding:6px 10px; font-size:13px; color:var(--muted); overflow-wrap:anywhere; }
</style></head>
<body>
<header><h1>ALL mechanics tour — ${esc(m.env)}, ${esc(lang.code)}</h1>
<p>${m.shots.length} screenshots · last updated ${esc(updated.replace('T', ' ').slice(0, 16))} UTC · one node per mechanic, each screen kind once</p>
<nav>${nav}</nav></header>
<main>${body}</main>
</body></html>
`;
}
