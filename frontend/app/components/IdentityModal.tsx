"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/authContext";
import { useWallet } from "@/lib/walletContext";

const DEMO_PERSONAS = [
  {
    role: "buyer",
    icon: "🏛",
    name: "Dr. Malik Jayasuriya",
    title: "Buyer (Ministry of Health)",
    org: "Government Procurement Authority",
    email: "buyer@health.gov",
    badge: "Buyer",
    badgeColor: { bg: "rgba(255,127,30,.15)", text: "#c2410c" },
  },
  {
    role: "vendor",
    icon: "💼",
    name: "Kasun Fernando",
    title: "Vendor (Apex Engineering)",
    org: "Verified Infrastructure Contractor",
    email: "vendor@apex.io",
    badge: "Vendor",
    badgeColor: { bg: "rgba(16,185,129,.15)", text: "#047857" },
  },
  {
    role: "auditor",
    icon: "🔍",
    name: "Elena Silva",
    title: "Auditor (National Audit Office)",
    org: "Public Oversight & Transparency",
    email: "auditor@transparency.org",
    badge: "Auditor",
    badgeColor: { bg: "rgba(99,102,241,.15)", text: "#4338ca" },
  },
];

export default function IdentityModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { login } = useAuth();
  const { connect, availableWallets, isConnecting } = useWallet();

  const [activeTab, setActiveTab] = useState<"demo" | "wallet" | "email">("demo");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleSelectPersona(email: string, role: string) {
    setError("");
    setLoading(true);
    try {
      await login(email);
      // Auto-connect Cardano demo wallet for buyer/vendor
      if (role !== "auditor") {
        await connect("demo").catch(() => {});
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConnectWallet(key: string) {
    setError("");
    try {
      await connect(key);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet.");
    }
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      return setError("Please enter your email and password.");
    }
    setError("");
    setLoading(true);
    try {
      await login(emailInput, passwordInput);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        backgroundColor: "rgba(30, 27, 75, 0.65)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        padding: 20,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: 460,
          padding: "26px 28px",
          background: "#fff",
          borderRadius: 20,
          boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <h2 style={{ fontSize: "1.35rem", margin: 0 }}>Connect Identity</h2>
            <small className="muted sm">Stakeholder Persona & Cardano Wallet</small>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: 0,
              fontSize: "1.3rem",
              cursor: "pointer",
              color: "var(--muted)",
              padding: 4,
            }}
          >
            ✕
          </button>
        </div>

        {/* Tab Switcher */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 6,
            background: "rgba(46,42,92,.06)",
            padding: 4,
            borderRadius: 10,
            marginBottom: 20,
            fontSize: ".78rem",
            fontWeight: 700,
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("demo")}
            style={{
              padding: "7px 10px",
              border: 0,
              borderRadius: 8,
              cursor: "pointer",
              background: activeTab === "demo" ? "#fff" : "transparent",
              color: activeTab === "demo" ? "var(--ink)" : "var(--muted)",
              boxShadow: activeTab === "demo" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
            }}
          >
            ⚡ Demo Roles
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("wallet")}
            style={{
              padding: "7px 10px",
              border: 0,
              borderRadius: 8,
              cursor: "pointer",
              background: activeTab === "wallet" ? "#fff" : "transparent",
              color: activeTab === "wallet" ? "var(--ink)" : "var(--muted)",
              boxShadow: activeTab === "wallet" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
            }}
          >
            Cardano Wallet
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("email")}
            style={{
              padding: "7px 10px",
              border: 0,
              borderRadius: 8,
              cursor: "pointer",
              background: activeTab === "email" ? "#fff" : "transparent",
              color: activeTab === "email" ? "var(--ink)" : "var(--muted)",
              boxShadow: activeTab === "email" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
            }}
          >
            Email Login
          </button>
        </div>

        {error && <p role="alert" className="err" style={{ marginBottom: 14, fontSize: ".82rem" }}>{error}</p>}

        {/* Tab 1: 1-Click Personas */}
        {activeTab === "demo" && (
          <div style={{ display: "grid", gap: 10 }}>
            {DEMO_PERSONAS.map((p) => (
              <button
                key={p.role}
                type="button"
                disabled={loading}
                onClick={() => handleSelectPersona(p.email, p.role)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  border: "1.5px solid rgba(46,42,92,.1)",
                  borderRadius: 12,
                  background: "#fff",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all .2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--o2)")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(46,42,92,.1)")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: "1.4rem" }}>{p.icon}</span>
                  <div>
                    <b style={{ fontSize: ".88rem", display: "block", color: "var(--ink)" }}>{p.title}</b>
                    <small className="muted" style={{ fontSize: ".72rem" }}>{p.org}</small>
                  </div>
                </div>
                <span
                  style={{
                    background: p.badgeColor.bg,
                    color: p.badgeColor.text,
                    padding: "3px 10px",
                    borderRadius: 99,
                    fontSize: ".64rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  Connect
                </span>
              </button>
            ))}
            <small className="muted sm" style={{ textAlign: "center", display: "block", marginTop: 4 }}>
              Instantly signs you in with role permissions + connected testnet wallet.
            </small>
          </div>
        )}

        {/* Tab 2: Cardano Wallets */}
        {activeTab === "wallet" && (
          <div style={{ display: "grid", gap: 10 }}>
            {availableWallets.map((w) => (
              <button
                key={w.key}
                type="button"
                disabled={isConnecting}
                onClick={() => handleConnectWallet(w.key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  border: "1.5px solid rgba(46,42,92,.12)",
                  borderRadius: 12,
                  background: "#fff",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: "1.3rem" }}>{w.key === "lace" ? "🔶" : "🔷"}</span>
                  <div>
                    <b style={{ fontSize: ".88rem", display: "block" }}>{w.name}</b>
                    <small className="muted" style={{ fontSize: ".72rem" }}>
                      {w.isInstalled ? "Browser extension detected" : "Extension not found"}
                    </small>
                  </div>
                </div>
                <span className={`pill2 ${w.isInstalled ? "approved" : ""}`}>
                  {w.isInstalled ? "Connect" : "Install"}
                </span>
              </button>
            ))}

            <button
              type="button"
              disabled={isConnecting}
              onClick={() => handleConnectWallet("demo")}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                border: "1.5px solid var(--o1)",
                borderRadius: 12,
                background: "linear-gradient(135deg, rgba(255,176,58,.08), rgba(255,127,30,.12))",
                cursor: "pointer",
                textAlign: "left",
                marginTop: 4,
              }}
            >
              <div>
                <b style={{ fontSize: ".88rem", display: "block" }}>⚡ Preprod Testnet Demo Wallet</b>
                <small className="muted" style={{ fontSize: ".72rem" }}>Instant 8,420 test ADA wallet (No extension needed)</small>
              </div>
              <span className="pill" style={{ fontSize: ".6rem" }}>1-Click</span>
            </button>
          </div>
        )}

        {/* Tab 3: Email Login */}
        {activeTab === "email" && (
          <form onSubmit={handleEmailLogin} className="form" style={{ marginTop: 0 }} noValidate>
            <label className="field">
              Email
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="e.g. buyer@health.gov"
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
              />
            </label>
            <button
              className="btn btn-sm"
              type="submit"
              disabled={loading}
              style={{ border: 0, cursor: "pointer", justifySelf: "start", marginTop: 4 }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
            <div style={{ fontSize: ".78rem", color: "var(--muted)", marginTop: 8 }}>
              Need an account? <Link href="/register" onClick={onClose} className="link sm">Register here</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
