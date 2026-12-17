/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

import {
  findShortItems,
  formatSlipNumber,
  getMonthKey,
  getPackageForMembers,
  isValidDistributionDate,
  restoreDistributions,
  type DistributionRecord,
} from "./distribution";
import { buildMonthlyReport } from "./report";
import {
  getLowStockItemsList,
  restoreStockRecord,
  validateStockAddition,
} from "./stock";

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const match = /^(\d{5})-(\d{7})-(\d)$/.exec(cnic);
  if (match) {
    return `${match[1]}-${"*".repeat(7)}-${match[3]}`;
  }

  return "*****-*******-*";
  const match = /^(\d{5})-\d{7}-(\d)$/.exec(cnic.trim());
  if (match) {
    return `${match[1]}-*******-${match[2]}`;
  }
  const digitsOnly = cnic.replace(/\D/g, "");
  if (digitsOnly.length === 13) {
    return `${digitsOnly.slice(0, 5)}-*******-${digitsOnly.slice(12)}`;
  }
  return "*****-*******-*";
}

type SavedDeskData = {
  families?: Family[];
  stock?: unknown;
  capacity?: unknown;
  distributions?: unknown;
  nextSlipNumber?: unknown;
};

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const PHONE_PATTERN = /^03\d{9}$/;

function validateFamilyInput(input: FamilyInput): string | null {
  if (typeof input.name !== "string" || input.name.trim().length === 0) {
    return "Head name is required.";
  }
  if (typeof input.cnic !== "string" || !CNIC_PATTERN.test(input.cnic)) {
    return "CNIC must match 5 digits, dash, 7 digits, dash, 1 digit (e.g. 42101-1234567-1).";
  }
  if (typeof input.phone !== "string" || !PHONE_PATTERN.test(input.phone)) {
    return "Phone number must be exactly 11 digits starting with 03.";
  }
  if (!AREAS.includes(input.area as Area)) {
    return `Area must be one of: ${AREAS.join(", ")}.`;
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return "Family members must be a whole number from 1 to 20.";
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    return "Monthly income must be a whole number of rupees (0 or more).";
  }
  return null;
}

function calculateEligibility(members: number, income: number): Status {
  const perPerson = Math.round(income / members);
  if (perPerson <= 8000) return "eligible";
  if (perPerson <= 12000) return "review";
  return "not_eligible";
}

function restoreFamilies(saved?: DeskData): Family[] {
  if (!saved || typeof saved !== "object") return [];
  const raw = (saved as SavedDeskData).families;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((f): f is Family => Boolean(f && typeof f === "object" && typeof f.cnic === "string"))
    .map((f) => ({ ...f }));
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = restoreFamilies(saved);
  const savedObj = saved && typeof saved === "object" ? (saved as SavedDeskData) : undefined;
  const stock: Record<Item, number> = restoreStockRecord(savedObj?.stock);
  const capacity: Record<Item, number> = restoreStockRecord(savedObj?.capacity);
  const distributions: DistributionRecord[] = restoreDistributions(savedObj?.distributions);
  let nextSlipNumber =
    typeof savedObj?.nextSlipNumber === "number" &&
    Number.isInteger(savedObj.nextSlipNumber) &&
    savedObj.nextSlipNumber >= 1
      ? savedObj.nextSlipNumber
      : distributions.length + 1;

  for (const item of ITEMS) {
    if (stock[item] > capacity[item]) {
      capacity[item] = stock[item];
    }
  }

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const error = validateFamilyInput(input);
      if (error) {
        return { ok: false, error };
      }

      if (families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: "This CNIC number cannot be used: already registered." };
      }

      const status = calculateEligibility(input.members, input.income);
      families.push({
        name: input.name.trim(),
        cnic: input.cnic,
        phone: input.phone,
        area: input.area,
        members: input.members,
        income: input.income,
        status,
      });

      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const found = families.find((family) => family.cnic === cnic);
      return found ? { ...found } : undefined;
    },

    addStock(item: string, quantity: number): Result {
      const error = validateStockAddition(item, quantity);
      if (error) {
        return { ok: false, error };
      }

      const validItem = item as Item;
      stock[validItem] += quantity;
      capacity[validItem] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...stock };
    },

    getLowStockItems(): Item[] {
      return getLowStockItemsList(stock, capacity);
    },

    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      if (!isValidDistributionDate(date)) {
        return { ok: false, error: "Date must be a valid YYYY-MM-DD date." };
      }

      const family = families.find((entry) => entry.cnic === cnic);
      if (!family) {
        return { ok: false, error: "Family with this CNIC is not registered." };
      }

      if (family.status === "review") {
        return {
          ok: false,
          error: "Family is under supervisor review and cannot receive ration yet.",
        };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: "Family is not eligible for ration." };
      }

      const month = getMonthKey(date);
      if (distributions.some((entry) => entry.cnic === cnic && entry.month === month)) {
        return { ok: false, error: "Family has already received ration this month." };
      }

      const pkg = getPackageForMembers(family.members);
      const shortItems = findShortItems(stock, pkg.items);
      if (shortItems.length > 0) {
        return {
          ok: false,
          error: `Not enough stock for: ${shortItems.join(", ")}.`,
        };
      }

      for (const item of ITEMS) {
        stock[item] -= pkg.items[item];
      }

      const slip = formatSlipNumber(nextSlipNumber);
      nextSlipNumber += 1;

      distributions.push({
        slip,
        cnic: family.cnic,
        date,
        month,
        area: family.area,
        packageSize: pkg.size,
        package: { ...pkg.items },
      });

      return { ok: true, slip, package: { ...pkg.items } };
    },

    getMonthlyReport(month: string): MonthlyReport {
      return buildMonthlyReport(month, families, distributions);
    },

    getData(): DeskData {
      return {
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
        capacity: { ...capacity },
        distributions: distributions.map((entry) => ({
          ...entry,
          package: { ...entry.package },
        })),
        nextSlipNumber,
      };
    },
  };
}
