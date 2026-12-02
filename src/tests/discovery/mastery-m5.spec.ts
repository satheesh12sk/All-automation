import { defineMasterySuite } from './masterySuite';

/** Mastery M5 — REG-061…REG-063 (testcase/M4-M7 - Sheet1.csv; S1/S2 gating: testcase/S1-S2-Gating.csv). See masterySuite.ts. */
defineMasterySuite({
  level: 'M5',
  next: 'M6',
  readP1: 'REG-061',
  fullPass: 'REG-063',
  s1Fail: 'REG-062',
  s1KeepsMilestone: 'REG-082',
  s2Fail: 'REG-088',
});
