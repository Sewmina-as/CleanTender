"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageHeader from "../components/PageHeader";
import SiteHeader from "../components/SiteHeader";
import { useAuth } from "@/lib/authContext";
import { request } from "@/lib/api";

const DEMO_LOGINS = [
  {
    role: "buyer",
    label: "Buyer (Ministry of Health)",
    icon: "🏛",
    email: "buyer@health.gov",
    sub: "Tender Issuer & Escrow Depositor",
  },
  {
    role: "vendor",
    label: "Vendor (Apex Engineering)",
    icon: "💼",
    email: "vendor@apex.io",
    sub: "Midnight ZK Bidding & Contractor",
  },
  { role: "vendor", label: "Vendor B (Second supplier)", icon: "💼", email: "vendor2@example.test", sub: "Competing confidential bid" },
  { role: "admin", label: "Administrator (Horosyx)", icon: "⚙", email: "admin@example.test", sub: "Local demo operations" },
  {
    role: "auditor",
    label: "Auditor (National Audit Office)",
    icon: "🔍",
    email: "auditor@transparency.org",
    sub: "Public Assurance & Audit Trail",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [demoEnabled, setDemoEnabled] = useState(false);
  useEffect(() => {
    let active = true;
    request<{ demo_accounts_enabled: boolean }>("/config/chain")
      .then(config => { if (active) setDemoEnabled(config.demo_accounts_enabled); })
      .catch(() => { /* Normal sign-in still available if configuration cannot be read. */ });
    return () => { active = false; };
  }, []);

  async function handleLogin(targetEmail: string, targetPass: string) {
    setError("");
    setLoading(true);
    try {
      const user = await login(targetEmail, targetPass);
      router.replace(`/dashboard/${user.role}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return setError("Please enter your email and password.");
    handleLogin(email, password);
  }

  return (
    <>
    <SiteHeader />
    <main className="container page page-narrow">
      <PageHeader title="Sign In to CleanTender" intro="Sign in with your account. CleanTender automatically opens your assigned workspace." />

      {/* 1-Click Demo Profiles for Judges */}
      {demoEnabled && <div className="card" style={{ padding: "20px 24px", marginBottom: 28, border: "1.5px solid var(--o1)" }}>
        <span className="eyebrow" style={{ display: "block", marginBottom: 10 }}>
          Development-only demo accounts
        </span>
        <div style={{ display: "grid", gap: 10 }}>
          {DEMO_LOGINS.map((demo) => (
            <button
              key={demo.email}
              type="button"
              disabled={loading}
              onClick={() => handleLogin(demo.email, "CleanTender2026!")}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 16px",
                border: "1px solid rgba(46,42,92,.12)",
                borderRadius: 10,
                background: "#fff",
                cursor: "pointer",
                textAlign: "left",
                transition: "border-color .2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--o2)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(46,42,92,.12)")}
            >
              <div>
                <b style={{ fontSize: ".88rem", display: "block" }}>
                  {demo.icon} {demo.label}
                </b>
                <small className="muted" style={{ fontSize: ".72rem" }}>
                  {demo.sub}
                </small>
              </div>
              <span className="pill2 approved" style={{ fontSize: ".64rem" }}>
                Sign In
              </span>
            </button>
          ))}
        </div>
      </div>}

      <form onSubmit={onSubmit} className="form" style={{ marginTop: 0 }} noValidate>
        <label className="field">
          Email address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. buyer@health.gov"
          />
        </label>

        <label className="field">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </label>

        {error && <p role="alert" className="err">{error}</p>}

        <button
          className="btn"
          type="submit"
          disabled={loading}
          style={{ border: 0, cursor: "pointer", justifySelf: "start", marginTop: 8 }}
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <p className="muted sm" style={{ marginTop: 24 }}>
        Don&apos;t have an account? <Link href="/register" className="link sm">Register here</Link>
      </p>
    </main>
    </>
  );
}
