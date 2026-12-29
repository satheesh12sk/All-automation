import { expect, Page } from '@playwright/test';
import { AppLanguage, languageByCode } from '../../utils/languages';
import { copyRe } from '../../utils/UiCopy';
import { gotoApp } from '../../utils/appNav';

/** Mark this session's story as read in ALL's persisted store (takes effect on the next page load). */
export async function markSessionStoryRead(page: Page): Promise<void> {
    await page.evaluate(() => {
        const raw = localStorage.getItem('all-session');
        if (!raw) return;
        const session = JSON.parse(raw);
        const id = session?.state?.learner?.sessionId;
        if (!id) return;
        session.state.storyReadInSession = id;
        session.state.storyIntroShownInSession = id;
        localStorage.setItem('all-session', JSON.stringify(session));
    });
}

/**
 * Page Object for the learning roadmap (/roadmap) and the milestone intro (/milestone-intro).
 *
 * /roadmap lists milestone tiles (M9..M1, F3..F1, Discovery); the learner's current stage is the
 * `.all-milestone-tile--active` tile, with "START <stage> ACTIVITY ➔" below.
 * /milestone-intro shows the stage name and "START <stage> ACTIVITY 🚀", which opens /learn.
 *
 * Session story (UAT build of Dec 2026): until the learner has read a story in this session, the
 * roadmap offers "📖 READ A STORY ➔" instead of START, and both it and the tile go to
 * /story-intro → /story/:id → "START MY ALL SESSION" → /milestone-intro. Only en/te/kn/as get it.
 * The app records the read story in localStorage (all-session.state.storyReadInSession = the
 * learner's sessionId). The START helpers below mark the story read and reload the roadmap, so
 * activity tests skip the ~1 min story; StoryPage and story.spec.ts test the story itself.
 */
export class RoadmapPage {
    private page: Page;
    private readonly lang: AppLanguage;

    constructor(page: Page, lang: AppLanguage = languageByCode('english')) {
        this.page = page;
        this.lang = lang;
    }

    // ============================================
    // LOCATORS
    // ============================================

    tiles = () => this.page.locator('.all-milestone-tile');
    activeTile = () => this.page.locator('.all-milestone-tile--active');
    startActivityButton = (stage: string) => this.page.getByRole('button', {
        name: copyRe('startMilestoneActivity', this.lang, { vars: { milestone: stage } }),
    });
    readStoryButton = () => this.page.getByRole('button', { name: copyRe('storyRoadmapCta', this.lang) });
    private anyStartButton = () => this.page.getByRole('button', { name: copyRe('startMilestoneActivity', this.lang) });

    // ============================================
    // ACTIONS
    // ============================================

    /** True when the roadmap offers the session story (READ A STORY) instead of START. */
    async storyDue(): Promise<boolean> {
        const story = this.readStoryButton();
        // While the app checks for a story, START is shown disabled (loading); wait for the answer.
        const readyStart = this.anyStartButton().and(this.page.locator('button:enabled'));
        await expect(readyStart.or(story).first()).toBeVisible({ timeout: 30000 });
        return story.isVisible();
    }

    /**
     * If the session story is due, mark it read the way the app does (storyReadInSession =
     * learner.sessionId) and reload the roadmap, so START is offered. No-op otherwise.
     */
    async skipStoryIfDue(): Promise<void> {
        if (!(await this.storyDue())) return;
        await markSessionStoryRead(this.page);
        await gotoApp(this.page, '/roadmap');
        await expect(this.readStoryButton()).toBeHidden({ timeout: 15000 });
    }

    /** Roadmap → (session story skipped) → milestone intro → /learn for `stage` (e.g. 'F1'). */
    async startStageActivity(stage: string): Promise<void> {
        await this.skipStoryIfDue();
        await this.startActivityButton(stage).click();
        await this.page.waitForURL(/\/milestone-intro/, { timeout: 30000 });
        await this.startActivityButton(stage).click();
        await this.page.waitForURL(/\/learn(\?|$)/, { timeout: 30000 });
    }

    // ============================================
    // ASSERTIONS
    // ============================================

    /** The active tile is `stage` (e.g. 'F1') and its START button is offered (session story skipped). */
    async expectActiveStage(stage: string): Promise<void> {
        await expect(this.page).toHaveURL(/\/roadmap/);
        await expect(this.activeTile()).toContainText(stage);
        await this.skipStoryIfDue();
        await expect(this.startActivityButton(stage)).toBeVisible();
    }
}
