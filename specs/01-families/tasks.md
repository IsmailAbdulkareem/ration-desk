# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R9): Write test for `maskCnic()` (`R9-a`) | Files: tests/01-families.test.ts | Done when: `npm test` runs and the `R9-a` test fails
- [ ] 2 (R9): Implement `maskCnic()` | Files: lib/ration-desk.ts | Done when: task 1 test passes
- [ ] 3 (R1, R2, R3, R4, R5, R6): Write tests for family input validation (`R1-a` to `R6-b`) | Files: tests/01-families.test.ts | Done when: `npm test` runs and the validation tests fail
- [ ] 4 (R7, R8, R10): Write tests for duplicate CNIC, eligibility calculation, and atomic failure (`R7-a`, `R8-a` to `R8-g`, `R10-a`) | Files: tests/01-families.test.ts | Done when: `npm test` runs and the `R7`, `R8`, and `R10` tests fail
- [ ] 5 (R1, R2, R3, R4, R5, R6, R7, R8, R10): Implement `createRationDesk()`, `registerFamily()`, `getFamily()`, and `getData()` | Files: lib/ration-desk.ts | Done when: all `R1`–`R10` tests in `tests/01-families.test.ts` pass
- [ ] 6 (R1, R2, R3, R4, R5, R6, R7, R8, R9, R10): Build the families screen with `localStorage` persistence and masked CNICs | Files: app/families/page.tsx | Done when: registering valid, invalid, and duplicate families works by hand, CNICs are masked on screen, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are 

