import { defineMasterySuite } from './masterySuite';

/** Mastery M8 — REG-073…REG-076 (testcase/M8-M9 - Sheet1.csv; S1/S2 gating: testcase/S1-S2-Gating.csv). See masterySuite.ts. */
defineMasterySuite({
  level: 'M8',
  next: 'M9',
  readP1: 'REG-073',
  paragraph: true,
  s1Pass: 'REG-074',
  fullPass: 'REG-075',
  networkPractice: 'REG-076',
  s1KeepsMilestone: 'REG-085',
  s2Fail: 'REG-091',
});
