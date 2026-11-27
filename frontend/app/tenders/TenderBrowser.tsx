"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { listTenders, type Tender } from "@/lib/api";
import { useAuth } from "@/lib/authContext";

const ada = (lovelace: number) => (lovelace / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 2 });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium" });
const tone = (s: string) =>
  s === "open" || s === "reveal" ? "approved" : s === "awarded" || s === "completed" ? "released" : "";

type View = "all" | "mine";

/** All published tenders for everyone; buyers (and admins) also get "My tenders", drafts included. */
export default function TenderBrowser({ initial, initialView }: { initial: Tender[]; initialView: View }) {
  const { user, isLoading } = useAuth();
  const canOwn = user?.role === "buyer" || user?.role === "admin";
  const [view, setView] = useState<View>(initialView);
  const [mine, setMine] = useState<Tender[] | null>(null);
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    if (view !== "mine" || !user || !canOwn) return;
    setMine(null);
    setError("");
    listTenders({ creatorId: user.id })
      .then(setMine)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load your tenders."));
  }, [view, user, canOwn]);

  function choose(v: View) {
    setView(v);
    window.history.replaceState(null, "", v === "mine" ? "/tenders?view=mine" : "/tenders");
  }

  const showingMine = view === "mine" && canOwn;
  const source = showingMine ? mine : initial;
  const list=source?.filter(t=>(status==="all"||t.status===status)&&`${t.title} ${t.description} ${t.category}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      {canOwn && <div className="browser-actions"><Link className="btn btn-sm" href="/tenders/new">+ New tender</Link></div>}
      {canOwn && (
        <div className="tabs" role="tablist" aria-label="Which tenders">
          <button type="button" role="tab" aria-selected={!showingMine} className={!showingMine ? "on" : ""} onClick={() => choose("all")}>
            All tenders <span>{initial.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={showingMine} className={showingMine ? "on" : ""} onClick={() => choose("mine")}>
            My tenders {mine && <span>{mine.length}</span>}
          </button>
        </div>
      )}

      {view === "mine" && !isLoading && !canOwn && (
        <div className="callout info">
          {user ? "Only buyers create tenders, so there is no “My tenders” list for this account." : <><a className="link" href="/login">Sign in</a> as a buyer to see your own tenders.</>}
        </div>
      )}

      <div className="browser-filters"><input aria-label="Search tenders" placeholder="Search tenders or categories" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}>{["all","draft","open","reveal","awarded","completed","cancelled"].map(s=><option key={s}>{s}</option>)}</select></div>
      {error && <p role="alert" className="err" style={{ marginTop: 24 }}>{error}</p>}
      {showingMine && mine === null && !error && <p className="muted" style={{ marginTop: 24 }}>Loading your tenders…</p>}
      {list && list.length === 0 && (
        <div className="empty">
          {(query||status!=="all") ? <p>No matching tenders.</p> : showingMine ? (
            <>
              <p>You have not created any tenders yet.</p>
              <Link className="btn btn-sm" href="/tenders/new">Create your first tender</Link>
            </>
          ) : (
            <p>No published tenders yet.</p>
          )}
        </div>
      )}

      {list && list.length > 0 && (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", marginTop: 28 }}>
          {list.map((t) => (
            <article key={t.id} className="card svc" style={{ margin: 0 }}>
              <span className={`pill2 ${tone(t.status)}`}>{t.status}</span>
              <h3 style={{ margin: "10px 0 6px" }}>
                <Link href={`/tenders/${t.id}`}>{t.title}</Link>
              </h3>
              <p style={{ marginBottom: 12 }}>{t.description || "No description"}</p>
              <p><b>{ada(t.budget_lovelace)} ADA</b> · {t.category}</p>
              <p className="muted sm">Bids close {day(t.bidding_end)} · reveal ends {day(t.reveal_end)}</p>
              {showingMine && t.status === "draft" && (
                <p className="sm" style={{ marginTop: 8 }}><Link className="link" href={`/tenders/${t.id}`}>Open bidding →</Link></p>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
