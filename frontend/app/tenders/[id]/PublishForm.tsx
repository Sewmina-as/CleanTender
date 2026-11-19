"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { publishTender } from "@/lib/api";

const HEX64 = /^[0-9a-fA-F]{64}$/;

export default function PublishForm({ tenderId }: { tenderId: number }) {
  const router = useRouter();
  const [escrowTx, setEscrowTx] = useState("");
  const [contract, setContract] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const tx = escrowTx.trim();
    const addr = contract.trim();
    if (!HEX64.test(tx)) return setError("The Cardano escrow transaction hash must be 64 hex characters.");
    if (!HEX64.test(addr)) return setError("The Midnight contract address must be 64 hex characters.");

    setSaving(true);
    try {
      await publishTender(tenderId, tx, addr);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish the tender.");
      setSaving(false);
    }
  }

  return (
    <section className="block">
      <h2>Publish this tender</h2>
      <p className="muted sm" style={{ maxWidth: 560 }}>
        Lock the budget in the Cardano escrow and deploy the Midnight contract, then paste both here to open bidding.
      </p>
      <form onSubmit={onSubmit} className="form" noValidate>
        <label className="field">Cardano escrow transaction hash
          <input value={escrowTx} onChange={(e) => setEscrowTx(e.target.value)} spellCheck={false} autoComplete="off" />
        </label>
        <label className="field">Midnight contract address
          <input value={contract} onChange={(e) => setContract(e.target.value)} spellCheck={false} autoComplete="off" />
        </label>
        {error && <p role="alert" className="err">{error}</p>}
        <button className="btn" type="submit" disabled={saving} style={{ border: 0, cursor: "pointer", justifySelf: "start" }}>
          {saving ? "Publishing…" : "Publish tender"}
        </button>
      </form>
    </section>
  );
}
