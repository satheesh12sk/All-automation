import { defineMasterySuite } from './masterySuite';

/** Mastery M6 — REG-064…REG-066 (testcase/M4-M7 - Sheet1.csv; S1/S2 gating: testcase/S1-S2-Gating.csv). See masterySuite.ts. */
defineMasterySuite({
  level: 'M6',
  next: 'M7',
  readP1: 'REG-064',
  fullPass: 'REG-066',
  s1Fail: 'REG-065',
  s1KeepsMilestone: 'REG-083',
  s2Fail: 'REG-089',
});
