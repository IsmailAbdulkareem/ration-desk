import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic, type FamilyInput } from "@/lib/ration-desk";

function makeFamily(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Tariq Mahmood",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 10000,
    ...overrides,
  };
}

describe("01 Families (R1–R10)", () => {
  it("R1-a: accepts a family with a valid head name", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ name: "Tariq Mahmood" }));
    expect(res.ok).toBe(true);
  });

  it("R1-b: refuses a family with an empty head name", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ name: "" }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
  });

  it("R2-a: accepts a valid CNIC format (5-7-1 digits)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));
    expect(res.ok).toBe(true);
  });

  it("R2-b: refuses invalid CNIC formats", () => {
    const desk = createRationDesk();
    const noDashes = desk.registerFamily(makeFamily({ cnic: "4210112345671" }));
    const shortPart = desk.registerFamily(makeFamily({ cnic: "4210-1234567-1" }));
    expect(noDashes.ok).toBe(false);
    expect(shortPart.ok).toBe(false);
    if (!noDashes.ok) expect(noDashes.error.length).toBeGreaterThan(0);
    if (!shortPart.ok) expect(shortPart.error.length).toBeGreaterThan(0);
  });

  it("R3-a: accepts an 11-digit phone starting with 03", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ phone: "03001234567" }));
    expect(res.ok).toBe(true);
  });

  it("R3-b: refuses phone numbers with 10 or 12 digits", () => {
    const desk = createRationDesk();
    const tenDigits = desk.registerFamily(makeFamily({ phone: "0300123456" }));
    const twelveDigits = desk.registerFamily(makeFamily({ phone: "030012345678" }));
    expect(tenDigits.ok).toBe(false);
    expect(twelveDigits.ok).toBe(false);
    if (!tenDigits.ok) expect(tenDigits.error.length).toBeGreaterThan(0);
    if (!twelveDigits.ok) expect(twelveDigits.error.length).toBeGreaterThan(0);
  });

  it("R3-c: refuses an 11-digit phone not starting with 03", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ phone: "02112345678" }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
  });

  it("R4-a: accepts a supported area (Korangi)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ area: "Korangi" }));
    expect(res.ok).toBe(true);
  });

  it("R4-b: refuses an unsupported area (Clifton)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ area: "Clifton" }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
  });

  it("R5-a: accepts 1 member at the lower limit", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 1, income: 8000 }));
    expect(res.ok).toBe(true);
  });

  it("R5-b: refuses 0 members just below the lower limit", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 0 }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
  });

  it("R5-c: accepts 20 members at the upper limit", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 20, income: 100000 }));
    expect(res.ok).toBe(true);
  });

  it("R5-d: refuses 21 members just above the upper limit", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 21 }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
  });

  it("R5-e: refuses non-whole member counts like 3.5", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 3.5 }));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
  });

  it("R6-a: accepts whole-number monthly incomes 0 and 10000", () => {
    const desk = createRationDesk();
    const zero = desk.registerFamily(
      makeFamily({ cnic: "42101-1234567-1", income: 0 })
    );
    const tenK = desk.registerFamily(
      makeFamily({ cnic: "42101-1234567-2", income: 10000 })
    );
    expect(zero.ok).toBe(true);
    expect(tenK.ok).toBe(true);
  });

  it("R6-b: refuses negative or non-whole monthly income", () => {
    const desk = createRationDesk();
    const negative = desk.registerFamily(makeFamily({ income: -1 }));
    const decimal = desk.registerFamily(makeFamily({ income: 5000.5 }));
    expect(negative.ok).toBe(false);
    expect(decimal.ok).toBe(false);
    if (!negative.ok) expect(negative.error.length).toBeGreaterThan(0);
    if (!decimal.ok) expect(decimal.error.length).toBeGreaterThan(0);
  });

  it("R7-a: refuses registering the same CNIC twice", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));
    const second = desk.registerFamily(
      makeFamily({
        name: "Saima Bibi",
        cnic: "42101-1234567-1",
        phone: "03111234567",
      })
    );
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.length).toBeGreaterThan(0);
  });

  it("R8-a: marks family eligible at Rs 8,000 per person", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 32000 }));
    expect(res).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-b: marks family eligible just below Rs 8,000 per person (7999)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 31996 }));
    expect(res).toEqual({ ok: true, status: "eligible" });
  });

  it("R8-c: marks family review just above Rs 8,000 per person (8001)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 3, income: 24003 }));
    expect(res).toEqual({ ok: true, status: "review" });
  });

  it("R8-d: marks family review at Rs 12,000 per person", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 48000 }));
    expect(res).toEqual({ ok: true, status: "review" });
  });

  it("R8-e: marks family review just below Rs 12,000 per person (11999)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 47996 }));
    expect(res).toEqual({ ok: true, status: "review" });
  });

  it("R8-f: marks family not_eligible just above Rs 12,000 per person (12001)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 3, income: 36003 }));
    expect(res).toEqual({ ok: true, status: "not_eligible" });
  });

  it("R8-g: rounds income per person to nearest rupee before checking limits (32001 / 4 -> 8000 eligible)", () => {
    const desk = createRationDesk();
    const res = desk.registerFamily(makeFamily({ members: 4, income: 32001 }));
    expect(res).toEqual({ ok: true, status: "eligible" });
  });

  it("R9-a: maskCnic hides the middle 7 digits", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: failed registration saves nothing and leaves existing families intact", () => {
    const desk = createRationDesk();
    const first = desk.registerFamily(makeFamily({ cnic: "42101-1234567-1" }));
    expect(first.ok).toBe(true);

    const invalidSecond = desk.registerFamily(
      makeFamily({
        name: "Kamran Ali",
        cnic: "42101-7654321-2",
        phone: "0300123",
      })
    );
    expect(invalidSecond.ok).toBe(false);
    if (!invalidSecond.ok) expect(invalidSecond.error.length).toBeGreaterThan(0);

    expect(desk.getFamily("42101-7654321-2")).toBeUndefined();
    expect(desk.getFamily("42101-1234567-1")).toBeDefined();
  });
});
