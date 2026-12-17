import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";

describe("02 Stock (R11–R15)", () => {
  it("R11-a: starts all 5 items at 0", () => {
    const desk = createRationDesk();
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-a: accepts whole-number stock additions above 0 and accumulates them", () => {
    const desk = createRationDesk();
    const first = desk.addStock("sugar", 100);
    const second = desk.addStock("flour", 20);
    const third = desk.addStock("flour", 5);

    expect(first).toEqual({ ok: true });
    expect(second).toEqual({ ok: true });
    expect(third).toEqual({ ok: true });
    expect(desk.getStock()).toEqual({
      flour: 25,
      rice: 0,
      sugar: 100,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-b: refuses quantity 0, -5, and 2.5 with a clear error", () => {
    const desk = createRationDesk();
    const zero = desk.addStock("flour", 0);
    const negative = desk.addStock("flour", -5);
    const decimal = desk.addStock("flour", 2.5);

    expect(zero.ok).toBe(false);
    expect(negative.ok).toBe(false);
    expect(decimal.ok).toBe(false);
    if (!zero.ok) expect(zero.error.length).toBeGreaterThan(0);
    if (!negative.ok) expect(negative.error.length).toBeGreaterThan(0);
    if (!decimal.ok) expect(decimal.error.length).toBeGreaterThan(0);
  });

  it("R12-c: refuses unknown or wrong-case item names", () => {
    const desk = createRationDesk();
    const unknown = desk.addStock("salt", 10);
    const wrongCase = desk.addStock("Flour", 10);

    expect(unknown.ok).toBe(false);
    expect(wrongCase.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error.length).toBeGreaterThan(0);
    if (!wrongCase.ok) expect(wrongCase.error.length).toBeGreaterThan(0);
  });

  it("R14-a: initial 0 stock is not flagged as 20%-low before stock is added", () => {
    const desk = createRationDesk();
    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-b: flags an item as running low when remaining stock is exactly at 20% of capacity", () => {
    const desk = createRationDesk({
      families: [],
      stock: { flour: 0, rice: 0, sugar: 20, oil: 0, daal: 0 },
      capacity: { flour: 0, rice: 0, sugar: 100, oil: 0, daal: 0 },
    });

    expect(desk.getLowStockItems()).toContain("sugar");
  });

  it("R14-c: does not flag an item when remaining stock is above 20% of capacity (21 of 100)", () => {
    const desk = createRationDesk({
      families: [],
      stock: { flour: 0, rice: 0, sugar: 21, oil: 0, daal: 0 },
      capacity: { flour: 0, rice: 0, sugar: 100, oil: 0, daal: 0 },
    });

    expect(desk.getLowStockItems()).not.toContain("sugar");
  });

  it("R15-a: refused stock additions change nothing", () => {
    const desk = createRationDesk();
    expect(desk.addStock("flour", 25)).toEqual({ ok: true });

    expect(desk.addStock("flour", 0).ok).toBe(false);
    expect(desk.addStock("flour", -5).ok).toBe(false);
    expect(desk.addStock("flour", 2.5).ok).toBe(false);
    expect(desk.addStock("salt", 10).ok).toBe(false);

    expect(desk.getStock()).toEqual({
      flour: 25,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });
});
