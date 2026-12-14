import { describe, expect, it } from "vitest";
import { createRationDesk, type Family, type RationDesk } from "@/lib/ration-desk";

function seedStock(desk: RationDesk) {
  desk.addStock("flour", 200);
  desk.addStock("rice", 100);
  desk.addStock("sugar", 50);
  desk.addStock("oil", 50);
  desk.addStock("daal", 50);
}

describe("04 Monthly Report (R22–R26)", () => {
  it("R22-a: counts families served in selected month and ignores other months", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 16000,
    });
    desk.registerFamily({
      name: "Saima Bibi",
      cnic: "42101-2222222-2",
      phone: "03111234567",
      area: "Lyari",
      members: 4,
      income: 16000,
    });

    desk.distribute("42101-1111111-1", "2026-11-20");
    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-10");

    const dec = desk.getMonthlyReport("2026-12");
    expect(dec.familiesServed).toBe(2);
  });

  it("R22-b: returns 0 served and 0 totals for a month with no rations", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 16000,
    });
    desk.distribute("42101-1111111-1", "2026-12-05");

    const oct = desk.getMonthlyReport("2026-10");
    expect(oct).toEqual({
      familiesServed: 0,
      byArea: {
        "Naya Nazimabad": 0,
        Orangi: 0,
        Korangi: 0,
        Lyari: 0,
        Malir: 0,
      },
      stockUsed: {
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      },
      notServed: ["42101-1111111-1"],
    });
  });

  it("R23-a: counts all 5 areas including 0 for areas with no rations", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Family One",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 16000,
    });
    desk.registerFamily({
      name: "Family Two",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Orangi",
      members: 3,
      income: 12000,
    });
    desk.registerFamily({
      name: "Family Three",
      cnic: "42101-3333333-3",
      phone: "03003333333",
      area: "Lyari",
      members: 4,
      income: 16000,
    });

    desk.distribute("42101-1111111-1", "2026-12-01");
    desk.distribute("42101-2222222-2", "2026-12-02");
    desk.distribute("42101-3333333-3", "2026-12-03");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R24-a: totals stock used across Small and Large packages in that month", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Small Family",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 16000,
    });
    desk.registerFamily({
      name: "Large Family",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Malir",
      members: 5,
      income: 20000,
    });

    desk.distribute("42101-1111111-1", "2026-12-10");
    desk.distribute("42101-2222222-2", "2026-12-11");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R25-a: lists eligible not-served CNICs in registration order and excludes review/not_eligible", () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Eligible A",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 16000,
    });
    desk.registerFamily({
      name: "Review Family",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Lyari",
      members: 4,
      income: 40000,
    });
    desk.registerFamily({
      name: "Eligible B",
      cnic: "42101-3333333-3",
      phone: "03003333333",
      area: "Korangi",
      members: 4,
      income: 16000,
    });
    desk.registerFamily({
      name: "Not Eligible Family",
      cnic: "42101-4444444-4",
      phone: "03004444444",
      area: "Malir",
      members: 4,
      income: 60000,
    });
    desk.registerFamily({
      name: "Eligible C",
      cnic: "42101-5555555-5",
      phone: "03005555555",
      area: "Naya Nazimabad",
      members: 4,
      income: 16000,
    });

    desk.distribute("42101-3333333-3", "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).toEqual(["42101-1111111-1", "42101-5555555-5"]);
  });

  it("R26-a: formats CSV with matching report numbers and masked CNICs only", async () => {
    const desk = createRationDesk();
    seedStock(desk);
    desk.registerFamily({
      name: "Tariq Mahmood",
      cnic: "42101-1111111-1",
      phone: "03001111111",
      area: "Orangi",
      members: 4,
      income: 16000,
    });
    desk.registerFamily({
      name: "Saima Bibi",
      cnic: "42101-2222222-2",
      phone: "03002222222",
      area: "Lyari",
      members: 4,
      income: 16000,
    });

    desk.distribute("42101-1111111-1", "2026-12-14");

    const report = desk.getMonthlyReport("2026-12");
    const families = (desk.getData() as { families?: Family[] }).families ?? [];
    const { formatMonthlyReportCsv } = await import("@/lib/report");
    const csv = formatMonthlyReportCsv("2026-12", report, families);

    expect(csv).toContain("2026-12");
    expect(csv).toContain("Families Served,1");
    expect(csv).toContain("Orangi,1");
    expect(csv).toContain("flour,10,kg");
    expect(csv).toContain("Saima Bibi,42101-*******-2");
    expect(csv).not.toContain("42101-2222222-2");
  });
});
