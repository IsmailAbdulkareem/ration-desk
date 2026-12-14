"use client";

import { useEffect, useRef, useState } from "react";
import {
  ITEMS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";
import type { DistributionRecord } from "@/lib/distribution";
import { ITEM_UNITS } from "@/lib/stock";

const STORAGE_KEY = "ration-desk-data";

type DistributedRow = DistributionRecord & {
  familyName: string;
};

function readDistributedRows(desk: RationDesk): DistributedRow[] {
  const data = desk.getData() as { distributions?: DistributionRecord[] } | undefined;
  const list = Array.isArray(data?.distributions) ? data.distributions : [];
  return [...list].reverse().map((entry) => ({
    ...entry,
    familyName: desk.getFamily(entry.cnic)?.name ?? "Unknown",
  }));
}

function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type IssuedSlip = {
  slip: string;
  name: string;
  maskedCnic: string;
  area: string;
  date: string;
  packageSize: "Small" | "Large";
  items: Record<Item, number>;
};

export default function DistributePage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState(getTodayDate);
  const [lowStockItems, setLowStockItems] = useState<Item[]>([]);
  const [distributedList, setDistributedList] = useState<DistributedRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [issuedSlip, setIssuedSlip] = useState<IssuedSlip | null>(null);

  function syncDistributionState(desk: RationDesk) {
    setLowStockItems(desk.getLowStockItems());
    setDistributedList(readDistributedRows(desk));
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
    syncDistributionState(desk);
  }, []);

  function handleGiveRation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIssuedSlip(null);

    const desk = deskRef.current ?? createRationDesk();
    deskRef.current = desk;

    const trimmedCnic = cnic.trim();
    const result = desk.distribute(trimmedCnic, date);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const family = desk.getFamily(trimmedCnic);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    } catch {
      // Ignore storage quota errors in restricted environments.
    }

    syncDistributionState(desk);
    setIssuedSlip({
      slip: result.slip,
      name: family?.name ?? "",
      maskedCnic: maskCnic(trimmedCnic),
      area: family?.area ?? "",
      date,
      packageSize: family && family.members >= 5 ? "Large" : "Small",
      items: result.package,
    });
    setCnic("");
  }

  return (
    <main>
      <h1>Distribution Day</h1>
      <p className="subtitle">
        Enter a registered family&apos;s CNIC and date to issue a numbered ration slip.
      </p>

      {lowStockItems.length > 0 && (
        <div role="alert" className="banner banner-warning">
          Warning — running low (20% or less of capacity): {lowStockItems.join(", ")}
        </div>
      )}

      <section className="card" aria-labelledby="give-ration-heading">
        <h2 id="give-ration-heading">Give Ration</h2>

        {error && (
          <div role="alert" className="banner banner-error">
            {error}
          </div>
        )}

        <form onSubmit={handleGiveRation} noValidate>
          <div className="form-grid">
            <label className="field">
              <span>CNIC</span>
              <input
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="42101-1234567-1"
              />
            </label>

            <label className="field">
              <span>Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn">
              Give ration
            </button>
          </div>
        </form>
      </section>

      {issuedSlip && (
        <section className="card" aria-labelledby="slip-heading">
          <h2 id="slip-heading">Ration Slip — {issuedSlip.slip}</h2>
          <div className="banner banner-success">
            Ration issued successfully.
          </div>

          <div className="table-wrap" style={{ marginBottom: "16px" }}>
            <table>
              <tbody>
                <tr>
                  <th>Slip Number</th>
                  <td>{issuedSlip.slip}</td>
                  <th>Date</th>
                  <td>{issuedSlip.date}</td>
                </tr>
                <tr>
                  <th>Family Name</th>
                  <td>{issuedSlip.name}</td>
                  <th>CNIC</th>
                  <td>{issuedSlip.maskedCnic}</td>
                </tr>
                <tr>
                  <th>Area</th>
                  <td>{issuedSlip.area}</td>
                  <th>Package Size</th>
                  <td>{issuedSlip.packageSize}</td>
                </tr>
              </tbody>
            </table>
          </div>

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
                    <td>{issuedSlip.items[item]}</td>
                    <td>{ITEM_UNITS[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="card" aria-labelledby="distributed-list-heading">
        <h2 id="distributed-list-heading">
          Distributed Rations ({distributedList.length})
        </h2>
        {distributedList.length === 0 ? (
          <p className="empty-note">No rations distributed yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Slip</th>
                  <th>Family Name</th>
                  <th>CNIC</th>
                  <th>Area</th>
                  <th>Date</th>
                  <th>Package</th>
                </tr>
              </thead>
              <tbody>
                {distributedList.map((entry) => (
                  <tr key={entry.slip}>
                    <td>{entry.slip}</td>
                    <td>{entry.familyName}</td>
                    <td>{maskCnic(entry.cnic)}</td>
                    <td>{entry.area}</td>
                    <td>{entry.date}</td>
                    <td>{entry.packageSize}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
