"use client";

import { useEffect, useRef, useState } from "react";
import {
  ITEMS,
  createRationDesk,
  type DeskData,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";
import { createEmptyStock, ITEM_UNITS, PACKAGES } from "@/lib/stock";

const STORAGE_KEY = "ration-desk-data";

function parseWholeOrDecimal(value: string): number {
  if (value.trim() === "") return NaN;
  return Number(value);
}

export default function StockPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number>>(createEmptyStock);
  const [lowStockItems, setLowStockItems] = useState<Item[]>([]);
  const [stockItem, setStockItem] = useState<Item>(ITEMS[0]);
  const [stockQuantity, setStockQuantity] = useState("");
  const [stockError, setStockError] = useState<string | null>(null);
  const [stockSuccess, setStockSuccess] = useState<string | null>(null);

  function syncStockState(desk: RationDesk) {
    setStock(desk.getStock());
    setLowStockItems(desk.getLowStockItems());
  }

  useEffect(() => {
    let saved: DeskData | undefined;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        saved = JSON.parse(raw) as DeskData;
      }
    } catch {
      saved = undefined;
    }

    const desk = createRationDesk(saved);
    deskRef.current = desk;
    syncStockState(desk);
  }, []);

  function handleAddStock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStockError(null);
    setStockSuccess(null);

    const desk = deskRef.current ?? createRationDesk();
    deskRef.current = desk;

    const quantity = parseWholeOrDecimal(stockQuantity);
    const result = desk.addStock(stockItem, quantity);

    if (!result.ok) {
      setStockError(result.error);
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    } catch {
      // Ignore storage quota errors in restricted environments.
    }

    syncStockState(desk);
    setStockSuccess(`Added ${quantity} ${ITEM_UNITS[stockItem]} of ${stockItem}.`);
    setStockQuantity("");
  }

  const emptyStockItems = ITEMS.filter((item) => stock[item] === 0);

  return (
    <main>
      <h1>Stock Management</h1>
      <p className="subtitle">
        Add incoming ration stock, monitor low levels (20% or less), and check package sizes.
      </p>

      {emptyStockItems.length > 0 && (
        <div role="status" className="banner banner-info">
          Empty stock (0): {emptyStockItems.join(", ")}
        </div>
      )}

      {lowStockItems.length > 0 && (
        <div role="alert" className="banner banner-warning">
          Warning — running low (20% or less of capacity): {lowStockItems.join(", ")}
        </div>
      )}

      <section className="card" aria-labelledby="add-stock-heading">
        <h2 id="add-stock-heading">Add Stock</h2>

        {stockError && (
          <div role="alert" className="banner banner-error">
            {stockError}
          </div>
        )}

        {stockSuccess && (
          <div role="status" className="banner banner-success">
            {stockSuccess}
          </div>
        )}

        <form onSubmit={handleAddStock} noValidate>
          <div className="form-grid">
            <label className="field">
              <span>Item</span>
              <select
                value={stockItem}
                onChange={(e) => setStockItem(e.target.value as Item)}
              >
                {ITEMS.map((item) => (
                  <option key={item} value={item}>
                    {item} ({ITEM_UNITS[item]})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Quantity ({ITEM_UNITS[stockItem]})</span>
              <input
                type="number"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                placeholder="25"
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn">
              Add stock
            </button>
          </div>
        </form>
      </section>

      <section className="card" aria-labelledby="current-stock-heading">
        <h2 id="current-stock-heading">Current Stock</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td style={{ textTransform: "capitalize" }}>{item}</td>
                  <td>{stock[item]}</td>
                  <td>{ITEM_UNITS[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-labelledby="packages-heading">
        <h2 id="packages-heading">Ration Packages</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Package</th>
                {ITEMS.map((item) => (
                  <th key={item}>
                    {item} ({ITEM_UNITS[item]})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{PACKAGES.small.label}</td>
                {ITEMS.map((item) => (
                  <td key={item}>{PACKAGES.small.items[item]}</td>
                ))}
              </tr>
              <tr>
                <td>{PACKAGES.large.label}</td>
                {ITEMS.map((item) => (
                  <td key={item}>{PACKAGES.large.items[item]}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
