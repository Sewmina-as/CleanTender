"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import PageHeader from "../components/PageHeader";
import { listTenders, type Tender } from "@/lib/api";

const ada = (value: number) => (value / 1e6).toLocaleString(undefined, { maximumFractionDigits: 6 });

/** Public, read-only record of published awards; no demo figures or private drafts. */
export default function TransparencyPage() {
  const [rows, setRows] = useState<Tender[] | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setError("");
    Promise.all([listTenders({status:"awarded"}), listTenders({status:"completed"})])
      .then(([awarded, completed]) => { if (active) setRows([...awarded, ...completed]); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Could not load public awards."); });
    return () => { active = false; };
  }, [revision]);
  const verified = (rows ?? []).filter(t => t.winning_bid != null);
  const savings = verified.reduce((sum, t) => sum + t.budget_lovelace - (t.winning_bid ?? 0), 0);
  return <><SiteHeader/><main className="container page">
    <PageHeader eyebrow="PUBLIC RECORD · TESTNET" title="Procurement transparency" intro="Explore published awards, budget differences and the associated on-chain records. Every figure below comes from the application database."/>
    <button className="dash-secondary" onClick={() => setRevision(v => v + 1)}>Refresh records</button>
    {error && <p className="err" role="alert">{error} {rows && "Previous results may be stale."}</p>}
    {!rows && !error && <p role="status">Loading published awards…</p>}
    {rows && <><div className="dash-stats" style={{marginTop:20}}>
      <div className="card" style={{padding:20}}><small>Loaded awards</small><h2>{rows.length}</h2></div>
      <div className="card" style={{padding:20}}><small>Completed</small><h2>{rows.filter(t=>t.status==="completed").length}</h2></div>
      <div className="card" style={{padding:20}}><small>Budget difference (not refund confirmation)</small><h2>{ada(savings)} ADA</h2></div>
    </div><p className="muted sm">Up to 200 records per status. Database entries are not independent cryptographic proofs; inspect the transaction links and milestone history for verification.</p>
    {rows.length ? <div className="dash-table-wrap"><table className="dash-table"><thead><tr><th>Tender</th><th>Budget</th><th>Winning bid</th><th>Status</th><th>Escrow</th></tr></thead><tbody>{rows.map(t=><tr key={t.id}>
      <td><Link className="dash-link" href={`/tenders/${t.id}`}>{t.title}</Link></td><td>{ada(t.budget_lovelace)} ADA</td><td>{t.winning_bid==null?"—":`${ada(t.winning_bid)} ADA`}</td><td>{t.status}</td>
      <td>{t.escrow_tx?<a className="dash-link" target="_blank" rel="noreferrer" href={`https://preprod.cardanoscan.io/transaction/${t.escrow_tx}`}>Inspect ↗</a>:"—"}</td>
    </tr>)}</tbody></table></div>:<p className="callout info">No published awards yet. Once a tender is awarded it will appear here.</p>}</>}
    <footer className="dash-footer">CleanTender by Horosyx · Team Horous · Testnet prototype</footer>
  </main></>;
}
