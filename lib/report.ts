import type { DistributionRecord } from "./distribution";
import {
  AREAS,
  ITEMS,
  maskCnic,
  type Area,
  type Family,
  type Item,
  type MonthlyReport,
} from "./ration-desk";
import { ITEM_UNITS } from "./stock";

function createEmptyAreaCounts(): Record<Area, number> {
  return {
    "Naya Nazimabad": 0,
    Orangi: 0,
    Korangi: 0,
    Lyari: 0,
    Malir: 0,
  };
}

function createEmptyStockUsed(): Record<Item, number> {
  return {
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  };
}

export function buildMonthlyReport(
  month: string,
  families: Family[],
  distributions: DistributionRecord[]
): MonthlyReport {
  const byArea = createEmptyAreaCounts();
  const stockUsed = createEmptyStockUsed();
  const monthly = distributions.filter((entry) => entry.month === month);
  const servedCnics = new Set<string>();

  for (const entry of monthly) {
    servedCnics.add(entry.cnic);
    if (AREAS.includes(entry.area as Area)) {
      byArea[entry.area as Area] += 1;
    }
    for (const item of ITEMS) {
      stockUsed[item] += entry.package[item] ?? 0;
    }
  }

  const notServed = families
    .filter((family) => family.status === "eligible" && !servedCnics.has(family.cnic))
    .map((family) => family.cnic);

  return {
    familiesServed: monthly.length,
    byArea,
    stockUsed,
    notServed,
  };
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function csvRow(cells: Array<string | number>): string {
  return cells.map(escapeCsvCell).join(",");
}

export function formatMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  families: Family[]
): string {
  const familyByCnic = new Map(families.map((family) => [family.cnic, family]));
  const lines: string[] = [
    csvRow(["Month", month]),
    csvRow(["Families Served", report.familiesServed]),
    "",
    csvRow(["Area", "Families Served"]),
    ...AREAS.map((area) => csvRow([area, report.byArea[area]])),
    "",
    csvRow(["Item", "Amount", "Unit"]),
    ...ITEMS.map((item) => csvRow([item, report.stockUsed[item], ITEM_UNITS[item]])),
    "",
    csvRow(["Eligible Families Not Served"]),
    csvRow(["Name", "Masked CNIC"]),
    ...report.notServed.map((cnic) => {
      const name = familyByCnic.get(cnic)?.name ?? "Unknown";
      return csvRow([name, maskCnic(cnic)]);
    }),
  ];

  return lines.join("\r\n");
}
