# Plan: Distribution Day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all distribution validation, package selection (Small for 1–4 members, Large for 5+), calendar-month duplicate checking, slip numbering (`SLIP-001`, `SLIP-002`, ...), and stock sufficiency checks in `lib/distribution.ts`. Wire `distribute(cnic, date)` and `distributions` / `nextSlipNumber` persistence into `lib/ration-desk.ts` within each isolated `createRationDesk()` instance. Write Vitest tests in `tests/03-distribution.test.ts` covering `R16`–`R21` before implementing `lib/distribution.ts`. Add a dedicated **Distribute** tab at `/distribute` (`app/distribute/page.tsx` and `app/nav-tabs.tsx`) using the minimalist UI and `localStorage` persistence.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/distribution.ts | new | Distribution validation, date parsing, Small/Large package lookup, slip formatting, and restoration helpers |
| lib/ration-desk.ts | changed | Implements `distribute(cnic, date)` and persists `distributions` and `nextSlipNumber` in `getData()` / `createRationDesk(saved)` |
| tests/03-distribution.test.ts | new | Vitest tests covering `R16`–`R21` (11 tests, including 4 vs 5 members, exact stock, Dec 31 -> Jan 1, and atomic refusals) |
| app/nav-tabs.tsx | changed | Adds the **Distribute** (`/distribute`) tab link |
| app/distribute/page.tsx | new | Distribute screen: CNIC input, date input (today by default), Give ration button, slip card, refusal banner, and updated stock/low-stock warning |

## 3. Data
```json
{
  "families": [],
  "stock": { "flour": 15, "rice": 5, "sugar": 3, "oil": 3, "daal": 3 },
  "capacity": { "flour": 25, "rice": 10, "sugar": 5, "oil": 5, "daal": 5 },
  "distributions": [
    {
      "slip": "SLIP-001",
      "cnic": "42101-1234567-1",
      "date": "2026-12-14",
      "month": "2026-12",
      "area": "Orangi",
      "packageSize": "Small",
      "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
    }
  ],
  "nextSlipNumber": 2
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | `cnic: string`, `date: string` (`YYYY-MM-DD`) | `Result<{ slip: string; package: Record<Item, number> }>` | R16, R17, R18, R19, R20, R21 |
| `getData()` | None | `DeskData` including `distributions` and `nextSlipNumber` | R18, R20, R21 |

## 5. Screens
On `app/distribute/page.tsx` (accessed via the **Distribute** tab at `/distribute`):
- **Give Ration form**: CNIC input, date input (defaulting to today's `YYYY-MM-DD`), and **Give ration** button.
- **Refusal banner**: clear plain-language reason when refused (not registered, not eligible / under review, already received this month, invalid date, or not enough stock).
- **Slip card** (on success): slip number, family name, masked CNIC (`maskCnic()`), area, date, package size (`Small` or `Large`), and the 5 item amounts with units.
- **Live warnings & distributed list**: low-stock (`<= 20%`) warning banner updated after each ration, plus a **Distributed Rations** list showing who received ration (slip, family name, masked CNIC, area, date, package size). Remaining stock amounts stay on `/stock`.
- **Families ration status (`app/page.tsx`)**: each family row displays **Delivered** (received this month), **Pending** (eligible, waiting), **In Process** (supervisor review), or **Not Eligible**.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: eligible family with enough stock receives ration and slip | R16-a | tests/03-distribution.test.ts |
| R16-b: review and not_eligible families are refused without changing stock or slips | R16-b | tests/03-distribution.test.ts |
| R17-a: unregistered CNIC is refused without changing stock or slips | R17-a | tests/03-distribution.test.ts |
| R18-a: same family refused on second attempt in the same calendar month | R18-a | tests/03-distribution.test.ts |
| R18-b: same family allowed on 2027-01-01 after receiving on 2026-12-31 | R18-b | tests/03-distribution.test.ts |
| R19-a: family of 4 receives Small package | R19-a | tests/03-distribution.test.ts |
| R19-b: family of 5 receives Large package | R19-b | tests/03-distribution.test.ts |
| R19-c: exact stock succeeds and leaves 0 remaining | R19-c | tests/03-distribution.test.ts |
| R19-d: short single item refuses and changes no stock | R19-d | tests/03-distribution.test.ts |
| R20-a: giving ration reduces stock by package amounts | R20-a | tests/03-distribution.test.ts |
| R21-a: sequential SLIP-001, SLIP-002 and refused attempt does not consume a slip number | R21-a | tests/03-distribution.test.ts |

## 7. Risks
- Invalid calendar dates like `"2026-02-30"` passing a naive regex: validate year/month/day against `Date.UTC` in `isValidDistributionDate()`.
- Slip numbers colliding after restoring `localStorage`: persist `nextSlipNumber` in `DeskData` and derive a safe floor from `distributions.length + 1` if missing.
- Partial stock deduction on short item: check all 5 items before mutating `stock`.
