import { expect, Page } from '@playwright/test';
import { AppLanguage, languageByCode } from '../../utils/languages';
import { copyRe } from '../../utils/UiCopy';

/**
 * Page Object for the learning roadmap (/roadmap) and the milestone intro (/milestone-intro).
 *
 * /roadmap lists milestone tiles (M9..M1, F3..F1, Discovery); the learner's current stage is the
 * `.all-milestone-tile--active` tile, with "START <stage> ACTIVITY ➔" below.
 * /milestone-intro shows the stage name and "START <stage> ACTIVITY 🚀", which opens /learn.
 *
 * Story before the session (en/te/kn/as on UAT): once per login session the footer offers
 * "📖 Read a story ➔" instead of START. It leads /story-intro → /story/:id (Next page … Finish) →
 * thank-you screen ("Start my ALL session") → /milestone-intro. readStoryIfDue() walks it.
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
    storyButton = () => this.page.getByRole('button', { name: copyRe('storyRoadmapCta', this.lang) });

    // ============================================
    // ACTIONS
    // ============================================

    /**
     * Waits for the roadmap footer to settle. While the app checks for a story the START button is
     * shown in a loading state, so a story offer can replace it; returns whether a story is due.
     */
    async isStoryDue(stage: string): Promise<boolean> {
        const start = this.startActivityButton(stage);
        await expect(start.or(this.storyButton()).first()).toBeVisible({ timeout: 30000 });
        if (await this.storyButton().isVisible()) return true;
        await expect(start).toBeEnabled({ timeout: 30000 });
        await this.page.waitForTimeout(1000);
        return this.storyButton().isVisible();
    }

    /** Reads the story offered before the session; ends on /milestone-intro. */
    async readStory(): Promise<void> {
        await this.storyButton().click();
        await this.page.waitForURL(/\/story-intro/, { timeout: 30000 });
        await this.page.getByRole('button', { name: copyRe('storyIntroCta', this.lang) }).click();
        await this.page.waitForURL(/\/story\//, { timeout: 30000 });
        const next = this.page.getByRole('button', { name: copyRe('storyNext', this.lang) });
        const finish = this.page.getByRole('button', { name: copyRe('storyFinish', this.lang), exact: false });
        for (let pageNo = 0; pageNo < 40; pageNo++) {
            // The page button only appears once the narration has read the whole page: 13–24s for a
            // short page, past 30s for a long one (Assamese M6 story page 8), so allow 90s.
            await expect(next.or(finish).first()).toBeVisible({ timeout: 90000 });
            if (await finish.isVisible()) { await finish.click(); break; }
            await next.click();
        }
        await this.page.getByRole('button', { name: copyRe('storyThanksCta', this.lang) }).click({ timeout: 30000 });
        await this.page.waitForURL(/\/milestone-intro/, { timeout: 30000 });
    }

    /** Roadmap → (story, when due) → milestone intro → /learn for `stage` (e.g. 'F1'). */
    async startStageActivity(stage: string): Promise<void> {
        if (await this.isStoryDue(stage)) {
            await this.readStory();
        } else {
            await this.startActivityButton(stage).click();
            await this.page.waitForURL(/\/milestone-intro/, { timeout: 30000 });
        }
        await this.startActivityButton(stage).click();
        await this.page.waitForURL(/\/learn(\?|$)/, { timeout: 30000 });
    }

    // ============================================
    // ASSERTIONS
    // ============================================

    /** The active tile is `stage` (e.g. 'F1') and its START button (or the story before it) is offered. */
    async expectActiveStage(stage: string): Promise<void> {
        await expect(this.page).toHaveURL(/\/roadmap/);
        await expect(this.activeTile()).toContainText(stage);
        await this.isStoryDue(stage);
    }
}
