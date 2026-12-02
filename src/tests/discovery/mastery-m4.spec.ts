import { defineMasterySuite } from './masterySuite';

/** Mastery M4 — REG-054…REG-060 (testcase/M4-M7 - Sheet1.csv; S1/S2 gating: testcase/S1-S2-Gating.csv). See masterySuite.ts. */
defineMasterySuite({
  level: 'M4',
  next: 'M5',
  readP1: 'REG-054',
  noSkip: 'REG-060',
  s1Pass: 'REG-055',
  wordWall: 'REG-057',
  s2Pass: 'REG-058',
  fullPass: 'REG-059',
  s1Fail: 'REG-056',
  s1KeepsMilestone: 'REG-081',
  s2Fail: 'REG-087',
  noSkipS2: 'REG-093',
  resumeAfterS1: 'REG-094',
  resumeAfterS2Fail: 'REG-095',
  s2Hearts: 'REG-096',
  s2Retry: 'REG-097',
  s1FailLocks: 'REG-098',
});
