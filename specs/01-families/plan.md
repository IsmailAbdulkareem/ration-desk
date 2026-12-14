# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep all family validation, duplicate checking, eligibility calculation, and CNIC masking inside `lib/ration-desk.ts` with isolated per-desk state (`createRationDesk`). Write Vitest tests in `tests/01-families.test.ts` for every acceptance criterion first, then implement `maskCnic` and `registerFamily` / `getFamily` / `getData`. Finally, build `app/families/page.tsx` to call `lib/ration-desk.ts`, render masked CNICs, and persist desk data in `localStorage`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implements `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, `getData` |
| tests/01-families.test.ts | new | Vitest tests covering every acceptance criterion `R1-a` through `R10-a` |
| app/families/page.tsx | new | Family registration form, family list with masked CNICs, and `localStorage` persistence |

## 3. Data
```json
{
  "families": [
    {
      "name": "Tariq Mahmood",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 10000,
      "status": "eligible"
    }
  ]
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | CNIC string (`"42101-1234567-1"`) | Masked string (`"42101-*******-1"`) | R9 |
| `createRationDesk(saved?)` | Optional `DeskData` | Isolated `RationDesk` instance | R7, R10 |
| `registerFamily(input)` | `FamilyInput` | `Result<{ status: Status }>` | R1, R2, R3, R4, R5, R6, R7, R8, R10 |
| `getFamily(cnic)` | CNIC string | `Family \| undefined` | R7 |
| `getData()` | None | `DeskData` snapshot | R10 |

## 5. Screens
On `app/families/page.tsx`:
- A registration form with inputs for Head Name, CNIC, Phone, Area (dropdown of the 5 areas), Family Members, and Monthly Income, plus a Register button.
- Inline error banner when `registerFamily` returns `{ ok: false, error }`.
- A table/list of registered families showing Head Name, masked CNIC (`maskCnic(family.cnic)`), Phone, Area, Members, Income, and Eligibility status (`eligible`, `review`, `not_eligible`).
- Data loads from and saves to `localStorage` via `getData()` and `createRationDesk(saved)`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a valid head name is accepted | R1-a | tests/01-families.test.ts |
| R1-b empty head name is refused | R1-b | tests/01-families.test.ts |
| R2-a valid CNIC format is accepted | R2-a | tests/01-families.test.ts |
| R2-b invalid CNIC format is refused | R2-b | tests/01-families.test.ts |
| R3-a valid 11-digit phone starting with 03 is accepted | R3-a | tests/01-families.test.ts |
| R3-b phone with 10 or 12 digits is refused | R3-b | tests/01-families.test.ts |
| R3-c 11-digit phone not starting with 03 is refused | R3-c | tests/01-families.test.ts |
| R4-a valid area Korangi is accepted | R4-a | tests/01-families.test.ts |
| R4-b unsupported area Clifton is refused | R4-b | tests/01-families.test.ts |
| R5-a 1 member at lower limit is accepted | R5-a | tests/01-families.test.ts |
| R5-b 0 members below lower limit is refused | R5-b | tests/01-families.test.ts |
| R5-c 20 members at upper limit is accepted | R5-c | tests/01-families.test.ts |
| R5-d 21 members above upper limit is refused | R5-d | tests/01-families.test.ts |
| R5-e fractional members 3.5 is refused | R5-e | tests/01-families.test.ts |
| R6-a whole-number income 0 and 10000 are accepted | R6-a | tests/01-families.test.ts |
| R6-b negative or fractional income is refused | R6-b | tests/01-families.test.ts |
| R7-a duplicate CNIC is refused | R7-a | tests/01-families.test.ts |
| R8-a income per person 8000 is eligible | R8-a | tests/01-families.test.ts |
| R8-b income per person 7999 is eligible | R8-b | tests/01-families.test.ts |
| R8-c income per person 8001 is review | R8-c | tests/01-families.test.ts |
| R8-d income per person 12000 is review | R8-d | tests/01-families.test.ts |
| R8-e income per person 11999 is review | R8-e | tests/01-families.test.ts |
| R8-f income per person 12001 is not_eligible | R8-f | tests/01-families.test.ts |
| R8-g fractional income per person 8000.25 rounds to 8000 eligible | R8-g | tests/01-families.test.ts |
| R9-a maskCnic hides middle 7 digits | R9-a | tests/01-families.test.ts |
| R10-a failed registration saves nothing | R10-a | tests/01-families.test.ts |

## 7. Risks
- Rounding edge cases in `income / members` (e.g., `.5` rounding up vs down): cover both `8000.25` and `8000.5` in tests using `Math.round`.
- Displaying raw CNICs accidentally in UI tables or error messages: always pass CNICs through `maskCnic()` in `app/families/page.tsx`.
- Shared mutable state across `createRationDesk()` instances: keep all state inside each `createRationDesk()` closure.
