"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTender } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import PageHeader from "../../components/PageHeader";
import SiteHeader from "../../components/SiteHeader";

// Convert decimal input exactly (no floating-point monetary rounding or parseFloat suffixes).
const toLovelace = (ada: string) => {
  const clean = ada.trim();
  if (!clean) return 0;
  if (!/^\d+(\.\d{1,6})?$/.test(clean)) return NaN;
  const [whole, fraction = ""] = clean.split(".");
  const value = Number(whole) * 1_000_000 + Number(fraction.padEnd(6, "0"));
  return Number.isSafeInteger(value) ? value : NaN;
};
const localDate = (minutes: number) => {
  const date = new Date(Date.now() + minutes * 60_000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export default function NewTenderPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("construction");
  const [budget, setBudget] = useState("");
  const [biddingEnd, setBiddingEnd] = useState("");
  const [revealEnd, setRevealEnd] = useState("");
  const [milestones, setMilestones] = useState(["", "", ""]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [autoPublish, setAutoPublish] = useState(true);

  const total = milestones.reduce((sum, m) => sum + toLovelace(m), 0);
  const budgetLovelace = toLovelace(budget);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (title.trim().length < 3) return setError("Give the tender a title (at least 3 characters).");
    if (!Number.isSafeInteger(budgetLovelace) || budgetLovelace <= 0) return setError("Enter a budget above 0.");
    if (!biddingEnd || !revealEnd) return setError("Choose both deadlines.");
    if (new Date(revealEnd) <= new Date(biddingEnd)) return setError("The reveal deadline must be after the bidding deadline.");
    if (milestones.some(m => !Number.isSafeInteger(toLovelace(m)))) return setError("Use valid ADA amounts with up to six decimal places.");
    const parts = milestones.filter((m) => toLovelace(m) > 0);
    if (parts.length === 0) return setError("Add at least one milestone.");
    if (total !== budgetLovelace) return setError("The milestones must add up to the budget.");

    setSaving(true);
    try {
      const tender = await createTender({
        title: title.trim(),
        description,
        category,
        budget_lovelace: budgetLovelace,
        bidding_end: new Date(biddingEnd).toISOString(),
        reveal_end: new Date(revealEnd).toISOString(),
        auto_publish: autoPublish,
        milestones: parts.map((m) => ({ amount_lovelace: toLovelace(m) })),
      });
      router.push(`/tenders/${tender.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the tender.");
      setSaving(false);
    }
  }

  return (
    <>
    <SiteHeader />
    <main className="container page">
      <PageHeader
        back={{ href: "/tenders", label: "Tenders" }}
        title="New tender"
        intro="Set the budget, the two deadlines and how the money is paid out by milestone."
      />

      {!user && (
        <div className="callout info" style={{ marginBottom: 20 }}>
          <a className="link" href="/login">Sign in</a> as a buyer to publish a tender.
        </div>
      )}
      {user && user.role !== "buyer" && user.role !== "admin" && (
        <div style={{ background: "rgba(255,176,58,.15)", border: "1px solid var(--o1)", padding: "12px 16px", borderRadius: 8, marginBottom: 20, fontSize: ".84rem" }}>
          ℹ You are currently signed in as a <b>{user.role}</b>. Only registered <b>Buyers (Procurement Entities)</b> publish government tenders.
        </div>
      )}

      {user?.role === "buyer" && <div className="callout info" style={{marginBottom: 20}}>
        <b>Need a sample for the hackathon?</b> Fill a fresh example tender; this does not publish or spend anything until you submit.
        <p><button type="button" className="dash-secondary" onClick={() => {
          setTitle("Solar Power Installation for a Public Hospital");
          setDescription("Supply, install and inspect a solar power system. Example procurement for the local testnet demonstration.");
          setCategory("construction"); setBudget("10"); setMilestones(["2", "3", "5"]);
          setBiddingEnd(localDate(45)); setRevealEnd(localDate(85)); setAutoPublish(false); setError("");
        }}>Fill example draft</button></p>
      </div>}
      <form onSubmit={onSubmit} className="form" noValidate>
        <label className="field">Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
        </label>
        <label className="field">Description
          <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <div className="row2">
          <label className="field">Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {["construction", "goods", "services", "grant", "other"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="field">Budget (ADA)
            <input inputMode="decimal" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="10" />
          </label>
        </div>
        <div className="row2">
          <label className="field">Bidding closes
            <input type="datetime-local" value={biddingEnd} onChange={(e) => setBiddingEnd(e.target.value)} />
          </label>
          <label className="field">Reveal ends
            <input type="datetime-local" value={revealEnd} onChange={(e) => setRevealEnd(e.target.value)} />
          </label>
        </div>

        <fieldset className="field" style={{ border: 0, padding: 0 }}>
          <legend>Milestones (ADA)</legend>
          {milestones.map((m, i) => (
            <input
              key={i}
              inputMode="decimal"
              aria-label={`Milestone ${i + 1}`}
              value={m}
              placeholder={`Milestone ${i + 1}`}
              onChange={(e) => setMilestones(milestones.map((x, j) => (j === i ? e.target.value : x)))}
            />
          ))}
          <button
            type="button"
            className="link"
            style={{ justifySelf: "start", background: "none", border: 0, cursor: "pointer" }}
            onClick={() => setMilestones([...milestones, ""])}
          >
            + Add milestone
          </button>
          <small className="muted">
            Total {(total / 1_000_000).toLocaleString()} of {(budgetLovelace / 1_000_000).toLocaleString()} ADA
          </small>
        </fieldset>

        <label><input type="checkbox" checked={autoPublish} onChange={e => setAutoPublish(e.target.checked)} /> Automatically assign an auditor, deploy the contract and fund escrow from the platform testnet wallet when created</label>
        {error && <p role="alert" className="err">{error}</p>}
        <button className="btn" type="submit" disabled={saving} style={{ border: 0, cursor: "pointer", justifySelf: "start" }}>
          {saving ? "Creating…" : "Create tender"}
        </button>
      </form>
    </main>
    </>
  );
}
