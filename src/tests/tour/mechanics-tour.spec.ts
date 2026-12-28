import fs from 'fs';
import path from 'path';
import type { Browser, BrowserContext, Page, TestInfo } from '@playwright/test';
import { test, expect } from '../../fixtures/appTest';
import { AssessmentPage } from '../../pages/discovery/AssessmentPage';
import { DiscoveryLoginPage } from '../../pages/discovery/LoginPage';
import { MicrophoneTestPage } from '../../pages/discovery/MicTestPage';
import { PlacementPage } from '../../pages/discovery/PlacementPage';
import { RoadmapPage } from '../../pages/discovery/RoadmapPage';
import { FoundationPage } from '../../pages/foundation/FoundationPage';
import { MasteryPage, type MasteryLevel } from '../../pages/mastery/MasteryPage';
import { gotoApp } from '../../utils/appNav';
import { mintGuestCredentials, newSharedAppPage } from '../../utils/DiscoveryHelper';
import { mintGuestSession, type StorageState } from '../../utils/guestSession';
import type { AppLanguage } from '../../utils/languages';
import { ScreenTour } from '../../utils/screenTour';
import { stubShowcaseVerdict, type ShowcaseVerdict } from '../../utils/showcaseVerdict';
import { overrideStage, type Stage } from '../../utils/stageOverride';

/**
 * Mechanics screenshot tour — not a regression test (own project "tour", `npm run tour`).
 *
 * Walks every level and screenshots each mechanic: Discovery, F1 (Letter Train, Letter Hunt),
 * F2 (Letter Train / Barakhadi, Letter Hunt), F3 (Letter Launcher, Memory Challenge) and M4–M9
 * (Read Aloud + Self-paced reading, S1, S2, milestone/course complete). One node per mechanic;
 * each kind of screen is captured once, including one deliberate wrong answer per mechanic so
 * the wrong-answer feedback is shown too.
 *
 * Output: screenshots/<ENV>-<lang>/index.html (gallery) — see src/utils/screenTour.ts.
 * Showcase (S1/S2) verdicts are stubbed (showcaseVerdict.ts): the fake mic cannot pass the
 * server's speech check. Everything else is the real app and content.
 *
 * Tests are independent (one failure does not stop the others); run one level with -g, e.g.
 * `npm run tour -- -g "F3"`.
 */

/** Lesson numbers the server reports for M-level steps (stageOverride.ts). */
const LESSON = { S1: 3, S2: 7 } as const;
/** F3 A1 (Letter Launcher + Memory Challenge) is lesson 6 (see UI-07). */
const F3_A1_LESSON = 6;

let tour: ScreenTour;
/** The level being toured, for section names ("F2 · L1 Barakhadi"). */
let tour_level = '';

/** The roadmap guest for every level: the one Discovery produced, else a freshly minted one. */
async function guest(lang: AppLanguage): Promise<StorageState> {
  const file = path.join(tour.dir, 'guest.json');
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) as StorageState;
  } catch {
    const state = await mintGuestSession('roadmap', lang);
    fs.mkdirSync(tour.dir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(state));
    return state;
  }
}

async function openOn(browser: Browser, testInfo: TestInfo, lang: AppLanguage, stage: Stage, lesson = 0, verdict?: ShowcaseVerdict) {
  const { context, page } = await newSharedAppPage(browser, testInfo, await guest(lang));
  await overrideStage(context, { stage, lesson });
  if (verdict) await stubShowcaseVerdict(context, verdict);
  return { context, page };
}

/** Roadmap → milestone intro → /learn, screenshotting both pages. */
async function startFromRoadmap(page: Page, lang: AppLanguage, stage: string): Promise<void> {
  const roadmap = new RoadmapPage(page, lang);
  await gotoApp(page, '/roadmap');
  await roadmap.expectActiveStage(stage);
  await tour.shot(page, 'roadmap');
  await roadmap.startActivityButton(stage).click();
  await page.waitForURL(/\/milestone-intro/, { timeout: 30000 });
  await expect(roadmap.startActivityButton(stage)).toBeVisible();
  await tour.shot(page, 'milestone-intro');
  await roadmap.startActivityButton(stage).click();
  await page.waitForURL(/\/learn(\?|$)/, { timeout: 30000 });
}

/**
 * Screenshot the UP NEXT card for `node`, then play it with screenshots. `mechanic` names the
 * section: UAT's UP NEXT card only says "practice"/"apply", not the game.
 */
