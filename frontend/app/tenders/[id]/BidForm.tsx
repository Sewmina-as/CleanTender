"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import {
  adaToLovelace,
  bidderKeyFor,
  commitmentFor,
  downloadReceipt,
  loadReceipt,
  postJson,
  randomSecret,
  saveReceipt,
  type BidReceipt,
} from "./bidReceipt";

export default function BidForm({ tenderId }: { tenderId: number }) {
  const router = useRouter();
  const { user } = useAuth();
  const [bidAda, setBidAda] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<BidReceipt | null>(null);
  const [stored, setStored] = useState(true);

  // A vendor who already bid from this browser sees their receipt instead of a second form.
  useEffect(() => {
    setReceipt(loadReceipt(tenderId));
  }, [tenderId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const amountAda = bidAda.trim();
    const lovelace = adaToLovelace(amountAda);
    if (lovelace === null) return setError("Please enter a valid bid amount greater than 0 ADA.");
    if (!window.crypto?.subtle) return setError("This browser cannot seal bids (Web Crypto is unavailable). Use HTTPS or localhost.");

    setSubmitting(true);
    try {
      const secret = randomSecret();
      const bidderKey = await bidderKeyFor(secret);
      const commitment = await commitmentFor(secret, lovelace);

      // Only public values are sent. The price and the secret stay in this browser.
      await postJson(`${API_URL}/tenders/${tenderId}/bids`, { bidder_key: bidderKey, commitment });

      const r: BidReceipt = {
        version: 2,
        tenderId,
        secret,
        bidderKey,
        commitment,
        amountLovelace: lovelace,
        amountAda,
        placedAt: new Date().toISOString(),
      };
      setStored(saveReceipt(r));
      setReceipt(r);
      setBidAda("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit sealed bid.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <span className="pill">Sealed bid</span>
          <h2>Submit Sealed Bid</h2>
        </div>
        <span className="pill2 approved">Status: Bidding Open</span>
      </div>

      <p className="muted sm" style={{ maxWidth: 640, marginTop: 8 }}>
        Your price is sealed in this browser with a random secret. Only an anonymous key and a commitment
        are sent. After bidding closes you reveal the price with the same secret, and it is checked against
        the commitment.
      </p>

      {user && user.role === "vendor" && (
        <div style={{ background: "rgba(16,185,129,.1)", color: "#065f46", padding: "8px 12px", borderRadius: 8, marginTop: 12, fontSize: ".8rem", fontWeight: 600 }}>
          🏢 Bidding on behalf of: <b>{user.organization || user.full_name}</b> (Verified Contractor)
        </div>
      )}


      {!user || (user.role !== "vendor" && user.role !== "admin") ? (
        <div className="callout info">
          {user ? (
            <>You are signed in as a <b>{user.role}</b>. Only vendors can bid.</>
          ) : (
            <>
              <a className="link" href="/login">Sign in</a> or <a className="link" href="/register">register</a> as a
              vendor to place a bid. Your bid stays anonymous: the account is not linked to it.
            </>
          )}
        </div>
      ) : receipt ? (
        <div className="callout ok" style={{ padding: "16px 18px" }}>
          <p style={{ fontWeight: 700, color: "#166534", margin: 0 }}>✔ Your sealed bid is recorded.</p>
          <p className="sm" style={{ margin: "8px 0" }}>
            Sealed price: <b>{receipt.amountAda} ADA</b> · Anonymous key <code>{receipt.bidderKey.slice(0, 12)}…</code>
          </p>
          <p className="sm" style={{ margin: "8px 0" }}>
            <b>Download your bid receipt now.</b> It holds the secret you need to reveal this bid. Without it
            the bid cannot be revealed and cannot win.
            {!stored && " This browser could not save it, so the download is your only copy."}
          </p>
          <button className="btn" type="button" onClick={() => downloadReceipt(receipt)} >
            ⬇ Download bid receipt
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form" style={{ marginTop: 20 }} noValidate>
          <label className="field">
            <span>Bid Amount (ADA)</span>
            <input
              type="number"
              step="any"
              value={bidAda}
              onChange={(e) => setBidAda(e.target.value)}
              placeholder="e.g. 50000"
              inputMode="decimal"
            />
          </label>

          {error && <p role="alert" className="err">{error}</p>}

          <button className="btn" type="submit" disabled={submitting} style={{ justifySelf: "start" }}>
            {submitting ? "Sealing & Submitting…" : "Seal & Submit Bid"}
          </button>
        </form>
      )}
    </section>
  );
}
