import { expect, Page } from '@playwright/test';
import { AppLanguage, languageByCode } from '../../utils/languages';
import { copyRe } from '../../utils/UiCopy';

/** Languages the app offers the session story in (sessionStory chunk: ["en","te","kn","as"]). */
export const STORY_LANGUAGES = ['en', 'te', 'kn', 'as'] as const;
export const storyOffered = (lang: AppLanguage) => (STORY_LANGUAGES as readonly string[]).includes(lang.code);

/**
 * Page Object for the session story (UAT build of Dec 2026).
 *
 * /story-intro: "STORY TIME", "Hi there! Let's read a story first.", steps 1 Story → 2 ALL session,
 *   "READ TODAY'S STORY →".
 * /story/:id: one page at a time with word-by-word highlighting while the page audio plays. The
 *   round "Next page" button (last page: "Finish") appears only when the audio has ended; if the
 *   browser blocks autoplay, a 🔊 "Listen to this page" button appears first. The header has
 *   "‹" (Back to roadmap) and a progress bar "Page N of M".
 * Thanks screen: "STORY DONE", "Thank you for reading the story with me!", "START MY ALL SESSION →",
 *   which opens /milestone-intro.
 */
export class StoryPage {
    private readonly page: Page;
    private readonly lang: AppLanguage;

    constructor(page: Page, lang: AppLanguage = languageByCode('english')) {
        this.page = page;
        this.lang = lang;
    }

    // ---- Locators ----
    introTitle = () => this.page.getByText(copyRe('storyIntroTitle', this.lang, { apostrophe: 'any' }));
    readTodaysStoryButton = () => this.page.getByRole('button', { name: copyRe('storyIntroCta', this.lang, { apostrophe: 'any' }) });
    backButton = () => this.page.locator('.all-back-button');
    progress = () => this.page.getByRole('progressbar');
    nextPageButton = () => this.page.getByRole('button', { name: copyRe(['storyNextPage', 'storyFinish'], this.lang) });
    listenButton = () => this.page.getByRole('button', { name: copyRe('storyListen', this.lang) });
    doneLabel = () => this.page.getByText(copyRe('storyDone', this.lang));
    startSessionButton = () => this.page.getByRole('button', { name: copyRe('storyStartSession', this.lang) });

    // ---- Actions ----

    /** On /story-intro: assert the intro and open the reader. */
    async openReader(): Promise<void> {
        await expect(this.page).toHaveURL(/\/story-intro/);
        await expect(this.introTitle()).toBeVisible();
        await this.readTodaysStoryButton().click();
        await expect(this.page).toHaveURL(/\/story\/[^/]+$/, { timeout: 30000 });
        await expect(this.progress()).toBeVisible({ timeout: 30000 });
    }

    /** Current page and total from the progress bar ("Page 2 of 4"). */
    async pageInfo(): Promise<{ page: number; total: number }> {
        const bar = this.progress();
        return {
            page: Number(await bar.getAttribute('aria-valuenow')),
            total: Number(await bar.getAttribute('aria-valuemax')),
        };
    }

    /**
     * Read every page: wait for each page's audio to end (Next appears), go on, until the thanks
     * screen. Returns the pages read and whether Next was ever offered before the audio ended.
     */
    async readToEnd(maxPerPageMs = 90_000): Promise<{ pages: number; total: number; nextBeforeAudioEnded: boolean }> {
        const { total } = await this.pageInfo();
        let pages = 0;
        let nextBeforeAudioEnded = false;
        while (!(await this.startSessionButton().isVisible())) {
            const before = await this.pageInfo();
            // Next must not be offered at the very start of a page (it waits for the audio).
            if (await this.nextPageButton().isVisible()) nextBeforeAudioEnded = true;
            await expect(this.nextPageButton().or(this.listenButton()).or(this.startSessionButton()).first())
                .toBeVisible({ timeout: maxPerPageMs });
            if (await this.startSessionButton().isVisible()) break;
            if (await this.listenButton().isVisible()) {
                await this.listenButton().click();
                await expect(this.nextPageButton()).toBeVisible({ timeout: maxPerPageMs });
            }
            await this.nextPageButton().click();
            pages++;
            if (before.page < before.total) {
                await expect(this.progress()).toHaveAttribute('aria-valuenow', String(before.page + 1));
            }
            if (pages > total + 1) throw new Error(`story did not finish after ${pages} pages (of ${total})`);
        }
        await expect(this.doneLabel()).toBeVisible();
        return { pages, total, nextBeforeAudioEnded };
    }

    /** Thanks screen → /milestone-intro. */
    async startSession(): Promise<void> {
        await this.startSessionButton().click();
        await expect(this.page).toHaveURL(/\/milestone-intro/, { timeout: 30000 });
    }
}
