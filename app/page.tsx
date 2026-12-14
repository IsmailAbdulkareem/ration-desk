"use client";

import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";
import type { DistributionRecord } from "@/lib/distribution";

const STORAGE_KEY = "ration-desk-data";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not Eligible",
};

function readDeskView(desk: RationDesk): {
  families: Family[];
  distributions: DistributionRecord[];
} {
  const data = desk.getData() as
    | { families?: Family[]; distributions?: DistributionRecord[] }
    | undefined;
  return {
    families: Array.isArray(data?.families) ? data.families : [],
    distributions: Array.isArray(data?.distributions) ? data.distributions : [],
  };
}

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function getRationProgress(
  family: Family,
  distributions: DistributionRecord[],
  currentMonth: string
): { label: string; className: string } {
  const deliveredThisMonth = distributions.some(
    (entry) => entry.cnic === family.cnic && entry.month === currentMonth
  );
  if (deliveredThisMonth) {
    return { label: "Delivered", className: "badge-eligible" };
  }
  if (family.status === "review") {
    return { label: "In Process", className: "badge-review" };
  }
  if (family.status === "eligible") {
    return { label: "Pending", className: "badge-pending" };
  }
  return { label: "Not Eligible", className: "badge-not_eligible" };
}

function parseWholeOrDecimal(value: string): number {
  if (value.trim() === "") return NaN;
  return Number(value);
}

export default function Home() {
  const deskRef = useRef<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [distributions, setDistributions] = useState<DistributionRecord[]>([]);
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("");
  const [income, setIncome] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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
    const view = readDeskView(desk);
    setFamilies(view.families);
    setDistributions(view.distributions);
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const desk = deskRef.current ?? createRationDesk();
    deskRef.current = desk;

    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: parseWholeOrDecimal(members),
      income: parseWholeOrDecimal(income),
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    } catch {
      // Ignore storage quota errors in restricted environments.
    }

    const view = readDeskView(desk);
    setFamilies(view.families);
    setDistributions(view.distributions);
    setSuccess(`Registered ${name.trim()} (${maskCnic(cnic)}) — ${STATUS_LABELS[result.status]}.`);
    setName("");
    setCnic("");
    setPhone("");
    setArea(AREAS[0]);
    setMembers("");
    setIncome("");
  }

  const currentMonth = getCurrentMonth();

  return (
    <main>
      <h1>Family Registration</h1>
      <p className="subtitle">
        Register each family once, calculate eligibility automatically, and track monthly ration
        delivery.
      </p>

      <section className="card" aria-labelledby="register-heading">
        <h2 id="register-heading">Register a Family</h2>

        {error && (
          <div role="alert" className="banner banner-error">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="banner banner-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <label className="field">
              <span>Head Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tariq Mahmood"
              />
            </label>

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
              <span>Phone</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567"
              />
            </label>

            <label className="field">
              <span>Area</span>
              <select value={area} onChange={(e) => setArea(e.target.value)}>
                {AREAS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Family Members (1–20)</span>
              <input
                type="number"
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                placeholder="4"
              />
            </label>

            <label className="field">
              <span>Monthly Income (Rs)</span>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="10000"
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn">
              Register Family
            </button>
          </div>
        </form>
      </section>

      <section className="card" aria-labelledby="families-heading">
        <h2 id="families-heading">Registered Families ({families.length})</h2>
        {families.length === 0 ? (
          <p className="empty-note">No families registered yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Head Name</th>
                  <th>CNIC</th>
                  <th>Phone</th>
                  <th>Area</th>
                  <th>Members</th>
                  <th>Income (Rs)</th>
                  <th>Eligibility</th>
                  <th>Ration</th>
                </tr>
              </thead>
              <tbody>
                {families.map((family) => {
                  const ration = getRationProgress(family, distributions, currentMonth);
                  return (
                    <tr key={family.cnic}>
                      <td>{family.name}</td>
                      <td>{maskCnic(family.cnic)}</td>
                      <td>{family.phone}</td>
                      <td>{family.area}</td>
                      <td>{family.members}</td>
                      <td>{family.income.toLocaleString()}</td>
                      <td>
                        <span className={`badge badge-${family.status}`}>
                          {STATUS_LABELS[family.status]}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${ration.className}`}>{ration.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
