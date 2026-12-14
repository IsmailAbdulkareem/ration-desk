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
  review: "Review (Supervisor)",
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

    const updated = desk.getData();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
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
      <h1>Ration Desk — Family Registration</h1>
      <p>Register a family once, check eligibility automatically, and keep CNICs masked.</p>

      {error && (
        <div
          role="alert"
          style={{
            padding: "10px 12px",
            marginBottom: "16px",
            border: "1px solid #b91c1c",
            backgroundColor: "#fef2f2",
            color: "#991b1b",
            borderRadius: "4px",
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            padding: "10px 12px",
            marginBottom: "16px",
            border: "1px solid #15803d",
            backgroundColor: "#f0fdf4",
            color: "#166534",
            borderRadius: "4px",
          }}
        >
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{
          display: "grid",
          gap: "12px",
          maxWidth: "480px",
          marginBottom: "32px",
        }}
      >
        <label style={{ display: "grid", gap: "4px" }}>
          <span>Head Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tariq Mahmood"
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>CNIC</span>
          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Phone</span>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03001234567"
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Area</span>
          <select value={area} onChange={(e) => setArea(e.target.value)}>
            {AREAS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Family Members (1–20)</span>
          <input
            type="number"
            value={members}
            onChange={(e) => setMembers(e.target.value)}
            placeholder="4"
          />
        </label>

        <label style={{ display: "grid", gap: "4px" }}>
          <span>Monthly Income (Rs)</span>
          <input
            type="number"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            placeholder="10000"
          />
        </label>

        <button
          type="submit"
          style={{
            padding: "8px 16px",
            cursor: "pointer",
            width: "fit-content",
          }}
        >
          Register Family
        </button>
      </form>

      <h2>Registered Families ({families.length})</h2>
      {families.length === 0 ? (
        <p>No families registered yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr>
              <th style={{ borderBottom: "1px solid #cbd5e1", padding: "8px" }}>Head Name</th>
              <th style={{ borderBottom: "1px solid #cbd5e1", padding: "8px" }}>CNIC</th>
              <th style={{ borderBottom: "1px solid #cbd5e1", padding: "8px" }}>Phone</th>
              <th style={{ borderBottom: "1px solid #cbd5e1", padding: "8px" }}>Area</th>
              <th style={{ borderBottom: "1px solid #cbd5e1", padding: "8px" }}>Members</th>
              <th style={{ borderBottom: "1px solid #cbd5e1", padding: "8px" }}>Income (Rs)</th>
              <th style={{ borderBottom: "1px solid #cbd5e1", padding: "8px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic}>
                <td style={{ borderBottom: "1px solid #e2e8f0", padding: "8px" }}>{family.name}</td>
                <td style={{ borderBottom: "1px solid #e2e8f0", padding: "8px" }}>
                  {maskCnic(family.cnic)}
                </td>
                <td style={{ borderBottom: "1px solid #e2e8f0", padding: "8px" }}>{family.phone}</td>
                <td style={{ borderBottom: "1px solid #e2e8f0", padding: "8px" }}>{family.area}</td>
                <td style={{ borderBottom: "1px solid #e2e8f0", padding: "8px" }}>
                  {family.members}
                </td>
                <td style={{ borderBottom: "1px solid #e2e8f0", padding: "8px" }}>
                  {family.income.toLocaleString()}
                </td>
                <td style={{ borderBottom: "1px solid #e2e8f0", padding: "8px" }}>
                  {STATUS_LABELS[family.status]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
