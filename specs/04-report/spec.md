# Spec: Monthly Report

- Feature: 04 Report
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of each month, the welfare desk currently has no way to see how many families were helped, which areas received ration, how much stock was used, or which eligible families were missed. This feature generates a monthly summary for any selected month (`YYYY-MM`) and exports it as a CSV file that opens cleanly in Excel.

## 2. User stories
- As a volunteer or supervisor, I want to pick a month and see total families served, counts for all 5 areas, and total stock used for all 5 items, so that monthly reporting is accurate.
- As a volunteer or supervisor, I want to see the list of eligible families not served in that month (name and masked CNIC, in registration order), so that we can follow up with them.
- As a volunteer or supervisor, I want to download the monthly report as a CSV file that opens in Excel with the same numbers, so that we can share and archive it.

## 3. Rules
- R22: Show how many families received ration in the selected month (`YYYY-MM`). Rations from other months must not be counted.
- R23: Show how many families received ration in each of the 5 areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`), including `0` for areas with no rations in that month.
- R24: Show how much of each of the 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) was used in the selected month, including `0` if none was used.
- R25: List all **eligible** families who did not receive ration in the selected month, in the order they were registered. Families with status `review` or `not_eligible` are not included. On screen and in CSV, always show masked CNICs (`42101-*******-1`).
- R26: Provide a **Download CSV** action that exports the selected month's report as a `.csv` file with the same numbers and masked CNICs so it opens cleanly in Excel:
  - Proposed CSV sections:
    - Summary (`Month`, `Families Served`)
    - By Area (`Area`, `Families Served` for all 5 areas)
    - Stock Used (`Item`, `Amount`, `Unit` for all 5 items)
    - Eligible Families Not Served (`Name`, `Masked CNIC`)

## 4. Acceptance criteria
- R22-a: Given 2 families were served in `2026-12` and 1 family was served in `2026-11`, when generating the report for `2026-12`, then `familiesServed` is `2` (November's ration is not counted).
- R22-b: Given a month with no rations at all (e.g., `2026-10`), when generating the report for `2026-10`, then `familiesServed` is `0`.
- R23-a: Given 2 families in `Orangi` and 1 family in `Lyari` were served in `2026-12`, when generating the report for `2026-12`, then `byArea` is `{ "Naya Nazimabad": 0, Orangi: 2, Korangi: 0, Lyari: 1, Malir: 0 }`.
- R24-a: Given one Small package (`10, 5, 2, 2, 2`) and one Large package (`20, 10, 4, 4, 4`) were given in `2026-12`, when generating the report for `2026-12`, then `stockUsed` is `{ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }` (and all `0` in a month with no rations).
- R25-a: Given 3 eligible families (A, B, C registered in that order), 1 review family, and 1 not-eligible family, when only B is served in `2026-12`, then `notServed` contains A and C in registration order (`[A.cnic, C.cnic]`) and excludes B, review, and not-eligible families.
- R26-a: Given the `2026-12` report, when exporting to CSV, then the CSV contains the same `Families Served`, all 5 areas, all 5 stock-used amounts, and the `notServed` list with masked CNICs (never full CNICs).

## 5. Edge cases
- Rations from a previous or next month (e.g. `2026-11` or `2027-01`) must not be counted in `2026-12`.
- A month with no rations at all: `familiesServed` is `0`, every area is `0`, every item in `stockUsed` is `0`, and every eligible family appears in `notServed`.
- Registration order preserved in `notServed` even when some families in between were served.
- `review` and `not_eligible` families never appear in `notServed`.
- CSV cells containing commas (if any) are properly quoted, and full CNICs never appear in the CSV.

## 6. Not included
- Multi-month date ranges or PDF export.
- Editing historical distributions from the report screen.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Does the proposed 4-section CSV layout (Summary, By Area, Stock Used, Eligible Not Served with Name & Masked CNIC) match what you want to open in Excel? | Yes — use the 4-section CSV layout with masked CNICs. |

## 8. Change log
- v1 (2026-12-14): first draft from `CLIENT-BRIEF.md` (pending client confirmation on CSV layout)
