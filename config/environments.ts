/**
 * Base URLs per environment.
 * Precedence: BASE_URL (explicit override) > ENV > TEST_ENV > 'AXL-TEST'.
 * Names are case-insensitive, so ENV=axl-test and ENV=AXL-TEST both work.
 */
export const ENVIRONMENTS = {
  'AXL-TEST': 'https://axl-test.the-axl.ai',
  // AXL portal like LAB2; its first card opens /all-v4, which frames ALL from /learn.
  UAT: 'https://uat-test.the-axl.ai',
  // AXL portal like LAB2, but (31 Dec 2026) its ALL card still opens the old app at /all-app, which
  // this suite does not cover. Add LAB1 to the env list in playwright.yml once it opens /learn.
  LAB1: 'https://lab.the-axl.ai',
  // AXL portal: login → /home cards → "Continue to ALL" (first card) → ALL at /learn.
  LAB2: 'https://lab2.the-axl.ai',
} as const;

export type EnvName = keyof typeof ENVIRONMENTS;

export const DEFAULT_ENV: EnvName = 'AXL-TEST';

export function resolveEnvName(): EnvName {
  const raw = (process.env.ENV || process.env.TEST_ENV || DEFAULT_ENV).toUpperCase();
  if (!(raw in ENVIRONMENTS)) {
    throw new Error(`Unknown environment "${raw}". Expected one of: ${Object.keys(ENVIRONMENTS).join(', ')}`);
  }
  return raw as EnvName;
}

export function resolveBaseUrl(): string {
  return process.env.BASE_URL || ENVIRONMENTS[resolveEnvName()];
}

/**
 * Where the ALL app is mounted. On lab2 and UAT it lives under /learn (the portal frames
 * /learn/index.html), so its /roadmap is /learn/roadmap. Override with APP_PATH.
 */
const APP_PATHS: Partial<Record<EnvName, string>> = { LAB1: '/learn', LAB2: '/learn', UAT: '/learn' };

/** An ALL route ('/roadmap', '/learn?step=s1') as a URL path in the configured environment. */
export function appPath(route: string): string {
  return (process.env.APP_PATH ?? APP_PATHS[resolveEnvName()] ?? '') + route;
}

/** The portal page the first /home card ("Continue to ALL") must open; it frames ALL. */
const PORTAL_ALL_PAGES: Partial<Record<EnvName, string>> = { LAB1: '/learn', LAB2: '/learn', UAT: '/all-v4' };

export function portalAllPage(): string | undefined {
  return PORTAL_ALL_PAGES[resolveEnvName()];
}

/**
 * Service workers are blocked where ALL is mounted under a path (lab2, UAT): its worker caches API
 * responses and fetches outside Playwright's routing on WebKit, so stage overrides and network
 * faults would silently not apply. Without it the app behaves as on axl-test (see gotoApp).
 */
export function serviceWorkerPolicy(): 'block' | 'allow' {
  return appPath('') ? 'block' : 'allow';
}
