"use client";

import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type MonthlyReport,
  type RationDesk,
} from "@/lib/ration-desk";
import { formatMonthlyReportCsv } from "@/lib/report";
import { ITEM_UNITS } from "@/lib/stock";

const STORAGE_KEY = "ration-desk-data";

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function createEmptyReport(): MonthlyReport {
  return {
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
    notServed: [],
  };
}

export default function ReportPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [month, setMonth] = useState(getCurrentMonth);
  const [report, setReport] = useState<MonthlyReport>(createEmptyReport);
  const [families, setFamilies] = useState<Family[]>([]);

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
    const data = desk.getData() as { families?: Family[] } | undefined;
    setFamilies(Array.isArray(data?.families) ? data.families : []);
    setReport(desk.getMonthlyReport(month));
  }, []);

  function handleMonthChange(nextMonth: string) {
    setMonth(nextMonth);
    const desk = deskRef.current ?? createRationDesk();
    deskRef.current = desk;
    setReport(desk.getMonthlyReport(nextMonth));
  }

  function handleDownloadCsv() {
    const csv = formatMonthlyReportCsv(month, report, families);
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const familyByCnic = new Map(families.map((family) => [family.cnic, family]));

  return (
    <main>
      <h1>Monthly Report</h1>
      <p className="subtitle">
        Review monthly distribution totals by area, stock used, and eligible families not yet
        served.
      </p>

      <section className="card" aria-labelledby="report-controls-heading">
        <h2 id="report-controls-heading">Select Month</h2>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          <label className="field" style={{ minWidth: "220px" }}>
            <span>Month</span>
            <input
              type="month"
              value={month}
              onChange={(e) => handleMonthChange(e.target.value)}
            />
          </label>

          <button type="button" className="btn" onClick={handleDownloadCsv}>
            Download CSV
          </button>
        </div>
      </section>

      <section className="card" aria-labelledby="summary-heading">
        <h2 id="summary-heading">Summary — {month}</h2>
        <p style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0, color: "#0f766e" }}>
          Families Served: {report.familiesServed}
        </p>
      </section>

      <section className="card" aria-labelledby="area-heading">
        <h2 id="area-heading">Families Served by Area</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Families Served</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area}>
                  <td>{area}</td>
                  <td>{report.byArea[area]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-labelledby="stock-used-heading">
        <h2 id="stock-used-heading">Stock Used</h2>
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
                  <td>{report.stockUsed[item]}</td>
                  <td>{ITEM_UNITS[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-labelledby="not-served-heading">
        <h2 id="not-served-heading">
          Eligible Families Not Served ({report.notServed.length})
        </h2>
        {report.notServed.length === 0 ? (
          <p className="empty-note">All eligible families were served in {month}.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Head Name</th>
                  <th>CNIC</th>
                </tr>
              </thead>
              <tbody>
                {report.notServed.map((cnic) => (
                  <tr key={cnic}>
                    <td>{familyByCnic.get(cnic)?.name ?? "Unknown"}</td>
                    <td>{maskCnic(cnic)}</td>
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
