# Spec: Stock

- Feature: 02 Stock
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers currently have no visibility into remaining ration inventory, so stock runs out without warning. This feature tracks the 5 ration items, validates incoming stock additions, displays the Small and Large package quantities, and warns volunteers when any item is empty or running low.

## 2. User stories
- As a volunteer, I want to add incoming stock for the 5 items with whole-number quantities above 0, so that inventory stays accurate.
- As a volunteer, I want to see the current stock of each item with its unit and the Small/Large package sizes, so that I know what is available.
- As a volunteer, I want a clear empty-stock message at 0 and a low-stock warning when an item reaches 20% or less of its capacity, so that we can restock before running out.

## 3. Rules
- R11: Keep 5 items: `flour` (kg), `rice` (kg), `sugar` (kg), `oil` (litres), `daal` (kg). Stock for every item starts at `0`.
- R12: Volunteers add stock when it arrives. The item must be one of the 5 supported items, and the quantity must be a whole number above `0` (1 or more).
- R13: Each family gets a package based on its size:
  - **Small** (1 to 4 members): 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal
  - **Large** (5 or more members): 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal
- R14: Show a clear warning when an item is running low, and an empty-stock message when an item is at `0`:
  - **Empty stock**: when an item's stock is `0` (including initial `0` stock), show an empty stock message.
  - **Running low**: when an item has been stocked and its remaining amount is **20% or less** of its capacity (for example, `20` kg or less out of `100` kg capacity), it is considered running low (inclusive: `<= 20%`).
  - When an item is restocked above 20% of its capacity, the low-stock warning for that item is hidden.
- R15: Stock can never go below `0`; invalid stock additions change nothing and return a clear error message.

## 4. Acceptance criteria
- R11-a: Given a new desk with no stock added, when checking stock, then all 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) start at `0`.
- R12-a: Given item `"sugar"` and quantity `100`, when the volunteer adds stock, then it is accepted and `sugar` stock becomes `100` kg.
- R12-b: Given quantity `0`, `-5`, or `2.5`, when the volunteer adds stock, then it is refused with a clear error message.
- R12-c: Given an unknown item `"salt"`, when the volunteer adds stock, then it is refused with a clear error message.
- R13-a: Given the volunteer views the stock screen, then both **Small** (1–4 members: 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal) and **Large** (5+ members: 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal) packages are displayed.
- R14-a: Given `sugar` has initial stock `0`, when checking stock, then an empty stock message is shown.
- R14-b: Given `sugar` had `100` kg capacity and remaining stock is **exactly at** `20` kg (20% of 100), when checking low-stock items, then `sugar` is flagged as running low.
- R14-c: Given `sugar` had `100` kg capacity and remaining stock is `21` kg (above 20% of 100), when checking low-stock items, then `sugar` is **not** flagged as running low.
- R15-a: Given `flour` has `25` kg and a volunteer submits an invalid addition (`0`, `-5`, `2.5`, or unknown item `"salt"`), when the addition is refused, then `flour` remains `25` kg and nothing changes.

## 5. Edge cases
- Quantity `0` (just below minimum valid quantity `1`): refused, stock unchanged.
- Negative quantity `-5`: refused, stock unchanged.
- Non-whole quantity `2.5`: refused, stock unchanged.
- Unknown item (e.g., `"salt"` or `"Flour"` with wrong casing): refused, stock unchanged.
- Remaining stock **exactly at** 20% of capacity (e.g., `20` out of `100`): counts as running low (`<= 20%`).
- Remaining stock at `21` out of `100` (just above 20%): does not count as running low.
- Initial `0` stock: displays an empty stock message until stock is added.

## 6. Not included
- Subtracting stock directly on the stock screen (stock is reduced during distribution in Feature 3).
- Editing or deleting past stock entries.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item "running low"? | When remaining stock is 20% or less of its capacity (e.g., 20 kg remaining out of 100 kg added). |
| If an item is **exactly at** that level (e.g., 20 out of 100), does it count as running low? | Yes, at 20 it is considered low (`<= 20%`). |
| Should initial `0` stock show a warning? | Initial `0` stock shows an empty stock message. |

## 8. Change log
- v1 (2026-12-14): first version checked against `CLIENT-BRIEF.md` and client answers
- v2 (2026-12-14): clarified that Stock is accessed from its own navigation tab separate from Families
