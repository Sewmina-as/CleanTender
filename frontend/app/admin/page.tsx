"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminOverview, type AdminOverview } from "@/lib/api";
import UserNav from "../components/UserNav";
import WalletButton from "../components/WalletButton";

const short = (h: string | null) => (h ? `${h.slice(0, 10)}…${h.slice(-6)}` : "—");

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminOverview()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load dashboard.");
        setLoading(false);
      });
  }, []);

  return (
    <main className="container" style={{ paddingTop: 120, paddingBottom: 80 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link href="/tenders" className="link">← Tenders</Link>
          <span className="pill" style={{ background: "var(--band)" }}>Transparency Portal</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <UserNav />
          <WalletButton />
        </div>
      </div>

      <h1 style={{ margin: "0 0 8px" }}>Admin & Public Auditor Dashboard</h1>
      <p className="muted" style={{ maxWidth: 700, marginBottom: 32 }}>
        Live cross-chain monitoring of the CleanTender network. Audit on-chain escrow deposits, background ZK relay jobs, and verified milestone disbursements.
      </p>

      {error && <p role="alert" className="err">{error}</p>}
      {loading && <p className="muted">Loading real-time chain metrics…</p>}

      {data && (
        <>
          {/* Live System Health */}
          <section className="card" style={{ padding: "18px 24px", marginBottom: 32, background: "#fff" }}>
            <span className="eyebrow" style={{ display: "block", marginBottom: 12 }}>
              Live System & Network Telemetry
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 24, fontSize: ".84rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#10b981" }} />
                <span>PostgreSQL DB: <b>{data.health.database.toUpperCase()}</b></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#10b981" }} />
                <span>Cardano Preprod: <b>{data.health.cardano_preprod.toUpperCase()}</b></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#10b981" }} />
                <span>Midnight ZK Indexer: <b>{data.health.midnight_indexer.toUpperCase()}</b></span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--o2)" }} />
                <span>Relay Worker Poll: <b>{data.health.worker_interval_sec}s</b></span>
              </div>
            </div>
          </section>

          {/* Key Metrics */}
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 40, marginTop: 0 }}>
            <article className="card" style={{ padding: "18px 20px" }}>
              <span className="eyebrow">Total Tenders</span>
              <h2 style={{ fontSize: "2rem", margin: "8px 0 0", color: "var(--ink)" }}>{data.stats.total_tenders}</h2>
            </article>
            <article className="card" style={{ padding: "18px 20px" }}>
              <span className="eyebrow">Open for Bidding</span>
              <h2 style={{ fontSize: "2rem", margin: "8px 0 0", color: "var(--o2)" }}>{data.stats.open_tenders}</h2>
            </article>
            <article className="card" style={{ padding: "18px 20px" }}>
              <span className="eyebrow">Awarded / Done</span>
              <h2 style={{ fontSize: "2rem", margin: "8px 0 0", color: "#10b981" }}>
                {data.stats.awarded_tenders + data.stats.completed_tenders}
              </h2>
            </article>
            <article className="card" style={{ padding: "18px 20px" }}>
              <span className="eyebrow">Total Sealed Bids</span>
              <h2 style={{ fontSize: "2rem", margin: "8px 0 0", color: "var(--band)" }}>{data.stats.total_bids}</h2>
            </article>
            <article className="card" style={{ padding: "18px 20px" }}>
              <span className="eyebrow">Total ADA in Escrow</span>
              <h2 style={{ fontSize: "2rem", margin: "8px 0 0", color: "var(--o3)" }}>
                {data.stats.total_escrow_ada.toLocaleString()} ₳
              </h2>
            </article>
          </div>

          {/* On-Chain Audit Trail */}
          <section className="block" style={{ marginTop: 36 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
              <h2>Immutable On-Chain Event Log (Audit Trail)</h2>
              <span className="muted sm">Last 20 verified transactions</span>
            </div>
            {data.events.length === 0 ? (
              <p className="muted">No chain events recorded yet.</p>
            ) : (
              <div className="card" style={{ overflowX: "auto", padding: 0 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".82rem", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: "1.5px solid rgba(46,42,92,.1)", background: "rgba(46,42,92,.03)" }}>
                      <th style={{ padding: "12px 16px" }}>Event</th>
                      <th style={{ padding: "12px 16px" }}>Chain</th>
                      <th style={{ padding: "12px 16px" }}>Tender</th>
                      <th style={{ padding: "12px 16px" }}>Transaction Hash</th>
                      <th style={{ padding: "12px 16px" }}>Observed At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.events.map((e) => (
                      <tr key={e.id} style={{ borderBottom: "1px solid rgba(46,42,92,.06)" }}>
                        <td style={{ padding: "12px 16px", fontWeight: 700 }}>
                          <span className="pill2 approved" style={{ textTransform: "uppercase" }}>{e.event_type}</span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <b>{e.chain.toUpperCase()}</b>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {e.tender_id ? <Link href={`/tenders/${e.tender_id}`} className="link sm">Tender #{e.tender_id}</Link> : "—"}
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          {e.tx_hash ? (
                            <a
                              className="link sm"
                              href={`https://preprod.cardanoscan.io/transaction/${e.tx_hash}`}
                              target="_blank"
                              rel="noreferrer"
                              title={e.tx_hash}
                            >
                              {short(e.tx_hash)} ↗
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td style={{ padding: "12px 16px", color: "var(--muted)" }}>
                          {e.observed_at ? new Date(e.observed_at).toLocaleTimeString("en-GB", { dateStyle: "short", timeStyle: "medium" }) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Background Relayer Queue */}
          <section className="block" style={{ marginTop: 44 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
              <h2>Background Relayer Job Queue</h2>
              <span className="muted sm">Midnight ZK &rarr; Cardano Escrow Relayer</span>
            </div>
            {data.relay_jobs.length === 0 ? (
              <p className="muted">No jobs in the relay queue.</p>
            ) : (
              <div className="card" style={{ overflowX: "auto", padding: 0 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".82rem", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: "1.5px solid rgba(46,42,92,.1)", background: "rgba(46,42,92,.03)" }}>
                      <th style={{ padding: "12px 16px" }}>Job ID</th>
                      <th style={{ padding: "12px 16px" }}>Tender</th>
                      <th style={{ padding: "12px 16px" }}>Status</th>
                      <th style={{ padding: "12px 16px" }}>Attempts</th>
                      <th style={{ padding: "12px 16px" }}>Relay Tx Hash</th>
                      <th style={{ padding: "12px 16px" }}>Last Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.relay_jobs.map((j) => (
                      <tr key={j.id} style={{ borderBottom: "1px solid rgba(46,42,92,.06)" }}>
                        <td style={{ padding: "12px 16px" }}><code>#{j.id}</code></td>
                        <td style={{ padding: "12px 16px" }}>
                          <Link href={`/tenders/${j.tender_id}`} className="link sm">Tender #{j.tender_id}</Link>
                        </td>
                        <td style={{ padding: "12px 16px" }}>
                          <span className={`pill2 ${j.status === "done" ? "released" : j.status === "running" ? "approved" : ""}`}>
                            {j.status}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px" }}>{j.attempts}</td>
                        <td style={{ padding: "12px 16px" }}>{short(j.tx_hash)}</td>
                        <td style={{ padding: "12px 16px", color: "var(--muted)" }}>
                          {j.updated_at ? new Date(j.updated_at).toLocaleTimeString("en-GB", { dateStyle: "short", timeStyle: "medium" }) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
