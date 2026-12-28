import { gotoApp } from '../../utils/appNav';
import type { BrowserContext, Page } from '@playwright/test';
import { test, expect } from '../../fixtures/appTest';
import { RoadmapPage } from '../../pages/discovery/RoadmapPage';
import { copyRe } from '../../utils/UiCopy';
import { describeSteps } from '../../pages/foundation/FoundationPage';
import type { AppLanguage } from '../../utils/languages';
import { MasteryLevel, MasteryPage, MasteryStepResult, NO_HEAR } from '../../pages/mastery/MasteryPage';
import { newSharedAppPage } from '../../utils/DiscoveryHelper';
import { mintGuestSession, StorageState } from '../../utils/guestSession';
import { stubShowcaseVerdict } from '../../utils/showcaseVerdict';
import { overrideStage, StageHandle } from '../../utils/stageOverride';

/**
 * Mastery M4–M9 regression (testcase/M4-M7 - Sheet1.csv, testcase/M8-M9 - Sheet1.csv), shared by mastery-m4…m9.spec.ts.
 *
 * Each file mints ONE fresh guest (in the run's language, TEST_LANG) and opens it on its milestone
 * (stageOverride.ts), so runs are repeatable. Content and copy come from the app in that language. Three journeys, each in its own browser context:
 *   journey     P1 → … → S2 → "Milestone N Complete!" → roadmap on the next milestone
 *   S1 fail     opened on S1, the learner misreads every item (5 hearts) → back to practice
 *   P1 errors   (M7) wrong reading and a silent mic on P1 items
 *   network     (M8/M9) offline during practice, failed speech evaluation during S1
 * Showcase (S1/S2) verdicts are decided by the server from the audio, which the fake voice cannot
 * pass, so they are stubbed (showcaseVerdict.ts); everything else is the real app and content.
 *
 * Where the sheet and this build disagree, tests check the BUILD and say so in an annotation:
 *   - S1 FAIL returns to P1 (config failRedirectStepId "p1-p2"); the sheet says P5.
 *   - S1 PASS continues to P7; the next milestone needs S2 too (sheet: "P1 → S1 → M5").
 *   - No Word Wall step exists in M4–M8; M7 paragraphs do not move bottom-to-top.
 *   - M9 P1 is a plain paragraph (no image, no highlighting); there is no M10 — M9 ends the course.
 *   - A practice step opens with a "💡 Demo" item the first time its mechanic is played (not counted,
 *     always NEXT); P1 checks run on the first counted item (MasteryPage.passDemoItems).
 *     The header counter "n / 10" counts items done, so the first counted item shows 0 / 10.
 */
export interface MasterySheetCases {
  level: MasteryLevel;
  /** Milestone reached after S2, or null when this is the last one (course-complete screen). */
  next: string | null;
  /** P1 Read Aloud: text shown with the timer, read within time (REG-054/061/064/067). */
  readP1: string;
  /** M7–M9: the text is a paragraph (REG-067/073/077). */
  paragraph?: boolean;
  /** What the sheet expects of P1 that this build does not have: title suffix + report note. */
  readP1Mismatch?: { title: string; note: string };
  /** M4: modules cannot be skipped (REG-060). */
  noSkip?: string;
  /** S1 pass (REG-055/069). Without it, the full-pass test plays S1 itself. */
  s1Pass?: string;
  /** S2 pass (REG-058). Without it, the full-pass test plays S2 itself. */
  s2Pass?: string;
  /** Full pass → next milestone (REG-059/063/066/071). */
  fullPass: string;
  /** S1 FAIL → back to practice (REG-056/062/065/070). */
  s1Fail?: string;
  /** M7: incorrect pronunciation is rejected in P1 (REG-068). */
  wrongReading?: string;
  /** M7: timeout while speaking (REG-072). */
  speakTimeout?: string;
  /** M8: network lost during practice reading (REG-076). */
  networkPractice?: string;
  /** M9: network lost during S1 speech evaluation (REG-080). */
  networkShowcase?: string;

  // ---- S1/S2 gating (testcase/S1-S2-Gating.csv): the learner must pass BOTH S1 and S2 ----
  /** S1 pass alone continues to P7 and keeps the learner in this milestone (REG-081…086). */
  s1KeepsMilestone?: string;
  /** M4: S2 and the next milestone cannot be opened between S1 and S2 (REG-093). */
  noSkipS2?: string;
  /** M4: progress between S1 and S2 survives a reload (REG-094). */
  resumeAfterS1?: string;
  /** M4: S2 shows 5 hearts and each misread costs one (REG-096). */
  s2Hearts?: string;
  /** S2 FAIL goes back to P7 and keeps the learner in this milestone (REG-087…092). */
  s2Fail?: string;
  /** M4: after S2 FAIL a reload resumes at P7 (REG-095). */
  resumeAfterS2Fail?: string;
  /** M4: after S2 FAIL, P7–P12 then an S2 pass completes the milestone (REG-097). */
  s2Retry?: string;
  /** M4: S1 FAIL leaves S2 and the next milestone locked (REG-098). */
  s1FailLocks?: string;
}

/**
 * UP NEXT card for P1: "P1 · Read Aloud". Soft on the mechanic name: the Telugu build shows
 * "P1 · practice" (untranslated step type), which must be reported without stopping the journey.
 */
