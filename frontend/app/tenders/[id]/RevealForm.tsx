"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { useWallet } from "@/lib/walletContext";
import { adaToLovelace, loadReceipt, parseReceipt, paymentKeyHash, postJson, type BidReceipt } from "./bidReceipt";

type Mode = "receipt" | "legacy";

export default function RevealForm({ tenderId, revealEnd }: { tenderId: number; revealEnd: string }) {
  const router = useRouter();
  const { address, isConnected, openModal } = useWallet();
  const walletKey = paymentKeyHash(address);
  const [mode, setMode] = useState<Mode>("receipt");
  const [receipt, setReceipt] = useState<BidReceipt | null>(null);
  const [legacyKey, setLegacyKey] = useState("");
  const [legacyAda, setLegacyAda] = useState("");
  const [payoutKey, setPayoutKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    setReceipt(loadReceipt(tenderId));
  }, [tenderId]);

  async function onReceiptFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    const r = parseReceipt(await file.text(), tenderId);
    if (!r) return setError("That file is not a bid receipt for this tender.");
    setReceipt(r);
  }

  async function handleReveal(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setDone("");

    const payout = payoutKey.trim().toLowerCase();
    if (!/^[0-9a-f]{56}$/.test(payout)) {
      return setError("Enter your Cardano payment key hash: exactly 56 hex characters.");
    }

    let body: Record<string, unknown>;
    if (mode === "receipt") {
      if (!receipt) return setError("Load your bid receipt first.");
      body = { secret: receipt.secret, amount_lovelace: receipt.amountLovelace, payout_key: payout };
    } else {
      const key = legacyKey.trim().toLowerCase();
      const lovelace = adaToLovelace(legacyAda);
      if (!/^[0-9a-f]{16,64}$/.test(key)) return setError("Enter the vendor key you bid with (hex).");
      if (lovelace === null) return setError("Enter the ADA amount exactly as you typed it when bidding.");
      body = { secret: key, amount_lovelace: lovelace, amount_text: legacyAda.trim(), payout_key: payout };
    }

    setSubmitting(true);
    try {
      await postJson(`${API_URL}/tenders/${tenderId}/bids/reveal`, body);
      setDone("✔ Bid revealed and verified against your sealed commitment.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reveal the bid.");
    } finally {
      setSubmitting(false);
    }
  }

  const ends = new Date(revealEnd).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <span className="pill">Reveal phase</span>
          <h2>Reveal Your Bid</h2>
        </div>
        <span className="pill2">Reveal closes {ends}</span>
      </div>
      <p className="muted sm" style={{ maxWidth: 640, marginTop: 8 }}>
        Bids that are not revealed before the deadline cannot win. The lowest valid revealed bid wins and
        is paid to the payment key hash you enter here.
      </p>

      <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
        <label className="sm"><input type="radio" checked={mode === "receipt"} onChange={() => setMode("receipt")} /> I have a bid receipt</label>
        <label className="sm"><input type="radio" checked={mode === "legacy"} onChange={() => setMode("legacy")} /> I bid with the old form (vendor key)</label>
      </div>

      <form onSubmit={handleReveal} className="form" style={{ marginTop: 16 }} noValidate>
        {mode === "receipt" ? (
          receipt ? (
            <div style={{ background: "rgba(46,42,92,.04)", padding: "12px 16px", borderRadius: 8, fontSize: ".85rem" }}>
              Receipt loaded: <b>{receipt.amountAda} ADA</b> · key <code>{receipt.bidderKey.slice(0, 12)}…</code>
            </div>
          ) : (
            <label className="field">
              <span>Bid receipt (.json)</span>
              <input type="file" accept="application/json,.json" onChange={onReceiptFile} />
            </label>
          )
        ) : (
          <>
            <label className="field">
              <span>Vendor key you bid with</span>
              <input value={legacyKey} onChange={(e) => setLegacyKey(e.target.value)} spellCheck={false} autoComplete="off" />
            </label>
            <label className="field">
              <span>Bid amount (ADA), exactly as typed when bidding</span>
              <input value={legacyAda} onChange={(e) => setLegacyAda(e.target.value)} inputMode="decimal" />
            </label>
          </>
        )}

        <div className="field">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <label htmlFor="payout-key">Cardano payment key hash for payout (56 hex)</label>
            {isConnected && walletKey ? (
              <button type="button" className="btn-plain" onClick={() => setPayoutKey(walletKey)}>Use my wallet</button>
            ) : (
              <button type="button" className="btn-plain" onClick={openModal}>Connect wallet</button>
            )}
          </div>
          <input
            id="payout-key"
            value={payoutKey}
            onChange={(e) => setPayoutKey(e.target.value)}
            placeholder="e.g. 1bcc78a54d78f27cfd41ce102d41970f293565a45d50947ab3475dd1"
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        {error && <p role="alert" className="err">{error}</p>}
        {done && <p role="status" style={{ color: "#166534", fontWeight: 600 }}>{done}</p>}

        <button className="btn" type="submit" disabled={submitting} style={{ justifySelf: "start" }}>
          {submitting ? "Revealing…" : "Reveal Bid"}
        </button>
      </form>
    </section>
  );
}
