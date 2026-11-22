"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { publishTender } from "@/lib/api";

export default function PublishForm({ tenderId }: { tenderId: number }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAutoPublish() {
    setError("");
    setSaving(true);
    try {
      // Calls backend publish endpoint which automatically provisions Cardano escrow & Midnight contract
      await publishTender(tenderId);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish tender automatically.");
      setSaving(false);
    }
  }

  return (
    <section className="block card" style={{ padding: "28px 32px", border: "1.5px solid var(--o1)", marginTop: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <span className="pill">⚡ Automated Blockchain Provisioning</span>
        <span className="pill2">Status: Draft</span>
      </div>

      <h2 style={{ margin: "6px 0 10px" }}>Open Bidding for this Tender</h2>
      <p className="muted sm" style={{ maxWidth: 640 }}>
        Publishing this tender programmatically locks the budget into the <b>Cardano Aiken smart contract escrow</b> and provisions a dedicated <b>Midnight zero-knowledge sealed-bid contract</b>. No manual contract compilation or hash entry is required.
      </p>

      {error && <p role="alert" className="err" style={{ marginTop: 12 }}>{error}</p>}

      <div style={{ marginTop: 20 }}>
        <button
          className="btn"
          type="button"
          disabled={saving}
          onClick={handleAutoPublish}
          style={{ border: 0, cursor: "pointer" }}
        >
          {saving ? "Locking Escrow & Deploying to Midnight…" : "🚀 Auto-Lock Escrow & Open Bidding"}
        </button>
      </div>
    </section>
  );
}
