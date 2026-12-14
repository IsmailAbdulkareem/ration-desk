# Tasks: Monthly Report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R22, R23, R24, R25, R26): Write tests for monthly report counts, area/stock totals, registration-order `notServed`, empty month, and CSV formatting (`R22-a` to `R26-a`) | Files: tests/04-report.test.ts | Done when: `npm test` runs and the new `04-report` tests fail
- [ ] 2 (R22, R23, R24, R25, R26): Create `lib/report.ts` (`buildMonthlyReport`, `formatMonthlyReportCsv`) and implement `getMonthlyReport()` in `lib/ration-desk.ts` | Files: lib/report.ts, lib/ration-desk.ts | Done when: all `R22`–`R26` tests in `tests/04-report.test.ts` pass
- [ ] 3 (R22, R23, R24, R25, R26): Add `/report` tab (`app/nav-tabs.tsx`, `app/report/page.tsx`) with month picker, summary/area/stock/not-served tables, and Download CSV button | Files: app/nav-tabs.tsx, app/report/page.tsx | Done when: switching months updates all numbers, masked CNICs are shown, and downloaded CSV opens in Excel with matching numbers
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
