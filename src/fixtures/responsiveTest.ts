import { test as appTest, expect } from './appTest';

/** Device classes from the UI/UX test plan's matrix; set per project in playwright.config.ts. */
export type Profile = 'phone' | 'tablet' | 'laptop' | 'desktop';

export const test = appTest.extend<{ profile: Profile }>({
  profile: async ({}, use, testInfo) => {
    const profile = testInfo.project.metadata?.profile as Profile | undefined;
    if (!profile) throw new Error(`Project "${testInfo.project.name}" has no metadata.profile — responsive specs only run in the device projects`);
    await use(profile);
  },
});

/**
 * The device profiles a case runs on (the "Devices" column of the test plan), as test details:
 * `test('UI-02 …', onDevices('phone', 'laptop'), async (…) => …)`. Each device project only
 * collects cases tagged with its profile (`grep` in playwright.config.ts), so a case is not even
 * listed — rather than reported as skipped — on the devices it is not meant for.
 */
export function onDevices(...profiles: Profile[]): { tag: string[] } {
  return { tag: profiles.map((p) => `@${p}`) };
}

export { expect };
