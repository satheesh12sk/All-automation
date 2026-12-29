import type { BrowserContext, Page } from '@playwright/test';
import { test, expect } from '../../fixtures/appTest';
import { RoadmapPage } from '../../pages/discovery/RoadmapPage';
import { StoryPage, storyOffered } from '../../pages/discovery/StoryPage';
import { gotoApp } from '../../utils/appNav';
import { newSharedAppPage } from '../../utils/DiscoveryHelper';
import { mintGuestSession } from '../../utils/guestSession';
import { languageByCode } from '../../utils/languages';
import { overrideStage } from '../../utils/stageOverride';
import { copyRe } from '../../utils/UiCopy';

/**
 * Session story — REG-099…REG-103 (testcase/Session-Story.csv).
 *
 * New in the UAT build of Dec 2026: before the first ALL activity of a session the learner reads
 * a short story (en/te/kn only). One guest on M4 (story level 3), one page, in order:
 * story offered → back keeps it due → read it → START offered and story not shown again.
 * Every other suite skips the story via RoadmapPage.skipStoryIfDue().
 */
test.describe.configure({ mode: 'serial' });

test.describe('Session story', () => {
  const STAGE = 'M4';
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }, testInfo) => {
    test.setTimeout(8 * 60_000);
    const guest = await mintGuestSession('roadmap');
    ({ context, page } = await newSharedAppPage(browser, testInfo, guest));
    await overrideStage(context, { stage: STAGE, lesson: 0, followPromotion: true });
  });

  test.afterAll(async () => {
    await context?.close();
  });

  test('REG-099 Roadmap offers READ A STORY instead of START, and it opens the story intro @regression', async ({ lang }) => {
    test.skip(!storyOffered(lang), `the app offers no session story in ${lang.englishLabel}`);
    const roadmap = new RoadmapPage(page, lang);
    await gotoApp(page, '/roadmap');
    await expect(roadmap.activeTile()).toContainText(STAGE, { timeout: 30000 });
    await expect(roadmap.readStoryButton()).toBeVisible();
    await expect(roadmap.startActivityButton(STAGE), 'no START before the story').toHaveCount(0);

    await roadmap.readStoryButton().click();
    const story = new StoryPage(page, lang);
    await expect(page).toHaveURL(/\/story-intro/);
    await expect(story.introTitle()).toBeVisible();
    await expect(story.readTodaysStoryButton()).toBeVisible();
  });

  test('REG-100 Leaving the story before the end keeps it due; the active tile also opens it @regression', async ({ lang }) => {
    test.skip(!storyOffered(lang), `the app offers no session story in ${lang.englishLabel}`);
    const roadmap = new RoadmapPage(page, lang);
    const story = new StoryPage(page, lang);
    await gotoApp(page, '/roadmap');
    // Wait for the story check to finish: a tile tap while it is still loading goes straight to
    // /milestone-intro and skips the story (seen on UAT, Dec 2026).
    await expect(roadmap.readStoryButton()).toBeVisible({ timeout: 30000 });
    await roadmap.activeTile().click();
    await story.openReader();
    await story.backButton().click();
    await expect(page).toHaveURL(/\/roadmap/);
    await expect(roadmap.readStoryButton(), 'story still due after leaving it').toBeVisible();
    await expect(roadmap.startActivityButton(STAGE)).toHaveCount(0);
  });

  test('REG-101 Reading the story page by page ends on STORY DONE and START MY ALL SESSION opens the milestone intro @regression', async ({ lang }) => {
    test.skip(!storyOffered(lang), `the app offers no session story in ${lang.englishLabel}`);
    test.setTimeout(8 * 60_000);
    const roadmap = new RoadmapPage(page, lang);
    const story = new StoryPage(page, lang);
    await gotoApp(page, '/roadmap');
    await roadmap.readStoryButton().click();
    await story.openReader();
    expect((await story.pageInfo()).page, 'starts on page 1').toBe(1);

    const result = await story.readToEnd();
    test.info().annotations.push({ type: 'story', description: `${result.pages} page(s) read of ${result.total}` });
    expect(result.pages, 'every page read').toBe(result.total);
    expect(result.nextBeforeAudioEnded, 'Next page only offered once the page audio has ended').toBe(false);

    await story.startSession();
    await expect(roadmap.startActivityButton(STAGE)).toBeVisible();
  });

  test('REG-102 After the story the roadmap offers START and the story is not shown again in the session @regression', async ({ lang }) => {
    test.skip(!storyOffered(lang), `the app offers no session story in ${lang.englishLabel}`);
    const roadmap = new RoadmapPage(page, lang);
    await gotoApp(page, '/roadmap');
    await expect(roadmap.startActivityButton(STAGE)).toBeVisible({ timeout: 30000 });
    await expect(roadmap.readStoryButton()).toHaveCount(0);

    await roadmap.activeTile().click();
    await expect(page, 'tile goes straight to the milestone intro').toHaveURL(/\/milestone-intro/);

    await page.reload();
    await gotoApp(page, '/roadmap');
    await expect(roadmap.startActivityButton(STAGE), 'still START after a reload').toBeVisible({ timeout: 30000 });
    await expect(roadmap.readStoryButton()).toHaveCount(0);
  });

  test('REG-103 Hindi learners get no session story: the roadmap offers START directly @regression', async ({ lang }) => {
    const hindi = languageByCode('hi');
    if (lang.code !== 'hi') {
      // Switch this learner to Hindi in ALL's session, with the story not yet read.
      await page.evaluate(() => {
        const session = JSON.parse(localStorage.getItem('all-session')!);
        session.state.learner.language = 'hi';
        session.state.storyReadInSession = null;
        session.state.storyIntroShownInSession = null;
        localStorage.setItem('all-session', JSON.stringify(session));
      });
    }
    await gotoApp(page, '/roadmap');
    const roadmap = new RoadmapPage(page, hindi);
    await expect(roadmap.activeTile()).toContainText(STAGE, { timeout: 30000 });
    await expect(roadmap.startActivityButton(STAGE)).toBeVisible();
    await expect(page.getByRole('button', { name: copyRe('storyRoadmapCta', hindi) })).toHaveCount(0);
  });
});
