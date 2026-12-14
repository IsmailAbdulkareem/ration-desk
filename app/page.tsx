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

const STORAGE_KEY = "ration-desk-data";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not Eligible",
};

function readFamilies(desk: RationDesk): Family[] {
  const data = desk.getData() as { families?: Family[] } | undefined;
  return Array.isArray(data?.families) ? data.families : [];
}

function parseWholeOrDecimal(value: string): number {
  if (value.trim() === "") return NaN;
  return Number(value);
}

export default function Home() {
  const deskRef = useRef<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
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
    setFamilies(readFamilies(desk));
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

    setFamilies(readFamilies(desk));
    setSuccess(`Registered ${name.trim()} (${maskCnic(cnic)}) — ${STATUS_LABELS[result.status]}.`);
    setName("");
    setCnic("");
    setPhone("");
    setArea(AREAS[0]);
    setMembers("");
    setIncome("");
  }

  return (
    <main>
      <h1>Family Registration</h1>
      <p className="subtitle">
        Register each family once, calculate eligibility automatically, and keep CNICs masked.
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
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {families.map((family) => (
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
