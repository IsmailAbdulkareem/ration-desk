import { describe, expect, it } from "vitest";
import { createRationDesk, type RationDesk } from "@/lib/ration-desk";

function seedStock(desk: RationDesk, multiplier = 5) {
  desk.addStock("flour", 10 * multiplier);
  desk.addStock("rice", 5 * multiplier);
  desk.addStock("sugar", 2 * multiplier);
  desk.addStock("oil", 2 * multiplier);
  desk.addStock("daal", 2 * multiplier);
}

function registerSampleFamily(
  desk: RationDesk,
  overrides: Partial<{
    name: string;
    cnic: string;
    phone: string;
    area: string;
    members: number;
    income: number;
  }> = {}
) {
  return desk.registerFamily({
    name: "Tariq Mahmood",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 16000,
    ...overrides,
  });
}

describe("03 Distribution (R16–R21)", () => {
  it("R16-a: gives ration and slip to an eligible family when stock is sufficient", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk);
    seedStock(desk, 2);

    const res = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(res).toEqual({
      ok: true,
      slip: "SLIP-001",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
  });

  it("R16-b: refuses review and not_eligible families without changing stock or slip numbers", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk, { cnic: "42101-1111111-1", members: 4, income: 40000 }); // review
    registerSampleFamily(desk, { cnic: "42101-2222222-2", members: 4, income: 60000 }); // not_eligible
    registerSampleFamily(desk, { cnic: "42101-3333333-3", members: 4, income: 16000 }); // eligible
    seedStock(desk, 2);
    const before = desk.getStock();

    const reviewRes = desk.distribute("42101-1111111-1", "2026-12-14");
    const notEligibleRes = desk.distribute("42101-2222222-2", "2026-12-14");

    expect(reviewRes.ok).toBe(false);
    expect(notEligibleRes.ok).toBe(false);
    if (!reviewRes.ok) expect(reviewRes.error.length).toBeGreaterThan(0);
    if (!notEligibleRes.ok) expect(notEligibleRes.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);

    const next = desk.distribute("42101-3333333-3", "2026-12-14");
    expect(next.ok).toBe(true);
    if (next.ok) expect(next.slip).toBe("SLIP-001");
  });

  it("R17-a: refuses an unregistered CNIC without changing stock or slip numbers", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk);
    seedStock(desk, 2);
    const before = desk.getStock();

    const res = desk.distribute("42101-9999999-9", "2026-12-14");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);

    const valid = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(valid.ok).toBe(true);
    if (valid.ok) expect(valid.slip).toBe("SLIP-001");
  });

  it("R18-a: refuses a second ration in the same calendar month", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk);
    seedStock(desk, 3);

    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(first.ok).toBe(true);
    const stockAfterFirst = desk.getStock();

    const second = desk.distribute("42101-1234567-1", "2026-12-31");
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(stockAfterFirst);
  });

  it("R18-b: allows ration on 2027-01-01 after receiving on 2026-12-31", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk);
    seedStock(desk, 3);

    const dec = desk.distribute("42101-1234567-1", "2026-12-31");
    const jan = desk.distribute("42101-1234567-1", "2027-01-01");

    expect(dec.ok).toBe(true);
    expect(jan.ok).toBe(true);
    if (dec.ok && jan.ok) {
      expect(dec.slip).toBe("SLIP-001");
      expect(jan.slip).toBe("SLIP-002");
    }
  });

  it("R19-a: gives Small package to a family of 4 members", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk, { members: 4, income: 16000 });
    seedStock(desk, 3);

    const res = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.package).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    }
  });

  it("R19-b: gives Large package to a family of 5 members", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk, { members: 5, income: 20000 });
    seedStock(desk, 3);

    const res = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.package).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    }
  });

  it("R19-c: succeeds when stock is exactly enough for the package", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk, { members: 4, income: 16000 });
    seedStock(desk, 1); // exactly 10, 5, 2, 2, 2

    const res = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(res.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-d: refuses and changes nothing if any single item is short", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk, { members: 4, income: 16000 });
    desk.addStock("flour", 20);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 5);
    desk.addStock("oil", 1); // needs 2
    desk.addStock("daal", 5);

    const before = desk.getStock();
    const res = desk.distribute("42101-1234567-1", "2026-12-14");

    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual(before);
  });

  it("R20-a: reduces stock by the distributed package amounts", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk, { members: 4, income: 16000 });
    desk.addStock("flour", 25);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 5);
    desk.addStock("oil", 5);
    desk.addStock("daal", 5);

    const res = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(res.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 15, rice: 5, sugar: 3, oil: 3, daal: 3 });
  });

  it("R21-a: issues sequential slip numbers and refused tries do not consume a slip number", () => {
    const desk = createRationDesk();
    registerSampleFamily(desk, { cnic: "42101-1234567-1", members: 4, income: 16000 });
    registerSampleFamily(desk, { cnic: "42101-7654321-2", members: 4, income: 16000 });
    seedStock(desk, 4);

    const first = desk.distribute("42101-1234567-1", "2026-12-14");
    const refused = desk.distribute("42101-1234567-1", "2026-12-15"); // same month
    const second = desk.distribute("42101-7654321-2", "2026-12-15");

    expect(first.ok).toBe(true);
    expect(refused.ok).toBe(false);
    expect(second.ok).toBe(true);
    if (first.ok && second.ok) {
      expect(first.slip).toBe("SLIP-001");
      expect(second.slip).toBe("SLIP-002");
    }
  });
});
