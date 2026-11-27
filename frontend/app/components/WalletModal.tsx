"use client";
import { useWallet } from "@/lib/walletContext";

export default function WalletModal() {
  const { isModalOpen, closeModal, availableWallets, connect, isConnecting, error } = useWallet();

  if (!isModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        backgroundColor: "rgba(30, 27, 75, 0.6)",
        backdropFilter: "blur(4px)",
        display: "grid",
        placeItems: "center",
        padding: 20,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: 420,
          padding: "28px 24px",
          background: "#fff",
          borderRadius: 20,
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h2 style={{ fontSize: "1.35rem", margin: 0 }}>Connect Cardano Wallet</h2>
          <button
            type="button"
            onClick={closeModal}
            style={{
              background: "none",
              border: 0,
              fontSize: "1.2rem",
              cursor: "pointer",
              color: "var(--muted)",
            }}
          >
            ✕
          </button>
        </div>

        <p className="muted sm" style={{ marginBottom: 20 }}>
          Connect a Cardano wallet to read its balance and use its payout address. In this testnet release, escrow funding and signing still use platform-managed wallets.
        </p>

        {error && (
          <p role="alert" className="err" style={{ marginBottom: 16, fontSize: ".82rem" }}>
            {error}
          </p>
        )}

        <div style={{ display: "grid", gap: 12 }}>
          {/* Real CIP-30 Wallets */}
          {availableWallets.map((w) => (
            <button
              key={w.key}
              type="button"
              disabled={isConnecting}
              onClick={() => { void connect(w.key).catch(() => undefined); }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 18px",
                border: "1.5px solid rgba(46,42,92,.12)",
                borderRadius: 12,
                background: "#fff",
                cursor: "pointer",
                textAlign: "left",
                transition: "all .2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--o2)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(46,42,92,.12)")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: "1.3rem" }}>{w.key === "lace" ? "🔶" : "🔷"}</span>
                <div>
                  <b style={{ display: "block", fontSize: ".92rem" }}>{w.name}</b>
                  <small className="muted" style={{ fontSize: ".72rem" }}>
                    {w.isInstalled ? "Detected (Ready)" : "Extension not detected"}
                  </small>
                </div>
              </div>
              <span className={`pill2 ${w.isInstalled ? "approved" : ""}`}>
                {w.isInstalled ? "Connect" : "Install"}
              </span>
            </button>
          ))}

          {/* Display-only demo, never usable for payout. */}
          {process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGINS === "true" && (
          <div style={{ margin: "8px 0 4px", borderTop: "1px dashed rgba(46,42,92,.15)", paddingTop: 12 }}>
            <span className="eyebrow" style={{ display: "block", marginBottom: 8 }}>
              Horosyx Demo Testing
            </span>
            <button
              type="button"
              disabled={isConnecting}
              onClick={() => connect("demo")}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 18px",
                border: "1.5px solid var(--o1)",
                borderRadius: 12,
                background: "linear-gradient(135deg, rgba(255,176,58,.08), rgba(255,127,30,.12))",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div>
                <b style={{ display: "block", fontSize: ".92rem", color: "var(--ink)" }}>
                  Display-only demo wallet
                </b>
                <small className="muted" style={{ fontSize: ".72rem" }}>
                  No real balance, signing or payout capability
                </small>
              </div>
              <span className="pill" style={{ fontSize: ".6rem" }}>Demo Mode</span>
            </button>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