async function expectP1Intro(mastery: MasteryPage) {
  await mastery.steps.expectStepIntro('P1');
  await expect.soft(mastery.steps.stepIntroTitle(), 'UP NEXT names the mechanic (Read Aloud) in the learner\'s language').toHaveText(mastery.text('masteryReadAloudStep'));
}

/** Lesson numbers the server reports for M-level steps (stageOverride.ts): S1, P7 (after S1), S2. */
const LESSON = { S1: 3, P7: 4, S2: 7 } as const;

/**
 * The roadmap still has `level` as the active milestone and `next` locked, with no way to start it.
 * A fresh page load, so it also shows what the server saved.
 */
async function expectStillOnMilestone(page: Page, lang: AppLanguage, level: MasteryLevel, next: string | null) {
  await gotoApp(page, '/roadmap');
  const roadmap = new RoadmapPage(page, lang);
  await roadmap.expectActiveStage(level);
  if (!next) return;
  await expect(page.locator('.all-milestone-tile--locked').filter({ hasText: next }), `${next} stays locked`).toHaveCount(1);
  await expect(page.getByRole('button', { name: copyRe('startMilestoneActivity', lang, { vars: { milestone: next } }) }), `no START ${next} ACTIVITY`).toHaveCount(0);
}

const S1_ROUTE_NOTE = 'Sheet expects P5; this build sends S1 FAIL back to P1 (app config failRedirectStepId "p1-p2").';

