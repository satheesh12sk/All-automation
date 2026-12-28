import { gotoApp } from '../../utils/appNav';
import { test, expect, onDevices } from '../../fixtures/responsiveTest';
import { RoadmapPage } from '../../pages/discovery/RoadmapPage';
import { FoundationPage } from '../../pages/foundation/FoundationPage';
import { authFile } from '../../utils/guestSession';
import { overrideStage } from '../../utils/stageOverride';
import { expectNoHorizontalOverflow, expectNoOverlap, expectReachable, expectUsableWithoutScrolling, tapTargetSize } from '../../utils/layoutAudit';

/**
 * UI-05..UI-07 — Foundation journey map and game screens (UI/UX test plan §3).
 * Starts from the shared F1 guest in .auth/roadmap.json (roadmap-<lang>.json for other languages).
 */
test.use({ storageState: authFile('roadmap') });

test('UI-05 Foundation journey map: level pills and Start buttons reflow without overlap @responsive', onDevices('phone', 'tablet'), async ({ page, lang }) => {
  const roadmap = new RoadmapPage(page, lang);
  const foundation = new FoundationPage(page, lang);

  await gotoApp(page, '/roadmap');
  await expect(roadmap.tiles().first()).toBeVisible({ timeout: 30000 });
  await roadmap.skipStoryIfDue(); // the session story replaces START until read (en/te/kn)
  await expectNoHorizontalOverflow(page);
  await expectNoOverlap(roadmap.tiles(), 'roadmap tiles');
  await expectReachable(roadmap.activeTile(), 'active stage tile (F1)');
  await expectUsableWithoutScrolling(roadmap.startActivityButton('F1'), 'START F1 ACTIVITY');

  await roadmap.startActivityButton('F1').click();
  await page.waitForURL(/\/milestone-intro/);
  await expectNoHorizontalOverflow(page);
  await expectUsableWithoutScrolling(roadmap.startActivityButton('F1'), 'START F1 ACTIVITY (intro)');

  await roadmap.startActivityButton('F1').click();
  await page.waitForURL(/\/learn(\?|$)/);
  await expect(foundation.stepPills().first()).toBeVisible({ timeout: 20000 });
  await expectNoHorizontalOverflow(page);
  await expectNoOverlap(foundation.stepPills(), 'level pills (L1 P1 … A3)');
  await expectUsableWithoutScrolling(foundation.stepPills().first(), 'first level pill');
  if (await foundation.anyStartStepButton().isVisible()) {
    await expectUsableWithoutScrolling(foundation.anyStartStepButton(), 'START <node>');
  }
});

test('UI-06 Letter Train: letter tiles and answer controls fit in the viewport @responsive', onDevices('phone', 'tablet', 'laptop'), async ({ context, page, lang }) => {
  const roadmap = new RoadmapPage(page, lang);
  const foundation = new FoundationPage(page, lang);

  // Always open F1 L1, and answer progress saves in the browser: the shared guest is used by
  // every device project, and must not be moved past L1 by one of them.
  await overrideStage(context, { stage: 'F1', lesson: 0 });
  await context.route('**/lesson/addLesson', (route) =>
    route.fulfill({ json: { query: null, result: route.request().postDataJSON(), error: null, message: 'Lesson added' } }));
  await gotoApp(page, '/roadmap');
  await roadmap.startStageActivity('F1');
  // The shared guest may already be inside L1 (resumed); otherwise start it from the UP NEXT card.
  await expect(foundation.anyStartStepButton().or(foundation.bigLetter())).toBeVisible({ timeout: 20000 });
  if (await foundation.anyStartStepButton().isVisible()) {
    await foundation.startCurrentStep();
  }
  await foundation.expectLetterTrainVisible();
  await expectNoHorizontalOverflow(page);

  await expectUsableWithoutScrolling(foundation.letterTrain(), 'train');
  await expectUsableWithoutScrolling(foundation.letterCard(), 'letter card');
  await expectUsableWithoutScrolling(foundation.bigLetter(), 'letter');
  await expectUsableWithoutScrolling(foundation.replayButton(), 'replay');
  // Disabled on the first letter (nothing to go back to) — placement is what matters here.
  await expectUsableWithoutScrolling(foundation.previousButton(), 'back arrow', { requireEnabled: false });
  await expectUsableWithoutScrolling(foundation.nextButton(), 'NEXT');
});

test('UI-07 Memory Challenge grid: all tiles visible and tappable at 44px or more @responsive', onDevices('phone'), async ({ context, page, lang }) => {
  test.setTimeout(10 * 60_000);
  const roadmap = new RoadmapPage(page, lang);
  const foundation = new FoundationPage(page, lang);

  // Memory Challenge is first reached in F3 A1 (lesson 6), after its Letter Launcher rounds: open
  // it directly and play until the "Repeat the sequence" grid is up (slower in Kannada, whose
  // prompts are longer). Saves stay in the browser.
  await overrideStage(context, { stage: 'F3', lesson: 6 });
  await context.route('**/lesson/addLesson', (route) =>
    route.fulfill({ json: { query: null, result: route.request().postDataJSON(), error: null, message: 'Lesson added' } }));
  await gotoApp(page, '/roadmap');
  await roadmap.startStageActivity('F3');
  const repeatGrid = async () => await foundation.memoryCheck().isVisible().catch(() => false);
  const played = await foundation.playCurrentStep({ until: repeatGrid, maxMs: 9 * 60_000 });
  expect(played.nextNode, 'reached the Memory Challenge grid in F3 A1').toBe('UNTIL');

  await expectNoHorizontalOverflow(page);
  const tiles = await foundation.memoryOptions().all();
  for (const [i, tile] of tiles.entries()) {
    await expectUsableWithoutScrolling(tile, `memory tile ${i + 1}`);
    expect(await tapTargetSize(tile), `memory tile ${i + 1} tap target (px)`).toBeGreaterThanOrEqual(44);
  }
  await expectNoOverlap(foundation.memoryOptions(), 'memory tiles');
  await expectUsableWithoutScrolling(foundation.memoryCheck(), 'CHECK', { requireEnabled: false });
});
