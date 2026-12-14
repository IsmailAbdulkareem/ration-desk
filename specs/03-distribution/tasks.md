# Tasks: Distribution Day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16, R17, R18, R19, R20, R21): Write tests for distribution rules, calendar-month reset, Small/Large packages, exact stock, sequential slip numbers, and atomic refusals (`R16-a` to `R21-a`) | Files: tests/03-distribution.test.ts | Done when: `npm test` runs and the new `03-distribution` tests fail
- [x] 2 (R16, R17, R18, R19, R20, R21): Create `lib/distribution.ts` and implement `distribute()` and distribution persistence in `lib/ration-desk.ts` | Files: lib/distribution.ts, lib/ration-desk.ts | Done when: all `R16`–`R21` tests in `tests/03-distribution.test.ts` pass
- [x] 3 (R16, R17, R18, R19, R20, R21): Add `/distribute` tab (`app/nav-tabs.tsx`, `app/distribute/page.tsx`) with CNIC/date form, slip display, refusal banner, and live stock/low-stock updates | Files: app/nav-tabs.tsx, app/distribute/page.tsx | Done when: giving valid and refused rations works by hand, slip shows masked CNIC, stock/warnings update, and data persists after refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