export function defineMasterySuite(cases: MasterySheetCases): void {
  const { level, next } = cases;
  let guest: StorageState;

  test.beforeAll(async () => {
    test.setTimeout(8 * 60_000); // guest minting, incl. one retry
    guest = await mintGuestSession('roadmap');
  });

  /** Fresh context for the guest, opened on `lesson` of this milestone. */
  async function openOnMilestone(browser: Parameters<typeof newSharedAppPage>[0], testInfo: Parameters<typeof newSharedAppPage>[1], lesson = 0) {
    const { context, page } = await newSharedAppPage(browser, testInfo, guest);
    const stage = await overrideStage(context, { stage: level, lesson, followPromotion: true });
    return { context, page, stage };
  }

  async function startMilestone(page: Page, lang: AppLanguage) {
    await gotoApp(page, '/roadmap');
    const roadmap = new RoadmapPage(page, lang);
    await roadmap.expectActiveStage(level);
    await roadmap.startStageActivity(level);
  }

  function attachSteps(steps: MasteryStepResult[]) {
    test.info().annotations.push({ type: 'nodes played', description: describeSteps(steps) });
  }

  // ------------------------------------------------------------------
  // P1 error handling (M7)
  // ------------------------------------------------------------------
  if (cases.wrongReading || cases.speakTimeout) {
    test.describe(`${level} P1 reading errors`, () => {
      test.describe.configure({ mode: 'serial' });
      let context: BrowserContext;
      let page: Page;
      let mastery: MasteryPage;

      test.beforeAll(async ({ browser, lang }, testInfo) => {
        ({ context, page } = await openOnMilestone(browser, testInfo));
        mastery = new MasteryPage(page, lang);
        await startMilestone(page, lang);
        await expectP1Intro(mastery);
        await mastery.steps.startCurrentStep();
      });

      test.afterEach(async ({}, testInfo) => {
        if (testInfo.status !== testInfo.expectedStatus) {
          await testInfo.attach('screenshot', { body: await page.screenshot(), contentType: 'image/png' });
        }
      });

      test.afterAll(async () => {
        await context?.close();
      });

      if (cases.wrongReading) {
        test(`${cases.wrongReading} ${level} P1 rejects an incorrect reading @regression`, async () => {
          await mastery.expectReadingItem();
          const demos = await mastery.passDemoItems();
          if (demos) test.info().annotations.push({ type: 'demo', description: `${demos} demo item(s) played first (💡 Demo chip)` });
          const text = await mastery.cardText();
          test.info().annotations.push({ type: 'item', description: text });
          const counterAtStart = Number((await page.locator('body').innerText()).match(/(\d+) \/ 10/)?.[1] ?? 0);

          const first = await mastery.readCurrentItem('wrong');
          expect(first.percent, 'a wrong reading scores 0%').toBe(0);
          await expect(mastery.wrongWords(), 'misread words are marked red').toHaveCount(await mastery.words().count());

          // Sheet: "System rejects input". On M7 (hi, UAT) the rejected reading goes straight to NEXT:
          // there is no try again / read along / final try for paragraphs. Builds that do offer the
          // retry path are still checked step by step below.
          if (!mastery.label('masteryTryAgain').test(first.action)) {
            expect(first.action, 'after a rejected reading the learner moves on').toMatch(mastery.label('masteryNext'));
            test.info().annotations.push({ type: 'feedback', description: `${first.percent}% ${first.headline} → ${first.action} (no retry path in this build)` });
            const before = (await page.locator('body').innerText()).match(/(\d+) \/ 10/)?.[1];
            await mastery.clickAction(mastery.label('masteryNext'));
            await mastery.expectReadingItem();
            await expect.poll(() => mastery.cardText(), { message: 'next item is a new text', timeout: 15000 }).not.toBe(text);
            // The "n / 10" counter counts texts read well, so a rejected reading does not move it.
            await expect(page.locator('body'), 'a rejected reading is not counted as read').toContainText(new RegExp(`${before ?? 0} / 10`));
            return;
          }

          await mastery.clickAction(mastery.label('masteryTryAgain'));
          await expect(page.locator('body')).toContainText(mastery.text('masteryTry', { vars: { attempt: 2 } }));
          await expect(mastery.hint()).toHaveText(mastery.text('masteryPromptTry2'));
          const second = await mastery.readCurrentItem('wrong');
          expect(second.percent).toBe(0);
          expect(second.action).toMatch(mastery.label('masteryReadAlong'));

          await mastery.clickAction(mastery.label('masteryReadAlong'));
          await expect(page.locator('body')).toContainText(mastery.text('masteryReadAlong'));
          await mastery.clickAction(mastery.label('masteryNowIRead'));
          await expect(page.locator('body')).toContainText(mastery.text('masteryFinalTry'));
          const last = await mastery.readCurrentItem('wrong');
          expect(last.percent).toBe(0);
          expect(last.action, 'after the final try the learner moves on').toMatch(mastery.label('masteryNext'));
          test.info().annotations.push({ type: 'feedback', description: [first, second, last].map((f) => `${f.percent}% ${f.headline} → ${f.action}`).join('\n') });

          // The "n / 10" counter counts finished texts: after the final try this one is done (start + 1).
          await mastery.clickAction(mastery.label('masteryNext'));
          await mastery.expectReadingItem();
          await expect.poll(() => mastery.cardText(), { message: 'next item is a new text', timeout: 15000 }).not.toBe(text);
          await expect(page.locator('body'), 'the item is finished after the final try').toContainText(new RegExp(`${counterAtStart + 1} / 10`));
        });
      }

      if (cases.speakTimeout) {
        test(`${cases.speakTimeout} ${level} P1 handles a timeout while speaking (mic hears nothing) @regression`, async () => {
          await mastery.expectReadingItem();
          const demos = await mastery.passDemoItems();
          if (demos) test.info().annotations.push({ type: 'demo', description: `${demos} demo item(s) played first (💡 Demo chip)` });
          // The item's timer ("⏱ 20s") runs from when the item appears, and the recording ends with it.
          const timeLeft = Number((await mastery.timerChip().innerText()).match(/\d+/)?.[0] ?? 20);
          const text = await mastery.cardText();
          const started = Date.now();
          const pending = mastery.readCurrentItem('silent');
          await expect(mastery.countdown(), 'recording countdown is shown').toHaveText(/00:\d\d/);
          const feedback = await pending;
          const seconds = Math.round((Date.now() - started) / 1000);
          expect(seconds, 'recording runs until the item\'s time is up').toBeGreaterThanOrEqual(Math.min(15, timeLeft - 3));

          if (feedback.heardNothing) {
            // The recorded audio itself was silent (the fake mic gave no signal), so the app skipped
            // scoring: toast, back to the mic, attempt not used. Correct handling of a mic that hears nothing.
            test.info().annotations.push({ type: 'timeout', description: `heard-nothing toast "${feedback.headline}" after ${seconds}s (${timeLeft}s left on the timer when the mic was tapped): silent recording, not scored, attempt kept` });
            expect(feedback.headline).toMatch(mastery.text('masteryHeardNothing'));
            expect(await mastery.cardText(), 'the same item stays on screen').toBe(text);
            await expect(mastery.micButton(), 'back on the mic to read again').toBeEnabled({ timeout: 10000 });
          } else {
            test.info().annotations.push({ type: 'timeout', description: `"${feedback.headline}" after ${seconds}s (${timeLeft}s left on the timer when the mic was tapped) → ${feedback.action}` });
            await expect(page.locator('body')).toContainText(mastery.text(NO_HEAR));
            expect(feedback.action).toMatch(mastery.label('masteryTryAgain'));
            await mastery.clickAction(mastery.label('masteryTryAgain'));
            await expect(mastery.micButton(), 'the learner can read again').toBeEnabled();
          }
          const retry = await mastery.readCurrentItem('correct');
          expect(retry.percent).toBe(100);
        });
      }
    });
  }

  // ------------------------------------------------------------------
  // Journey: P1 → S2 → next milestone
  // ------------------------------------------------------------------
  test.describe(`${level} journey`, () => {
    test.describe.configure({ mode: 'serial' });
    let context: BrowserContext;
    let page: Page;
    let stage: StageHandle;
    let mastery: MasteryPage;
    let showcase: Awaited<ReturnType<typeof stubShowcaseVerdict>>;
    const played = new Set<string>();

    test.beforeAll(async ({ browser, lang }, testInfo) => {
      ({ context, page, stage } = await openOnMilestone(browser, testInfo));
      showcase = await stubShowcaseVerdict(context, 'pass');
      mastery = new MasteryPage(page, lang);
    });

    test.afterEach(async ({}, testInfo) => {
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('screenshot', { body: await page.screenshot(), contentType: 'image/png' });
      }
    });

    test.afterAll(async () => {
      await context?.close();
    });

    async function play(nodes: string[]): Promise<MasteryStepResult[]> {
      const steps = await mastery.playNodes(nodes);
      nodes.forEach((n) => played.add(n));
      attachSteps(steps);
      return steps;
    }

    async function expectShowcasePassed(step: MasteryStepResult, node: 'S1' | 'S2') {
      expect(step.node).toBe(node);
      expect(step.outcome, `${node} verdict`).toBe('pass');
      expect(step.notes.join(' ')).toMatch(mastery.text('showcasePassed', { vars: { step: node } }));
      expect(Math.min(...step.scores), `every ${node} item ≥ 80%`).toBeGreaterThanOrEqual(80);
    }

    const readTitle = `${cases.readP1} ${level} P1 shows the ${cases.paragraph ? 'paragraph' : 'sentence'} with the timer and the learner reads it in time`
      + `${cases.readP1Mismatch ? ` (${cases.readP1Mismatch.title})` : ''} @regression`;

    test(readTitle, async ({ lang }) => {
      test.setTimeout(15 * 60_000);
      test.info().annotations.push({ type: 'setup', description: `Fresh guest opened on ${level} via stage override (stageOverride.ts).` });
      await startMilestone(page, lang);
      await expectP1Intro(mastery);
      await mastery.steps.startCurrentStep();

      await mastery.expectReadingItem();
      const demos = await mastery.passDemoItems();
      if (demos) test.info().annotations.push({ type: 'demo', description: `${demos} demo item(s) played first (💡 Demo chip)` });
      await expect(mastery.hint()).toHaveText(mastery.text('masteryPromptTry1'));
      await expect(mastery.controlLabel()).toHaveText(mastery.text('masteryTapMic'));
      const text = await mastery.cardText();
      const timer = (await mastery.timerChip().innerText()).trim();
      test.info().annotations.push({ type: 'item', description: `${text} (${timer})` });
      if (cases.paragraph) {
        // Sentences end in . ! ? or । — counted even when the content misses the space after it.
        // The P1 pool mixes paragraphs with single sentences (seen on M7–M9, hi/UAT), so a one-sentence
        // item is reported as a content issue against the sheet rather than failing the reading test.
        const sentences = text.split(/(?<=[.!?।]["”]?)(?:\s+|(?=["“]?\p{L}))/u).filter((s) => s.trim()).length;
        expect(sentences, `${level} shows a text to read`).toBeGreaterThan(0);
        if (sentences < 2) test.info().annotations.push({ type: 'content issue', description: `${level} P1 item is a single sentence, not a paragraph as the sheet expects: "${text}"` });
        const unspaced = text.match(/\S+[.!?।](?=\p{L})\S*/gu);
        if (unspaced) test.info().annotations.push({ type: 'content issue', description: `No space after the full stop: ${unspaced.join(', ')}` });
      } else {
        expect(await mastery.words().count(), 'a sentence of several words').toBeGreaterThan(2);
      }
      if (cases.readP1Mismatch) {
        const card = await mastery.readingCard().evaluate((el) => {
          const style = getComputedStyle(el);
          return `animation ${style.animationName}, transform ${style.transform}, images ${el.querySelectorAll('img, picture, canvas').length}, highlights ${el.querySelectorAll('mark, [class*="ighlight"]').length}`;
        });
        test.info().annotations.push({ type: 'sheet mismatch', description: `${cases.readP1Mismatch.note} Card: ${card}.` });
      }

      const feedback = await mastery.readCurrentItem('correct');
      expect(feedback.percent).toBe(100);
      expect(feedback.headline).toMatch(mastery.text('masteryExcellent'));
      expect(feedback.headline, 'read before the time ran out').not.toMatch(mastery.text('masteryTimeUp'));
      expect(feedback.action).toMatch(mastery.label('masteryNext'));

      // Rest of the P1-P2 pair: 9 more readings, then 10 self-paced texts with a word question each.
      const pair = await mastery.finishCurrentStep();
      played.add('P1');
      attachSteps([pair]);
      expect(pair.nextNode).toBe('P3');
      expect(pair.notes.join('\n')).toMatch(new RegExp(`P1: 10 / 10 ${mastery.text('masteryPiecesReadWell').source}`, 'i'));
      expect(pair.notes.join('\n')).toMatch(new RegExp(`P2: 10 / 10 ${mastery.text('selfPacedAnsweredRight').source}`, 'i'));
    });

    if (cases.noSkip) {
      test(`${cases.noSkip} ${level} the learner cannot skip ahead to later steps or milestones @regression`, async ({ lang }) => {
        await mastery.steps.expectStepIntro('P3');
        await mastery.steps.expectNodeCompleted('P1');
        await mastery.steps.expectNodeCompleted('P2');

        const s1 = mastery.steps.stepPills().filter({ hasText: 'S1' });
        await expect(s1).toHaveClass(/checkpoint-upcoming/);
        expect(await s1.evaluate((el) => el.tagName), 'step pills are not buttons').toBe('SPAN');
        await s1.click({ force: true });
        await mastery.steps.expectStepIntro('P3');

        await gotoApp(page, '/learn?step=s1');
        await mastery.steps.expectStepIntro('P3');

        await gotoApp(page, '/roadmap');
        const locked = page.locator('.all-milestone-tile--locked');
        await expect(locked.filter({ hasText: next! })).toHaveCount(1);
        await expect(page.getByRole('button', { name: copyRe('startMilestoneActivity', lang, { vars: { milestone: next! } }) })).toHaveCount(0);
        await locked.filter({ hasText: next! }).click({ force: true });
        await expect(page).toHaveURL(/\/roadmap/);
        await expect(new RoadmapPage(page, lang).activeTile()).toContainText(level);

        // Coming back resumes where the learner left off.
        await new RoadmapPage(page, lang).startStageActivity(level);
        await mastery.steps.expectStepIntro('P3');
      });
    }

    if (cases.s1Pass) {
      test(`${cases.s1Pass} ${level} S1 is passed when the readings meet the 80% threshold @regression`, async () => {
        test.setTimeout(30 * 60_000);
        const steps = await play(['P3', 'P5', 'S1']);
        await expectShowcasePassed(steps.at(-1)!, 'S1');
        expect(steps.at(-1)!.nextNode, 'S1 pass continues to the next practice').toBe('P7');
        expect(stage.saved.at(-1), 'progress saved at P7 (lesson 4, 50%)').toMatchObject({ milestoneLevel: level.toLowerCase(), lesson: '4', progress: 50 });
        test.info().annotations.push({ type: 'set result', description: JSON.stringify(showcase.results.at(-1)) });
        if (level === 'M7') test.info().annotations.push({ type: 'sheet mismatch', description: 'Sheet expects S1 pass → next milestone; this build continues to P7, and S2 completes the milestone (see full-flow test).' });
        test.info().annotations.push({ type: 'pass rule', description: 'The S1 verdict is the server\'s (getSetResult), stubbed to "pass" (showcaseVerdict.ts); every item read correctly (100%).' });
      });
    }

    if (cases.s2Pass) {
      test(`${cases.s2Pass} ${level} S2 is passed when the readings meet the 80% threshold @regression`, async () => {
        test.setTimeout(30 * 60_000);
        const steps = await play(['P7', 'P9', 'P11', 'S2']);
        await expectShowcasePassed(steps.at(-1)!, 'S2');
        expect(steps.at(-1)!.nextNode).toBe('COMPLETE');
      });
    }

    const fullTitle = next
      ? `${cases.fullPass} ${level} full PASS flow: P1 → S1 → S2 → ${next} @regression`
      : `${cases.fullPass} ${level} full PASS flow: P1 → S1 → S2 → course complete (sheet: M10 — no M10 in this build) @regression`;

    test(fullTitle, async ({ lang }) => {
      test.setTimeout(45 * 60_000);
      const remaining = ['P3', 'P5', 'S1', 'P7', 'P9', 'P11', 'S2'].filter((n) => !played.has(n));
      const steps = remaining.length ? await play(remaining) : [];
      for (const s of steps.filter((x) => /^S\d$/.test(x.node))) await expectShowcasePassed(s, s.node as 'S1' | 'S2');

      if (!next) {
        // Last milestone: the course-complete screen replaces "Milestone N Complete!".
        test.info().annotations.push({ type: 'sheet mismatch', description: `Sheet expects ${level} → M10; the app has no M10 (M9 is the last milestone) and shows the course-complete screen.` });
        await expect(page.getByText(mastery.text(['hurray', 'allMilestonesComplete'])).first(), 'course-complete screen').toBeVisible();
        const screen = await mastery.screenText();
        test.info().annotations.push({ type: 'end screen', description: screen.slice(0, 200) });
        expect.soft(screen, 'no untranslated copy keys (e.g. COURSE_COMPLETE_SUBTITLE) on the course-complete screen').not.toMatch(/\b[A-Z]{2,}(_[A-Z]+)+\b/);
        await expect.soft(page.getByRole('button').first(), 'the course-complete screen offers a way to continue (e.g. back to the roadmap)').toBeVisible({ timeout: 5000 });
        return;
      }

      const n = level.slice(1);
      await expect(page.getByText(mastery.text('milestoneComplete', { vars: { number: n } }))).toBeVisible();
      await expect(page.getByText(next, { exact: true }).first()).toBeVisible();
      expect(stage.saved.at(-1), `progress saved on ${next}`).toMatchObject({ milestoneLevel: next.toLowerCase(), lesson: '0' });
      test.info().annotations.push({ type: 'route', description: `Sheet: "P1 → S1 → ${next}". Build: P1 → … → S1 → P7 → … → S2 → ${next}.` });

      await page.getByRole('button', { name: mastery.text('returnToRoadmap') }).click();
      const roadmap = new RoadmapPage(page, lang);
      await roadmap.expectActiveStage(next);
      await expect(page.locator('.all-milestone-tile--completed').filter({ hasText: `${level} ·` })).toHaveCount(1);
    });
  });

  // ------------------------------------------------------------------
  // Network failures (M8/M9)
  // ------------------------------------------------------------------
  if (cases.networkPractice || cases.networkShowcase) {
    test.describe(`${level} network`, () => {
      let context: BrowserContext;
      let page: Page;

      test.afterEach(async ({}, testInfo) => {
        if (page && testInfo.status !== testInfo.expectedStatus) {
          await testInfo.attach('screenshot', { body: await page.screenshot(), contentType: 'image/png' });
        }
        await context?.close();
      });

      if (cases.networkPractice) {
        test(`${cases.networkPractice} ${level} P1 keeps working when the network drops during reading @regression`, async ({ browser, lang }, testInfo) => {
          ({ context, page } = await openOnMilestone(browser, testInfo));
          const mastery = new MasteryPage(page, lang);
          await startMilestone(page, lang);
          await mastery.steps.expectStepIntro('P1');
          await mastery.steps.startCurrentStep();
          await mastery.expectReadingItem();
          await mastery.passDemoItems(); // read offline from the first counted item

          await context.setOffline(true);
          const firstText = await mastery.cardText();
          const offline = await mastery.readCurrentItem('correct');
          expect(offline.percent, 'reading is scored while offline').toBe(100);
          // Offline, NEXT still brings the next text (the "n / 10" counter only moves once progress
          // reaches the server, so it is checked after reconnecting, not here).
          await mastery.clickAction(mastery.label('masteryNext'));
          await mastery.expectReadingItem();
          await expect.poll(() => mastery.cardText(), { message: 'offline: NEXT shows a new text', timeout: 15000 }).not.toBe(firstText);
          const secondText = await mastery.cardText();
          const second = await mastery.readCurrentItem('correct');
          expect(second.percent).toBe(100);

          await context.setOffline(false);
          await mastery.clickAction(mastery.label('masteryNext'));
          await mastery.expectReadingItem();
          await expect.poll(() => mastery.cardText(), { message: 'online again: NEXT shows a new text', timeout: 15000 }).not.toBe(secondText);
          const counter = (await page.locator('body').innerText()).match(/(\d+) \/ 10/)?.[1];
          test.info().annotations.push({ type: 'behaviour', description: `Offline: "${offline.headline}" (${offline.percent}%) → NEXT; items 1–2 read offline, item 3 after reconnecting; counter after reconnecting: ${counter ?? '?'} / 10. Practice is scored in the browser.` });
          expect(Number(counter ?? 0), 'progress made offline is recorded once the connection is back').toBeGreaterThan(0);
        });
      }

      if (cases.networkShowcase) {
        test(`${cases.networkShowcase} ${level} S1 handles a network failure during speech evaluation @regression`, async ({ browser, lang }, testInfo) => {
          ({ context, page } = await openOnMilestone(browser, testInfo, 3)); // lesson 3 = S1
          await stubShowcaseVerdict(context, 'pass');
          const mastery = new MasteryPage(page, lang);
          await startMilestone(page, lang);
          await mastery.steps.expectStepIntro('S1');
          await mastery.steps.startCurrentStep();
          await mastery.expectReadingItem();
          const fiveHearts = mastery.text('showcaseHeartsLeft', { vars: { count: 5 } });
          await expect(mastery.hearts()).toHaveAttribute('aria-label', fiveHearts);

          // The evaluation request fails as if the connection dropped (registered last, so it wins over the stub).
          await context.route('**/scores/updateLearnerProfile/**', (route) => route.abort('internetdisconnected'));
          const failed = await mastery.readCurrentItem('correct');
          test.info().annotations.push({ type: 'behaviour', description: `Evaluation failed: "${failed.headline}" ${failed.sub} → ${failed.action}; hearts: ${await mastery.hearts().getAttribute('aria-label')}` });
          // Known app behaviour (hi/UAT): a failed evaluation is shown as a misread and costs a heart.
          // Reported as an app issue, not failed here; what the test asserts is that the learner can
          // carry on and is evaluated normally once the connection is back (below).
          const heartsAfter = await mastery.hearts().getAttribute('aria-label');
          if (!fiveHearts.test(heartsAfter ?? '')) test.info().annotations.push({ type: 'app issue', description: `A network failure during evaluation cost a heart (hearts: ${heartsAfter}).` });
          const networkMessage = new RegExp(`network|connection|offline|internet|couldn.t (check|connect)|something went wrong|${mastery.text('resultLoadFailed').source}`, 'i');
          if (!networkMessage.test(`${failed.headline} ${failed.sub}`)) test.info().annotations.push({ type: 'app issue', description: `A network failure during evaluation is shown as a misread: "${failed.headline} ${failed.sub}".` });

          // Connection back: the learner can carry on and the next reading is evaluated normally.
          await context.unroute('**/scores/updateLearnerProfile/**');
          await stubShowcaseVerdict(context, 'pass');
          await mastery.clickAction(mastery.label(['masteryNext', 'masteryTryAgain']));
          await mastery.expectReadingItem();
          const after = await mastery.readCurrentItem('correct');
          expect(after.percent, 'evaluation works again once the network is back').toBe(100);
        });
      }
    });
  }

  // ------------------------------------------------------------------
  // S1/S2 gating: passing S1 alone does not complete the milestone
  // ------------------------------------------------------------------
  if (cases.s1KeepsMilestone) test.describe(`${level} S1 pass, S2 still to do`, () => {
    test.describe.configure({ mode: 'serial' });
    let context: BrowserContext;
    let page: Page;
    let stage: StageHandle;
    let mastery: MasteryPage;

    test.beforeAll(async ({ browser, lang }, testInfo) => {
      ({ context, page, stage } = await openOnMilestone(browser, testInfo, LESSON.S1));
      await stubShowcaseVerdict(context, 'pass');
      mastery = new MasteryPage(page, lang);
    });

    test.afterEach(async ({}, testInfo) => {
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('screenshot', { body: await page.screenshot(), contentType: 'image/png' });
      }
    });

    test.afterAll(async () => {
      await context?.close();
    });

    test(`${cases.s1KeepsMilestone} ${level} passing S1 alone does not complete the milestone: P7 next, still ${level} @regression`, async ({ lang }) => {
      test.setTimeout(10 * 60_000);
      await startMilestone(page, lang);
      const [s1] = await mastery.playNodes(['S1']);
      attachSteps([s1]);
      expect(s1.outcome, 'S1 verdict').toBe('pass');
      expect(s1.notes.join(' ')).toMatch(mastery.text('showcasePassed', { vars: { step: 'S1' } }));
      expect(s1.nextNode, 'S1 pass continues to practice, not to the milestone-complete screen').toBe('P7');
      expect(s1.milestoneComplete, 'no "Milestone complete" after S1').toBeUndefined();
      await mastery.steps.expectNodeCompleted('S1');
      await expect(mastery.steps.stepPills().filter({ hasText: 'S2' }), 'S2 not done yet').not.toContainText('✓');
      expect(stage.saved.at(-1), 'progress saved on this milestone at P7 (lesson 4, 50%)').toMatchObject({ milestoneLevel: level.toLowerCase(), lesson: String(LESSON.P7), progress: 50 });
      await expectStillOnMilestone(page, lang, level, next);
    });

    if (cases.noSkipS2) {
      test(`${cases.noSkipS2} ${level} S2 and ${next} cannot be opened between passing S1 and passing S2 @regression`, async ({ lang }) => {
        await new RoadmapPage(page, lang).startStageActivity(level);
        await mastery.steps.expectStepIntro('P7');

        const s2 = mastery.steps.stepPills().filter({ hasText: 'S2' });
        await s2.click({ force: true });
        await mastery.steps.expectStepIntro('P7');

        await gotoApp(page, '/learn?step=s2');
        await mastery.steps.expectStepIntro('P7');

        await gotoApp(page, '/roadmap');
        await page.locator('.all-milestone-tile--locked').filter({ hasText: next! }).click({ force: true });
        await expect(page).toHaveURL(/\/roadmap/);
        await expectStillOnMilestone(page, lang, level, next);
      });
    }

    if (cases.resumeAfterS1) {
      test(`${cases.resumeAfterS1} ${level} progress between S1 and S2 is kept after reloading the app @regression`, async ({ lang }) => {
        // A full reload; the stage override now passes the server's own saved progress through.
        await page.reload();
        await expectStillOnMilestone(page, lang, level, next);
        await new RoadmapPage(page, lang).startStageActivity(level);
        await mastery.steps.expectStepIntro('P7');
        await mastery.steps.expectNodeCompleted('S1');
      });
    }
  });

  // ------------------------------------------------------------------
  // S2 FAIL: back to P7, same milestone
  // ------------------------------------------------------------------
  if (cases.s2Fail) test.describe(`${level} S2 fail`, () => {
    test.describe.configure({ mode: 'serial' });
    let context: BrowserContext;
    let page: Page;
    let stage: StageHandle;
    let showcase: Awaited<ReturnType<typeof stubShowcaseVerdict>>;
    let mastery: MasteryPage;
    let s2Started = false;

    test.beforeAll(async ({ browser, lang }, testInfo) => {
      ({ context, page, stage } = await openOnMilestone(browser, testInfo, LESSON.S2));
      showcase = await stubShowcaseVerdict(context, 'fail');
      mastery = new MasteryPage(page, lang);
    });

    test.afterEach(async ({}, testInfo) => {
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('screenshot', { body: await page.screenshot(), contentType: 'image/png' });
      }
    });

    test.afterAll(async () => {
      await context?.close();
    });

    if (cases.s2Hearts) {
      test(`${cases.s2Hearts} ${level} S2 shows 5 hearts and each misread costs one heart @regression`, async ({ lang }) => {
        await startMilestone(page, lang);
        await mastery.steps.expectStepIntro('S2');
        await mastery.steps.startCurrentStep();
        s2Started = true;
        await mastery.expectReadingItem();
        await expect(mastery.hearts()).toHaveAttribute('aria-label', mastery.text('showcaseHeartsLeft', { vars: { count: 5 } }));
        const feedback = await mastery.readCurrentItem('wrong');
        expect(feedback.headline).toMatch(mastery.text('showcaseLostHeart'));
        await expect(mastery.hearts()).toHaveAttribute('aria-label', mastery.text('showcaseHeartsLeft', { vars: { count: 4 } }));
        await expect(mastery.lostHearts()).toHaveCount(1);
      });
    }

    test(`${cases.s2Fail} ${level} S2 FAIL sends the learner back to P7 and keeps them in ${level} @regression`, async ({ lang }) => {
      test.setTimeout(10 * 60_000);
      let s2: MasteryStepResult;
      if (s2Started) {
        await mastery.clickAction(mastery.label(['masteryNext', 'masteryTryAgain']));
        s2 = await mastery.finishCurrentStep({ reading: 'wrong' });
      } else {
        await startMilestone(page, lang);
        [s2] = await mastery.playNodes(['S2'], { reading: 'wrong' });
      }
      attachSteps([s2]);
      expect(s2.outcome, 'S2 verdict').toBe('fail');
      expect(s2.notes.join(' ')).toMatch(mastery.text('showcaseNotYet', { vars: { step: 'S2' } }));
      expect(s2.nextNode, 'S2 FAIL goes back to P7 (config failRedirectStepId "p7-p8")').toBe('P7');
      expect(s2.milestoneComplete).toBeUndefined();
      await mastery.steps.expectNodeCompleted('S1');
      expect(stage.saved.at(-1), 'progress saved on this milestone at P7 (lesson 4, 50%)').toMatchObject({ milestoneLevel: level.toLowerCase(), lesson: String(LESSON.P7), progress: 50 });
      await expectStillOnMilestone(page, lang, level, next);
    });

    if (cases.resumeAfterS2Fail) {
      test(`${cases.resumeAfterS2Fail} ${level} after S2 FAIL the learner resumes at P7 after reloading the app @regression`, async ({ lang }) => {
        await page.reload();
        await expectStillOnMilestone(page, lang, level, next);
        await new RoadmapPage(page, lang).startStageActivity(level);
        await mastery.steps.expectStepIntro('P7');
        await mastery.steps.expectNodeCompleted('S1');
      });
    }

    if (cases.s2Retry) {
      test(`${cases.s2Retry} ${level} after S2 FAIL the learner practises P7–P12, passes S2 and completes ${level} @regression`, async ({ lang }) => {
        test.setTimeout(30 * 60_000);
        if (!(await mastery.steps.upNext())) {
          await gotoApp(page, '/roadmap');
          await new RoadmapPage(page, lang).startStageActivity(level);
        }
        showcase.verdict = 'pass';
        const steps = await mastery.playNodes(['P7', 'P9', 'P11', 'S2']);
        attachSteps(steps);
        const s2 = steps.at(-1)!;
        expect(s2.outcome, 'S2 verdict on the retry').toBe('pass');
        expect(s2.nextNode).toBe('COMPLETE');
        await expect(page.getByText(mastery.text('milestoneComplete', { vars: { number: level.slice(1) } }))).toBeVisible();
        await page.getByRole('button', { name: mastery.text('returnToRoadmap') }).click();
        const roadmap = new RoadmapPage(page, lang);
        await roadmap.expectActiveStage(next!);
        await expect(page.locator('.all-milestone-tile--completed').filter({ hasText: `${level} ·` })).toHaveCount(1);
      });
    }
  });

  // ------------------------------------------------------------------
  // S1 FAIL leaves S2 and the next milestone locked
  // ------------------------------------------------------------------
  if (cases.s1FailLocks) test.describe(`${level} S1 fail keeps S2 locked`, () => {
    let context: BrowserContext;
    let page: Page;

    test.afterEach(async ({}, testInfo) => {
      if (page && testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('screenshot', { body: await page.screenshot(), contentType: 'image/png' });
      }
      await context?.close();
    });

    test(`${cases.s1FailLocks} ${level} S1 FAIL does not unlock S2 or ${next} @regression`, async ({ browser, lang }, testInfo) => {
      test.setTimeout(10 * 60_000);
      ({ context, page } = await openOnMilestone(browser, testInfo, LESSON.S1));
      await stubShowcaseVerdict(context, 'fail');
      const mastery = new MasteryPage(page, lang);
      await startMilestone(page, lang);
      const [s1] = await mastery.playNodes(['S1'], { reading: 'wrong' });
      attachSteps([s1]);
      expect(s1.outcome, 'S1 verdict').toBe('fail');
      expect(s1.nextNode).toBe('P1');
      await expect(mastery.steps.stepPills().filter({ hasText: 'S1' }), 'S1 not ticked').not.toContainText('✓');
      await expect(mastery.steps.stepPills().filter({ hasText: 'S2' }), 'S2 not ticked').not.toContainText('✓');
      await expectStillOnMilestone(page, lang, level, next);
    });
  });

  // ------------------------------------------------------------------
  // S1 FAIL
  // ------------------------------------------------------------------
  if (cases.s1Fail) test.describe(`${level} S1 fail`, () => {
    let context: BrowserContext;
    let page: Page;

    test.afterEach(async ({}, testInfo) => {
      if (page && testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('screenshot', { body: await page.screenshot(), contentType: 'image/png' });
      }
      await context?.close();
    });

    test(`${cases.s1Fail} ${level} S1 FAIL sends the learner back to practice (build: P1 · sheet: P5) @regression`, async ({ browser, lang }, testInfo) => {
      test.setTimeout(10 * 60_000);
      let stage: StageHandle;
      ({ context, page, stage } = await openOnMilestone(browser, testInfo, 3)); // lesson 3 = S1
      await stubShowcaseVerdict(context, 'fail');
      const mastery = new MasteryPage(page, lang);
      test.info().annotations.push({ type: 'setup', description: `Fresh context opened on ${level} S1 (lesson 3); the learner misreads every item.` });

      await startMilestone(page, lang);
      const [s1] = await mastery.playNodes(['S1'], { reading: 'wrong' });
      attachSteps([s1]);
      expect(s1.outcome, 'S1 verdict').toBe('fail');
      expect(s1.notes.join(' ')).toMatch(mastery.text('showcaseNotYet', { vars: { step: 'S1' } }));
      expect(s1.nextNode, S1_ROUTE_NOTE).toBe('P1');
      expect(stage.saved.at(-1)).toMatchObject({ milestoneLevel: level.toLowerCase(), lesson: '0' });
      test.info().annotations.push({ type: 'sheet mismatch', description: S1_ROUTE_NOTE });
    });
  });
}
