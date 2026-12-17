# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11, R12, R14, R15): Write tests for stock initialization, validation, 20% low-stock boundary, and atomic failure (`R11-a` to `R15-a`) | Files: tests/02-stock.test.ts | Done when: `npm test` runs and the new `02-stock` tests fail
- [x] 2 (R11, R12, R14, R15): Create `lib/stock.ts` and wire `addStock()`, `getStock()`, `getLowStockItems()`, and stock persistence in `lib/ration-desk.ts` | Files: lib/stock.ts, lib/ration-desk.ts | Done when: all `R11`–`R15` tests in `tests/02-stock.test.ts` pass
- [x] 3 (R11, R12, R13, R14, R15): Move Stock UI to `/stock` (`app/stock/page.tsx`), add minimalist tab navigation (`app/layout.tsx`, `app/globals.css`), and polish `app/page.tsx` | Files: app/globals.css, app/layout.tsx, app/page.tsx, app/stock/page.tsx | Done when: both `/` and `/stock` tabs work cleanly, warnings show/hide correctly, and stock persists after refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
