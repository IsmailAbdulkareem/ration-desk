import { ITEMS, type Item } from "./ration-desk";

export const ITEM_UNITS: Record<Item, "kg" | "litres"> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

export const PACKAGES = {
  small: {
    label: "Small (1 to 4 members)",
    items: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } as Record<Item, number>,
  },
  large: {
    label: "Large (5 or more members)",
    items: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 } as Record<Item, number>,
  },
} as const;

export function createEmptyStock(): Record<Item, number> {
  return {
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  };
}

export function restoreStockRecord(raw: unknown): Record<Item, number> {
  const result = createEmptyStock();
  if (!raw || typeof raw !== "object") {
    return result;
  }

  const record = raw as Record<string, unknown>;
  for (const item of ITEMS) {
    const value = record[item];
    if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
      result[item] = value;
    }
  }
  return result;
}

export function validateStockAddition(item: string, quantity: number): string | null {
  if (!ITEMS.includes(item as Item)) {
    return `Item must be one of: ${ITEMS.join(", ")}.`;
  }
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
    return "Quantity must be a whole number above 0.";
  }
  return null;
}

export function isItemLowStock(amount: number, capacity: number): boolean {
  return capacity > 0 && amount * 5 <= capacity;
}

export function getLowStockItemsList(
  stock: Record<Item, number>,
  capacity: Record<Item, number>
): Item[] {
  return ITEMS.filter((item) => isItemLowStock(stock[item], capacity[item]));
}
