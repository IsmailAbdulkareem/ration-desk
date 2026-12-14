# Spec: Distribution Day

- Feature: 03 Distribution
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day, volunteers currently track handouts on paper, which lets families collect ration twice in the same month or receive ration while under review or when stock is short. This feature validates eligibility, monthly limits, and stock availability before issuing a numbered ration slip and reducing stock atomically.

## 2. User stories
- As a volunteer, I want to enter a family's CNIC and select a distribution date to issue the right Small or Large ration package, so that every handout is fast and accurate.
- As a volunteer, I want unregistered, non-eligible, duplicate-month, or short-stock attempts to be refused with a clear reason without changing stock or slip numbers, so that records stay accurate.
- As a volunteer, I want to see the issued slip details (with masked CNIC), the list of distributed rations, and updated low-stock warnings immediately after each ration.
- As a volunteer, I want to see each registered family's current ration status (**Delivered**, **Pending**, **In Process**, or **Not Eligible**) on the Families screen.

## 3. Rules
- R16: Only **eligible** families can receive ration. Families with status **review** or **not_eligible** are refused with a clear message.
- R17: A CNIC that is not registered is refused with a clear message.
- R18: A family can receive ration only once per **calendar month** (`YYYY-MM`). Eligibility resets on the 1st of every month (for example, `2026-12-31` and `2027-01-01` are in different months and both are allowed).
- R19: The family receives the package for its size (**Small** for 1–4 members; **Large** for 5+ members). If any item in stock is less than the required package amount, refuse with a clear message and change nothing.
- R20: Giving ration reduces the stock of each of the 5 items by the package amount (and updates low-stock warnings).
- R21: Every successful ration issues a unique sequential slip number (`SLIP-001`, `SLIP-002`, ...). A slip number is never reused, and a refused attempt does not consume a slip number.
- Check order when multiple rules fail:
  1. Valid date (`YYYY-MM-DD`) and registered CNIC (`R17`)
  2. Eligible family status (`R16`)
  3. Not already served in that calendar month (`R18`)
  4. Enough stock for all 5 items in the family's package (`R19`)

## 4. Acceptance criteria
- R16-a: Given a registered **eligible** family with sufficient stock, when the volunteer gives ration, then it succeeds and returns a slip.
- R16-b: Given a registered **review** or **not_eligible** family, when the volunteer tries to give ration, then it is refused with a clear message and stock/slips are unchanged.
- R17-a: Given an unregistered CNIC, when the volunteer tries to give ration, then it is refused with a clear message and stock/slips are unchanged.
- R18-a: Given an eligible family already received ration on `2026-12-14`, when the volunteer tries to give ration again on `2026-12-31`, then it is refused with a clear message and stock/slips are unchanged.
- R18-b: Given an eligible family received ration on `2026-12-31`, when they request ration on `2027-01-01` (new calendar month), then it succeeds.
- R19-a: Given an eligible family of `4` members, when ration is given, then the **Small** package (`10, 5, 2, 2, 2`) is used.
- R19-b: Given an eligible family of `5` members, when ration is given, then the **Large** package (`20, 10, 4, 4, 4`) is used.
- R19-c: Given stock is **exactly enough** for the required package (`10, 5, 2, 2, 2` for Small), when ration is given, then it succeeds and stock becomes `0, 0, 0, 0, 0`.
- R19-d: Given any single item is short (e.g., `oil` is `1` litre when `2` litres are needed), when ration is attempted, then it is refused with a clear message and **none** of the 5 items are reduced.
- R20-a: Given stock is `25, 10, 5, 5, 5` and a Small package (`10, 5, 2, 2, 2`) is given, when ration succeeds, then stock becomes `15, 5, 3, 3, 3`.
- R21-a: Given two successful rations, when slips are issued, then they receive `SLIP-001` and `SLIP-002`, and a refused attempt in between does not consume a slip number.

## 5. Edge cases
- Family of `4` (upper limit of Small) vs family of `5` (lower limit of Large).
- Stock **exactly enough** for one package (`0` remaining after handout).
- `2026-12-31` followed by `2027-01-01` (resets on the 1st of the new month).
- Invalid date format or missing date: refused, stock and slips unchanged.
- Multiple failures at once (e.g., review family when stock is also empty): follows confirmed check order.
- Refused attempt must never change stock or consume a slip number.

## 6. Not included
- Printing physical paper slips.
- Monthly summary report and CSV export (covered in Feature 4).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean? | Calendar month — resets on the 1st of every month, with date selection for distribution. |
| In what order should checks run if several fail? | Registered CNIC & valid date → eligible status → not already served this month → enough stock. |
| What should a slip number look like, and does a refused try use a number? | Sequential `SLIP-001`, `SLIP-002`, ...; never reuse a slip number, and refused tries do not consume a number. |

## 8. Change log
- v1 (2026-12-14): first version checked against `CLIENT-BRIEF.md` and client answers
- v2 (2026-12-14): show Distributed Rations list (instead of Remaining Stock table) on Distribution screen, and show Delivered / Pending / In Process / Not Eligible ration status per family on Families screen
