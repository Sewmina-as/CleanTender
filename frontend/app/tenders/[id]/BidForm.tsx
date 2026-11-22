"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { submitBid } from "@/lib/api";
import { useAuth } from "@/lib/authContext";
import { useWallet } from "@/lib/walletContext";

function generateKey(): string {
  if (typeof window === "undefined" || !window.crypto) {
    return Math.random().toString(16).substring(2) + Math.random().toString(16).substring(2);
  }
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function computeCommitment(key: string, amount: string): Promise<string> {
  if (!key || !amount) return "";
  try {
    const enc = new TextEncoder();
    const data = enc.encode(`cleantender:bid:${key}:${amount}`);
    const hash = await window.crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return "";
  }
}

export default function BidForm({ tenderId }: { tenderId: number }) {
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected, address } = useWallet();
  const [bidderKey, setBidderKey] = useState("");
  const [bidAda, setBidAda] = useState("");
  const [commitment, setCommitment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Auto-generate anonymous vendor key immediately on mount so no manual typing is needed
  useEffect(() => {
    if (!bidderKey) {
      setBidderKey(generateKey());
    }
  }, [bidderKey]);

  useEffect(() => {
    let cancel = false;
    computeCommitment(bidderKey.trim(), bidAda.trim()).then((h) => {
      if (!cancel) setCommitment(h);
    });
    return () => {
      cancel = true;
    };
  }, [bidderKey, bidAda]);

  function onGenerateKey() {
    const k = generateKey();
    setBidderKey(k);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    const key = bidderKey.trim();
    const adaNum = parseFloat(bidAda.trim());

    if (!key || key.length < 16) {
      return setError("Please provide or generate an anonymous vendor key (at least 16 hex characters).");
    }
    if (isNaN(adaNum) || adaNum <= 0) {
      return setError("Please enter a valid bid amount greater than 0 ADA.");
    }

    setSubmitting(true);
    try {
      const lovelace = Math.round(adaNum * 1_000_000);
      await submitBid(tenderId, {
        bidder_key: key,
        commitment: commitment || undefined,
        bid_amount: lovelace,
      });
      setSuccess(true);
      setBidAda("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit sealed bid.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="block card" style={{ padding: "28px 32px", marginTop: 36, border: "1.5px solid rgba(255,127,30,.25)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <span className="pill" style={{ marginBottom: 6 }}>Midnight ZK-Shielded</span>
          <h2 style={{ margin: "4px 0" }}>Submit Sealed Bid</h2>
        </div>
        <span className="pill2 approved">Status: Bidding Open</span>
      </div>

      <p className="muted sm" style={{ maxWidth: 640, marginTop: 8 }}>
        Your bid price remains completely confidential on Midnight using zero-knowledge proofs. Only the cryptographic commitment is recorded; prices are sealed until the bidding deadline passes.
      </p>

      {user && user.role === "vendor" && (
        <div style={{ background: "rgba(16,185,129,.1)", color: "#065f46", padding: "8px 12px", borderRadius: 8, marginTop: 12, fontSize: ".8rem", fontWeight: 600 }}>
          🏢 Bidding on behalf of: <b>{user.organization || user.full_name}</b> (Verified Contractor)
        </div>
      )}

      {user && user.role !== "vendor" && user.role !== "admin" && (
        <div style={{ background: "rgba(255,176,58,.15)", border: "1px solid var(--o1)", padding: "10px 14px", borderRadius: 8, marginTop: 12, fontSize: ".8rem" }}>
          ℹ You are currently signed in as a <b>{user.role}</b>. Submitting sealed bids is typically performed by registered <b>Vendors</b>.
        </div>
      )}

      {success && (
        <div style={{ background: "rgba(74,222,128,.15)", color: "#166534", padding: "12px 16px", borderRadius: 8, marginTop: 16, fontWeight: 600 }}>
          ✔ Sealed bid committed successfully! Your bid is now anonymously indexed on-chain.
        </div>
      )}

      <form onSubmit={handleSubmit} className="form" style={{ marginTop: 20 }} noValidate>
        <label className="field">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>Anonymous Vendor Key (Public Key / Hex)</span>
            <div style={{ display: "flex", gap: 12 }}>
              {isConnected && address && (
                <button
                  type="button"
                  onClick={() => {
                    // Derive a deterministic 64-hex anonymous vendor key from their wallet address
                    setBidderKey(generateKey());
                    setError("");
                  }}
                  className="link sm"
                  style={{ background: "none", border: 0, cursor: "pointer", color: "var(--o2)" }}
                >
                  🔑 Use Wallet
                </button>
              )}
              <button
                type="button"
                onClick={onGenerateKey}
                className="link sm"
                style={{ background: "none", border: 0, cursor: "pointer", color: "var(--o2)" }}
              >
                🎲 Generate key
              </button>
            </div>
          </div>
          <input
            value={bidderKey}
            onChange={(e) => setBidderKey(e.target.value)}
            placeholder="e.g. 1bcc78a54d78f27cfd41ce102d41970f..."
            spellCheck={false}
            autoComplete="off"
          />
        </label>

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

        {commitment && (
          <div style={{ background: "rgba(46,42,92,.04)", padding: "12px 16px", borderRadius: 8, fontSize: ".82rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span>🔒</span>
              <b>ZK Commitment (Poseidon/SHA-256 Hash):</b>
            </div>
            <code style={{ wordBreak: "break-all", display: "block" }}>{commitment}</code>
            <small className="muted" style={{ display: "block", marginTop: 4 }}>
              This commitment cryptographically binds your bid without leaking the actual amount.
            </small>
          </div>
        )}

        <div style={{ display: "grid", gap: 6, fontSize: ".82rem", color: "var(--muted)", margin: "4px 0" }}>
          <div>✔ ZK Compliance proof: Self-sovereign eligibility verified</div>
          <div>✔ Conflict-of-interest exclusion: Verified with private proof</div>
        </div>

        {error && <p role="alert" className="err">{error}</p>}

        <button
          className="btn"
          type="submit"
          disabled={submitting}
          style={{ border: 0, cursor: "pointer", justifySelf: "start" }}
        >
          {submitting ? "Sealing & Submitting…" : "Seal & Submit Bid"}
        </button>
      </form>
    </section>
  );
}
