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
    <main className="container page page-narrow auth-page">
      <PageHeader title="Sign In to CleanTender" intro="Sign in with your account. CleanTender automatically opens your assigned workspace." />

      <div className="auth-grid"><section className="auth-card"><span className="dash-kicker">YOUR ACCOUNT</span><h2>Welcome back.</h2><p className="muted">Access the workspace assigned to your account.</p>
      <form onSubmit={onSubmit} className="form" style={{ marginTop: 0 }} noValidate>
        <label className="field">
          Email address
          <input
            type="email" autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. buyer@health.gov"
          />
        </label>

        <label className="field">
          Password
          <input
            type="password" autoComplete="current-password"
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

      <p className="auth-bottom">New supplier? <Link href="/register" className="dash-link">Create vendor account</Link></p></section><aside className="auth-side"><div className="auth-side-top"><span className="dash-kicker">CLEAN TENDER / TESTNET</span><h2>One account. One clear workspace.</h2><p>Buyers manage procurement, vendors compete, auditors review payments, and administrators operate the platform.</p></div>{demoEnabled&&<div className="demo-list"><h3>Explore demo profiles</h3>{error&&<p className="err" role="alert">{error}</p>}<p>Local demonstration only. Each profile opens its own workspace.</p>{DEMO_LOGINS.map(demo=><button type="button" className="demo-profile" key={demo.email} disabled={loading} onClick={()=>handleLogin(demo.email,"CleanTender2026!")}><span className={`account-avatar role-${demo.role}`}>{demo.role.slice(0,1).toUpperCase()}</span><span><b>{demo.label}</b><small>{demo.sub}</small></span><strong>Sign in →</strong></button>)}</div>}<Link className="auth-guide" href="/guide">Understand how CleanTender works →</Link></aside></div>
    </main>
    </>
  );
}