async function playFoundationNode(page: Page, foundation: FoundationPage, node: string, mechanic: string, opts: Parameters<FoundationPage['playCurrentStep']>[0] = {}) {
  await foundation.expectStepIntro(node);
  tour.begin(`${tour_level} · ${node} ${mechanic}`);
  await tour.shot(page, 'up-next');
  const result = await foundation.playCurrentStep({ wrongOnce: true, ...opts, onScreen: tour.hook(page) });
  if (result.nextNode !== 'UNTIL') await tour.shot(page, 'after-step');
  return result;
}

async function playMasteryNode(page: Page, mastery: MasteryPage, level: MasteryLevel, node: string, section: string, opts: Parameters<MasteryPage['playCurrentStep']>[0] = {}) {
  await mastery.steps.expectStepIntro(node);
  tour.begin(`${level} · ${section}`);
  await tour.shot(page, 'up-next');
  const result = await mastery.playCurrentStep({ wrongOnce: true, ...opts, onScreen: tour.hook(page) });
  if (result.nextNode !== 'UNTIL') await tour.shot(page, 'after-step');
  return result;
}


test.describe('Mechanics tour', () => {
  let context: BrowserContext | undefined;
  let page: Page | undefined;

  test.beforeEach(async ({ lang }) => {
    tour ??= new ScreenTour(lang);
  });

  test.afterEach(async ({}, testInfo) => {
    if (page && testInfo.status !== testInfo.expectedStatus) {
      await tour.shot(page, `ERROR: ${String(testInfo.error?.message ?? 'failed').split('\n')[0].slice(0, 80)}`, { force: true }).catch(() => undefined);
    }
    test.info().annotations.push({ type: 'gallery', description: path.join(tour.dir, 'index.html') });
    await context?.close();
    context = page = undefined;
  });

  test('Discovery: login, audio check, assessment, placement, roadmap', async ({ browser, lang }, testInfo) => {
    test.setTimeout(20 * 60_000);
    ({ context, page } = await newSharedAppPage(browser, testInfo));
    tour_level = 'Discovery';
    tour.begin('Discovery · Login and audio check');
    const login = await DiscoveryLoginPage.openIn(page, lang);
    await tour.shot(page, 'login');
    const { username, password } = mintGuestCredentials();
    await login.login(username, password);
    await page.waitForURL(/\/audio-check/, { timeout: 60000 }).catch(() => undefined);
    await page.waitForTimeout(1500);
    await tour.shot(page, 'audio-check');
    await new MicrophoneTestPage(page, lang).waitForPass();
    const assessment = new AssessmentPage(page, lang);
    await assessment.expectStartAssessmentVisible();
    await tour.shot(page, 'discover-start');

    tour.begin('Discovery · Reading assessment');
    const placement = new PlacementPage(page, lang);
    await placement.trackLetterContent();
    await assessment.clickStartAssessment();
    await page.waitForTimeout(1500);
    await tour.shot(page, 'set-1-first-item');
    for (const nextSet of [2, 3]) {
      await assessment.completeRemainingItemsInSet();
      await tour.shot(page, `set-${nextSet - 1}-complete`);
      await assessment.clickStartSet(nextSet);
      await page.waitForTimeout(1500);
      await tour.shot(page, nextSet === 3 ? 'placement-letter-hunt' : `set-${nextSet}-first-item`);
    }

    tour.begin('Discovery · Placement');
    await placement.failAllRounds();
    await placement.expectPlacementResult();
    await tour.shot(page, 'placement-result');
    await placement.clickViewRoadmap();
    await page.waitForURL(/\/roadmap/, { timeout: 30000 });
    await page.waitForTimeout(1000);
    await tour.shot(page, 'roadmap');

    // Reuse this guest for the level sections (saves minting another one).
    fs.writeFileSync(path.join(tour.dir, 'guest.json'), JSON.stringify(await context.storageState()));
  });

  test('F1: Letter Train (L1), Letter Hunt (P1)', async ({ browser, lang }, testInfo) => {
    test.setTimeout(30 * 60_000);
    ({ context, page } = await openOn(browser, testInfo, lang, 'F1'));
    tour_level = 'F1';
    tour.begin('F1 · Roadmap');
    await startFromRoadmap(page, lang, 'F1');
    const foundation = new FoundationPage(page, lang);
    await playFoundationNode(page, foundation, 'L1', 'Letter Train');
    await playFoundationNode(page, foundation, 'P1', 'Letter Hunt');
  });

  test('F2: Letter Train / Barakhadi (L1), Letter Hunt with words (P1)', async ({ browser, lang }, testInfo) => {
    test.setTimeout(30 * 60_000);
    ({ context, page } = await openOn(browser, testInfo, lang, 'F2'));
    tour_level = 'F2';
    tour.begin('F2 · Roadmap');
    await startFromRoadmap(page, lang, 'F2');
    const foundation = new FoundationPage(page, lang);
    await playFoundationNode(page, foundation, 'L1', lang.code === 'en' ? 'Letter Train' : 'Barakhadi');
    await playFoundationNode(page, foundation, 'P1', 'Letter Hunt (words)');
  });

  test('F3: Letter Launcher (P1), Letter Launcher + Memory Challenge (A1)', async ({ browser, lang }, testInfo) => {
    test.setTimeout(30 * 60_000);
    ({ context, page } = await openOn(browser, testInfo, lang, 'F3'));
    tour_level = 'F3';
    tour.begin('F3 · Roadmap');
    await startFromRoadmap(page, lang, 'F3');
    const foundation = new FoundationPage(page, lang);
    await playFoundationNode(page, foundation, 'P1', 'Letter Launcher');
    await context.close();

    // A1, opened directly (lesson 6); saves stay in the browser so the guest is not moved on.
    ({ context, page } = await openOn(browser, testInfo, lang, 'F3', F3_A1_LESSON));
    await context.route('**/lesson/addLesson', (route) =>
      route.fulfill({ json: { query: null, result: route.request().postDataJSON(), error: null, message: 'Lesson added' } }));
    await gotoApp(page, '/roadmap');
    await new RoadmapPage(page, lang).startStageActivity('F3');
    const a1 = new FoundationPage(page, lang);
    // Stop once a Memory Challenge round has been answered: the rest repeats the same screens.
    await playFoundationNode(page, a1, 'A1', 'Letter Launcher + Memory Challenge', { until: async () => tour.has('memory-feedback') && (await page!.waitForTimeout(1500), true) });
    await tour.shot(page, 'memory-after-round');
  });

  const levels: MasteryLevel[] = ['M4', 'M5', 'M6', 'M7', 'M8', 'M9'];
  for (const level of levels) {
    const full = level === 'M4';
    test(`${level}: Read Aloud + Self-paced reading (P1), S1, S2${level === 'M9' ? ', course complete' : ', milestone complete'}`, async ({ browser, lang }, testInfo) => {
      test.setTimeout(60 * 60_000);
      tour_level = level;

      // Practice P1-P2 (Read Aloud, then Self-paced reading). M4 plays it to the step summary;
      // the other levels stop once the word question has been answered.
      ({ context, page } = await openOn(browser, testInfo, lang, level));
      tour.begin(`${level} · Roadmap`);
      await startFromRoadmap(page, lang, level);
      let mastery = new MasteryPage(page, lang);
      await playMasteryNode(page, mastery, level, 'P1', 'P1 Read Aloud + Self-paced reading',
        full ? {} : { until: async () => tour.has(/^self-paced-feedback/) });
      await context.close();

      // S1 showcase, passed (stubbed). M4 plays it to "S1 passed!"; the others stop after the first item.
      ({ context, page } = await openOn(browser, testInfo, lang, level, LESSON.S1, 'pass'));
      await gotoApp(page, '/roadmap');
      await new RoadmapPage(page, lang).startStageActivity(level);
      mastery = new MasteryPage(page, lang);
      await playMasteryNode(page, mastery, level, 'S1', 'S1 showcase (pass)',
        full ? { wrongOnce: false } : { wrongOnce: false, until: async () => tour.has('read-feedback-right') });
      await context.close();

      // M4 only: S1 failed — misread every item, hearts run out, "S1 not quite yet".
      if (full) {
        ({ context, page } = await openOn(browser, testInfo, lang, level, LESSON.S1, 'fail'));
        await gotoApp(page, '/roadmap');
        await new RoadmapPage(page, lang).startStageActivity(level);
        mastery = new MasteryPage(page, lang);
        await playMasteryNode(page, mastery, level, 'S1', 'S1 showcase (fail)', { reading: 'wrong', wrongOnce: false });
        await context.close();
      }

      // S2 showcase, passed (stubbed) → "Milestone N Complete!" (M9: course complete).
      ({ context, page } = await openOn(browser, testInfo, lang, level, LESSON.S2, 'pass'));
      await gotoApp(page, '/roadmap');
      await new RoadmapPage(page, lang).startStageActivity(level);
      mastery = new MasteryPage(page, lang);
      await playMasteryNode(page, mastery, level, 'S2', `S2 showcase (pass) → ${level === 'M9' ? 'course' : 'milestone'} complete`, { wrongOnce: false });
    });
  }
});
