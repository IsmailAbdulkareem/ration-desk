# Plan: Monthly Report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all monthly report aggregation and CSV formatting inside `lib/report.ts`, while `lib/ration-desk.ts` delegates `getMonthlyReport(month)` to `lib/report.ts` using the desk's isolated `families` and `distributions` arrays. Write Vitest tests in `tests/04-report.test.ts` covering `R22`–`R26` (including empty months, cross-month exclusion, registration order for `notServed`, and CSV output with masked CNICs) before implementing `lib/report.ts`. Add a dedicated **Report** tab at `/report` (`app/report/page.tsx` and `app/nav-tabs.tsx`) with a month picker, summary metrics, area and stock-used tables, eligible not-served list, and a **Download CSV** button.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/report.ts | new | Builds `MonthlyReport` (`buildMonthlyReport`) and formats Excel-ready CSV (`formatMonthlyReportCsv`) with masked CNICs |
| lib/ration-desk.ts | changed | Implements `getMonthlyReport(month)` by delegating to `buildMonthlyReport()` |
| tests/04-report.test.ts | changed | Vitest tests covering `R22-a`, `R22-b`, `R23-a`, `R24-a`, `R25-a`, and `R26-a` |
| app/nav-tabs.tsx | changed | Adds the **Report** (`/report`) tab link |
| app/report/page.tsx | new | Monthly Report screen with month picker, stats, area/stock/not-served tables, and Download CSV button |

## 3. Data
`getMonthlyReport("2026-12")` returns:
```json
{
  "familiesServed": 2,
  "byArea": {
    "Naya Nazimabad": 0,
    "Orangi": 2,
    "Korangi": 0,
    "Lyari": 0,
    "Malir": 0
  },
  "stockUsed": {
    "flour": 30,
    "rice": 15,
    "sugar": 6,
    "oil": 6,
    "daal": 6
  },
  "notServed": ["42101-7654321-2"]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | `month: string` (`YYYY-MM`) | `MonthlyReport` | R22, R23, R24, R25 |
| `formatMonthlyReportCsv(month, report, families)` | `month`, `MonthlyReport`, `Family[]` | CSV string with masked CNICs | R26 |

## 5. Screens
On `app/report/page.tsx` (accessed via the **Report** tab at `/report`):
- **Month picker** (`<input type="month">`, defaulting to current `YYYY-MM`) and **Download CSV** button (`ration-report-YYYY-MM.csv`).
- **Summary**: `Families Served` count for the selected month.
- **By Area table**: all 5 areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`) with counts (including `0`).
- **Stock Used table**: all 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) with units (`kg` / `litres`) and amounts (including `0`).
- **Eligible Families Not Served table**: Name and masked CNIC (`maskCnic()`) in registration order.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: counts families served in selected month and excludes other months | R22-a | tests/04-report.test.ts |
| R22-b: returns 0 served and 0 totals for a month with no rations | R22-b | tests/04-report.test.ts |
| R23-a: counts all 5 areas including 0 for unserved areas | R23-a | tests/04-report.test.ts |
| R24-a: totals stock used across Small and Large packages for all 5 items | R24-a | tests/04-report.test.ts |
| R25-a: lists eligible not-served CNICs in registration order and excludes review/not_eligible | R25-a | tests/04-report.test.ts |
| R26-a: formats CSV with matching numbers and masked CNICs only | R26-a | tests/04-report.test.ts |

## 7. Risks
- CSV cells containing commas or quotes breaking Excel columns: escape cells with double quotes when needed.
- Raw CNICs leaking into CSV export: always pass CNICs through `maskCnic()` in `formatMonthlyReportCsv()`.
- `byArea` or `stockUsed` missing keys in empty months: initialize every `AREAS` and `ITEMS` key to `0`.
