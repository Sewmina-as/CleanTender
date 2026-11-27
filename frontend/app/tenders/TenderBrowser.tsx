"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {motion,useReducedMotion} from "framer-motion";
import UiIcon from "../components/UiIcon";
import { listTenders, type Tender } from "@/lib/api";
import {phaseOf} from "@/lib/tenderPresentation";
import { useAuth } from "@/lib/authContext";

const ada = (lovelace: number) => (lovelace / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 2 });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium" });


type View = "all" | "mine";

/** All published tenders for everyone; buyers (and admins) also get "My tenders", drafts included. */
export default function TenderBrowser({ initial, initialView }: { initial: Tender[]; initialView: View }) {
  const { user, isLoading } = useAuth();
  const canOwn = user?.role === "buyer";
  const reduce=useReducedMotion();
  const [view, setView] = useState<View>(initialView);
  const [mine, setMine] = useState<Tender[] | null>(null);
  const [mineOwner,setMineOwner]=useState<number|null>(null);
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    if (view !== "mine" || !user || !canOwn) return;
    setMine(null);
    setError("");
    let active=true;
    listTenders({ creatorId: user.id })
      .then(rows=>{if(active){setMine(rows);setMineOwner(user.id);}})
      .catch((e) => {if(active)setError(e instanceof Error ? e.message : "Could not load your tenders.");});
    return()=>{active=false;};
  }, [view, user, canOwn]);

  function choose(v: View) {
    setView(v);
    window.history.replaceState(null, "", v === "mine" ? "/tenders?view=mine" : "/tenders");
  }

  const showingMine = view === "mine" && canOwn;
  const source = showingMine ? (mineOwner===user?.id?mine:null) : initial;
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
        <div className="market-grid">
          {list.map((t) => (
            <motion.article key={t.id} className="market-card" initial={reduce?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22}}>
              <span className={`dash-status status-${phaseOf(t,Date.now())}`}>{phaseOf(t,Date.now())==="waiting"?"Awaiting outcome":phaseOf(t,Date.now())}</span>
              <h3 style={{ margin: "10px 0 6px" }}>
                <Link href={`/tenders/${t.id}`}>{t.title}</Link>
              </h3>
              <p style={{ marginBottom: 12 }}>{t.description || "No description"}</p>
              <p><b>{ada(t.budget_lovelace)} ADA</b> · {t.category}</p>
              <p className="muted sm">Bids close {day(t.bidding_end)} · reveal ends {day(t.reveal_end)}</p>
              <Link className="market-action" href={`/tenders/${t.id}`}>{showingMine&&t.status==="draft"?"Manage draft":"View opportunity"}<UiIcon name="arrow"/></Link>
            </motion.article>
          ))}
        </div>
      )}
    </>
  );
}
