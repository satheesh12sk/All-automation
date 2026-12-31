#!/usr/bin/env node
/**
 * Plans the "Playwright Tests" workflow: which jobs to run for a suite and language.
 *   node scripts/ci-matrix.js <suite> <lang|all>
 * Prints GitHub Actions outputs: tests=<matrix of parts x languages>, reports=<list of languages>.
 *
 * The functional suite is split into parts of about 30-40 min that share nothing: every spec file
 * mints its own guest learner. A spec file that is in no part, or in two, is an error, so a new file cannot be
 * left out of CI unnoticed.
 */
const fs = require('node:fs');
const path = require('node:path');
const { LANGUAGES } = require('../src/utils/languages');

const D = 'src/tests/discovery/';
const PARTS = {
  'discovery': [`${D}discovery.spec.ts`],
  'foundation': [`${D}foundation-f1.spec.ts`, `${D}foundation-f2.spec.ts`, `${D}foundation-f3.spec.ts`],
  'mastery-m4-m5': [`${D}mastery-m4.spec.ts`, `${D}mastery-m5.spec.ts`],
  'mastery-m6-m7': [`${D}mastery-m6.spec.ts`, `${D}mastery-m7.spec.ts`],
  'mastery-m8-m9': [`${D}mastery-m8.spec.ts`, `${D}mastery-m9.spec.ts`],
  'story': [`${D}story.spec.ts`],
};
const MASTERY = ['mastery-m4-m5', 'mastery-m6-m7', 'mastery-m8-m9'];
const SUITES = {
  discovery: ['discovery'],
  foundation: ['foundation'],
  mastery: MASTERY,
  story: ['story'],
  responsive: ['responsive'],
  functional: ['discovery', 'foundation', ...MASTERY, 'story'],
  all: ['discovery', 'foundation', ...MASTERY, 'story', 'responsive'],
};
const RESPONSIVE_PROJECTS = ['phone-android', 'phone-ios', 'tablet-ios', 'laptop-chromium', 'laptop-firefox', 'laptop-webkit', 'desktop-chromium'];

const planned = Object.values(PARTS).flat().sort();
const onDisk = fs.readdirSync(path.join(__dirname, '..', D)).filter((f) => f.endsWith('.spec.ts')).map((f) => D + f).sort();
if (planned.join() !== onDisk.join()) {
  throw new Error(`Every spec in ${D} must be in exactly one part of scripts/ci-matrix.js.\n  planned: ${planned.join(', ')}\n  on disk: ${onDisk.join(', ')}`);
}

const [suite = 'functional', lang = 'en'] = process.argv.slice(2);
if (!SUITES[suite]) throw new Error(`Unknown suite "${suite}". Expected one of: ${Object.keys(SUITES).join(', ')}`);
if (lang !== 'all' && !LANGUAGES[lang]) throw new Error(`Unknown language "${lang}". Expected all or one of: ${Object.keys(LANGUAGES).join(', ')}`);

const langs = lang === 'all' ? Object.keys(LANGUAGES) : [lang];
const include = langs.flatMap((l) =>
  SUITES[suite].map((part) =>
    part === 'responsive'
      ? { lang: l, part, browsers: 'chromium firefox webkit', args: RESPONSIVE_PROJECTS.map((p) => `--project=${p}`).join(' ') }
      : { lang: l, part, browsers: 'chromium', args: `--project=chromium ${PARTS[part].join(' ')}` },
  ),
);
console.log(`tests=${JSON.stringify({ include })}`);
console.log(`reports=${JSON.stringify(langs)}`);
