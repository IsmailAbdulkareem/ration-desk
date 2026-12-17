import { ITEMS, type Item } from "./ration-desk";
import { PACKAGES } from "./stock";

export type DistributionRecord = {
  slip: string;
  cnic: string;
  date: string;
  month: string;
  area: string;
  packageSize: "Small" | "Large";
  package: Record<Item, number>;
};

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDistributionDate(date: string): boolean {
  if (typeof date !== "string") return false;
  const match = DATE_PATTERN.exec(date);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));

  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() + 1 === month &&
    utc.getUTCDate() === day
  );
}

export function getMonthKey(date: string): string {
  return date.slice(0, 7);
}

export function getPackageForMembers(members: number): {
  size: "Small" | "Large";
  items: Record<Item, number>;
} {
  if (members <= 4) {
    return { size: "Small", items: { ...PACKAGES.small.items } };
  }
  return { size: "Large", items: { ...PACKAGES.large.items } };
}

export function findShortItems(
  stock: Record<Item, number>,
  needed: Record<Item, number>
): Item[] {
  return ITEMS.filter((item) => stock[item] < needed[item]);
}

export function formatSlipNumber(sequence: number): string {
  return `SLIP-${String(sequence).padStart(3, "0")}`;
}

export function restoreDistributions(raw: unknown): DistributionRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (entry): entry is DistributionRecord =>
        Boolean(
          entry &&
            typeof entry === "object" &&
            typeof (entry as DistributionRecord).slip === "string" &&
            typeof (entry as DistributionRecord).cnic === "string" &&
            typeof (entry as DistributionRecord).date === "string" &&
            typeof (entry as DistributionRecord).month === "string"
        )
    )
    .map((entry) => ({
      ...entry,
      package: { ...entry.package },
    }));
}
