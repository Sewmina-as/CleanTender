"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, type UserRole } from "@/lib/authContext";
import { useWallet } from "@/lib/walletContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { address } = useWallet();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("buyer");
  const [organization, setOrganization] = useState("");
  const [walletAddress, setWalletAddress] = useState(address || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || fullName.trim().length < 2) {
      return setError("Please enter your full name.");
    }
    if (!email.trim() || !email.includes("@")) {
      return setError("Please enter a valid email address.");
    }
    if (password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    setLoading(true);
    try {
      await register({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        role,
        organization: organization.trim() || undefined,
        wallet_address: walletAddress.trim() || undefined,
      });
      router.push("/tenders");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container" style={{ paddingTop: 120, paddingBottom: 80, maxWidth: 560 }}>
      <Link href="/" className="link">← Home</Link>
      <h1 style={{ margin: "20px 0 8px" }}>Create CleanTender Account</h1>
      <p className="muted" style={{ marginBottom: 28 }}>
        Register as a Buyer (issuing tenders), Vendor (submitting confidential bids), or Public Auditor.
      </p>

      <form onSubmit={onSubmit} className="form" noValidate>
        <label className="field">
          Role
          <select value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
            <option value="buyer">🏛 Buyer — Procurement Authority / Government / NGO</option>
            <option value="vendor">💼 Vendor — Contractor / Supplier / Bidder</option>
            <option value="auditor">🔍 Auditor — Integrity Commission / Public Watchdog</option>
          </select>
        </label>

        <label className="field">
          Full Name
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Dr. Malik Jayasuriya"
          />
        </label>

        <label className="field">
          Organization / Entity
          <input
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder={role === "buyer" ? "e.g. Ministry of Health" : "e.g. Apex Engineering Ltd"}
          />
        </label>

        <label className="field">
          Email address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. name@agency.gov"
          />
        </label>

        <label className="field">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
        </label>

        <label className="field">
          Cardano Wallet Address (Optional)
          <input
            value={walletAddress}
            onChange={(e) => setWalletAddress(e.target.value)}
            placeholder="addr_test1..."
            spellCheck={false}
          />
        </label>

        {error && <p role="alert" className="err">{error}</p>}

        <button
          className="btn"
          type="submit"
          disabled={loading}
          style={{ border: 0, cursor: "pointer", justifySelf: "start", marginTop: 8 }}
        >
          {loading ? "Creating account…" : "Register Account"}
        </button>
      </form>

      <p className="muted sm" style={{ marginTop: 24 }}>
        Already have an account? <Link href="/login" className="link sm">Sign in here</Link>
      </p>
    </main>
  );
}
