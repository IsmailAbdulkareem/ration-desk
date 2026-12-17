# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all stock validation, per-item capacity tracking, and low-stock calculation in `lib/stock.ts`, while `lib/ration-desk.ts` keeps the public `RationDesk` contract and delegates stock operations to `lib/stock.ts` within each isolated `createRationDesk()` instance. Write Vitest tests in `tests/02-stock.test.ts` covering `R11`–`R15` (including the exact 20% boundary and refused additions) before implementing `lib/stock.ts` and wiring it into `lib/ration-desk.ts`. Provide a clean, minimalist tab navigation bar between Families (`/`) and Stock (`/stock`), keeping Families on `app/page.tsx` and moving Stock to `app/stock/page.tsx` with `localStorage` persistence.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/stock.ts | new | Stock rules, validation, units, Small/Large package definitions, and 20% low-stock helper |
| lib/ration-desk.ts | changed | Delegates `addStock`, `getStock`, `getLowStockItems`, and `stock`/`capacity` persistence to `lib/stock.ts` |
| tests/02-stock.test.ts | changed | Vitest tests covering `R11-a` through `R15-a` (at least 8 tests, including exactly at 20% low level) |
| app/globals.css | changed | Minimalist, clean layout, form, card, table, and tab styles |
| app/layout.tsx | changed | Shared header and minimalist tab navigation (`/` Families, `/stock` Stock) |
| app/page.tsx | changed | Minimalist Families registration and list UI |
| app/stock/page.tsx | new | Dedicated Stock tab route (Add Stock form, stock table with units, empty/low-stock warnings, and Small/Large packages) |

## 3. Data
```json
{
  "families": [],
  "stock": {
    "flour": 25,
    "rice": 0,
    "sugar": 20,
    "oil": 0,
    "daal": 0
  },
  "capacity": {
    "flour": 25,
    "rice": 0,
    "sugar": 100,
    "oil": 0,
    "daal": 0
  }
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock(item, quantity)` | `item: string`, `quantity: number` | `Result` (`{ ok: true }` or `{ ok: false, error }`) | R11, R12, R15 |
| `getStock()` | None | `Record<Item, number>` | R11, R15 |
| `getLowStockItems()` | None | `Item[]` (items with `capacity > 0` and `stock <= capacity * 0.2`) | R14 |
| `getData()` | None | `DeskData` including `families`, `stock`, `capacity` | R11, R14, R15 |

## 5. Screens
On `app/stock/page.tsx` (accessed via the **Stock** tab at `/stock`) and `app/page.tsx` (**Families** tab at `/`):
- **Add Stock form**: dropdown of the 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`), quantity input, and `Add stock` button, plus an inline error banner if `addStock()` returns `{ ok: false, error }`.
- **Empty stock message**: shown when any item has `0` stock, naming the empty items.
- **Low-stock warning**: clear warning banner naming every item in `getLowStockItems()` (at `<= 20%` of its capacity), hidden when no items are running low.
- **Current Stock table**: each item, its current amount, and its unit (`kg` or `litres`).
- **Packages reference**: Small (1–4 members: 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal) and Large (5+ members: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: all 5 items start at 0 | R11-a | tests/02-stock.test.ts |
| R12-a: accepts valid whole-number stock additions | R12-a | tests/02-stock.test.ts |
| R12-b: refuses quantity 0, -5, and 2.5 | R12-b | tests/02-stock.test.ts |
| R12-c: refuses unknown or wrong-case item names | R12-c | tests/02-stock.test.ts |
| R14-a: initial 0 stock is not flagged as 20%-low | R14-a | tests/02-stock.test.ts |
| R14-b: item exactly at 20% capacity (20 of 100) is flagged low | R14-b | tests/02-stock.test.ts |
| R14-c: item above 20% capacity (21 of 100) is not flagged low | R14-c | tests/02-stock.test.ts |
| R15-a: refused stock additions change nothing | R15-a | tests/02-stock.test.ts |

## 7. Risks
- Floating-point rounding in `capacity * 0.2`: compare `stock * 5 <= capacity` (exact integer arithmetic) instead of `stock <= capacity * 0.2`.
- Restoring older `localStorage` data saved during Feature 1 (which only has `families` and no `stock`/`capacity`): default missing `stock` and `capacity` entries to `0`.
- Shared mutable state across `createRationDesk()` instances: return fresh copies in `getStock()` and `getData()`.
