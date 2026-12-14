# Spec: Families

- Feature: 01 Families
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the Karachi welfare desk currently record families in a paper register and WhatsApp, which allows duplicate registrations and inconsistent eligibility checks. This feature lets volunteers register each family once with validated details, automatically determine their eligibility, and keep full CNIC numbers hidden on screen.

## 2. User stories
- As a volunteer, I want to register a family with their head name, CNIC, phone, area, member count, and monthly income, so that their eligibility is calculated consistently.
- As a volunteer, I want invalid or duplicate registrations to be blocked with a clear message, so that the register stays accurate.
- As a supervisor, I want borderline families marked for review, so that I can check them before any ration is given.

## 3. Rules
- R1: Every family must have the name of the head of the family.
- R2: CNIC must match the format 5 digits, dash, 7 digits, dash, 1 digit (for example, `42101-1234567-1`).
- R3: Phone number must be exactly 11 digits and start with `03` (for example, `03001234567`).
- R4: Area must be one of the 5 supported areas: Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family must be a whole number of rupees (0 or more).
- R7: The same CNIC cannot be registered more than once.
- R8: Eligibility is decided by income per person (monthly income divided by family members, rounded to the nearest whole rupee):
  - up to Rs 8,000 per person: **eligible**
  - more than Rs 8,000 and up to Rs 12,000 per person: **review** (supervisor must check; no ration yet)
  - more than Rs 12,000 per person: **not eligible**
- R9: Never show the full CNIC on screen; display it masked like `42101-*******-1`.
- R10: If any input is invalid or duplicated, save nothing and return a clear error message.

## 4. Acceptance criteria
- R1-a: Given a family with head name `"Tariq Mahmood"`, CNIC `"42101-1234567-1"`, phone `"03001234567"`, area `"Orangi"`, 4 members, and income Rs 10,000, when the volunteer registers the family, then it is accepted.
- R1-b: Given a family with an empty head name `""`, when the volunteer registers the family, then it is refused with a clear message.
- R2-a: Given CNIC `"42101-1234567-1"` (5 digits, dash, 7 digits, dash, 1 digit), when the volunteer registers the family, then it is accepted.
- R2-b: Given CNIC `"4210112345671"` (missing dashes) or `"4210-1234567-1"` (4 digits instead of 5), when the volunteer registers the family, then it is refused with a clear message.
- R3-a: Given phone `"03001234567"` (11 digits starting with `03`), when the volunteer registers the family, then it is accepted.
- R3-b: Given phone `"0300123456"` (10 digits, just below 11) or `"030012345678"` (12 digits, just above 11), when the volunteer registers the family, then it is refused with a clear message.
- R3-c: Given phone `"02112345678"` (11 digits not starting with `03`), when the volunteer registers the family, then it is refused with a clear message.
- R4-a: Given area `"Korangi"`, when the volunteer registers the family, then it is accepted.
- R4-b: Given area `"Clifton"` (not in the 5 allowed areas), when the volunteer registers the family, then it is refused with a clear message.
- R5-a: Given 1 member (at lower limit), when the volunteer registers a family with income Rs 8,000, then it is accepted.
- R5-b: Given 0 members (just below lower limit), when the volunteer registers a family, then it is refused with a clear message.
- R5-c: Given 20 members (at upper limit), when the volunteer registers a family with income Rs 100,000, then it is accepted.
- R5-d: Given 21 members (just above upper limit), when the volunteer registers a family, then it is refused with a clear message.
- R5-e: Given 3.5 members (not a whole number), when the volunteer registers a family, then it is refused with a clear message.
- R6-a: Given monthly income Rs 0 (at lower limit) and Rs 10,000, when the volunteer registers the family, then both are accepted.
- R6-b: Given monthly income Rs -1 (just below 0) or Rs 5,000.5 (not a whole number), when the volunteer registers a family, then it is refused with a clear message.
- R7-a: Given a family with CNIC `"42101-1234567-1"` is already registered, when another family is registered with CNIC `"42101-1234567-1"`, then it is refused with a clear message say this number cant use .
- R8-a: Given 4 members and income Rs 32,000 (Rs 8,000 per person, at the eligible limit), when registered, then status is **eligible**.
- R8-b: Given 4 members and income Rs 31,996 (Rs 7,999 per person, just below Rs 8,000), when registered, then status is **eligible**.
- R8-c: Given 3 members and income Rs 24,003 (Rs 8,001 per person, just above Rs 8,000), when registered, then status is **review**.
- R8-d: Given 4 members and income Rs 48,000 (Rs 12,000 per person, at the review limit), when registered, then status is **review**.
- R8-e: Given 4 members and income Rs 47,996 (Rs 11,999 per person, just below Rs 12,000), when registered, then status is **review**.
- R8-f: Given 3 members and income Rs 36,003 (Rs 12,001 per person, just above Rs 12,000), when registered, then status is **not eligible**.
- R8-g: Given 4 members and income Rs 32,001 (32,001 / 4 = 8,000.25, rounded to Rs 8,000), when registered, then status is **eligible**.
- R9-a: Given CNIC `"42101-1234567-1"`, when displayed on screen, then it appears as `"42101-*******-1"`.
- R10-a: Given 1 family is already registered and a volunteer submits a second family with an invalid phone `"0300123"`, when registration fails, then an error message is returned and still only the 1 valid family is saved.

## 5. Edge cases
- Head name with only spaces (for example `"   "`): refused as empty.
- Phone number containing spaces or dashes (for example `"0300-1234567"`): refused because it is not 11 digits.
- Area name with wrong casing or extra spaces (for example `"orangi"` or `" Orangi "`): refused unless it matches one of the 5 exact area names.
- Fractional income per person ending in `.5` (for example `32,002 / 4 = 8,000.5`): rounded to the nearest whole rupee (`8,001` -> **review**).

## 6. Not included
- Editing or deleting registered families.
- Sending SMS or WhatsApp messages.
- Printing registration forms or slips.
- Stock management, ration distribution, and monthly reporting (covered in Features 2–4).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What is an example of valid monthly income, and is 0 allowed? | Whole numbers of rupees (e.g., Rs 10,000; 0 or more). |
| When income divided by members is not a whole number, should we round it first? | Yes, round it first to the nearest whole rupee before checking the Rs 8,000 and Rs 12,000 limits. |

## 8. Change log
- v1 (2026-12-14): first version
