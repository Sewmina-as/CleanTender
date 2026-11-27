"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {useAuth} from "@/lib/authContext";

import { API_URL, getTender, listBids, listDocuments, listMilestones, downloadDocument, type Tender, type Milestone, type Bid, type TenderDocument, request } from "@/lib/api";

import BidForm from "./BidForm";
import MilestonesList from "./MilestonesList";
import PublishForm from "./PublishForm";
import RevealForm from "./RevealForm";
import MidnightBidPanel from "./MidnightBidPanel";
import CancelPanel from "./CancelPanel";
import DraftEditor from "./DraftEditor";
import PageHeader from "../../components/PageHeader";
import SiteHeader from "../../components/SiteHeader";

type ChainConfig = {
  winner_source: "database" | "midnight";
  placeholders_allowed: boolean;
  auto_open?: boolean;
  midnight_web_bidding?: boolean;
  midnight_cutoff_minutes?: number;
};

async function getChainConfig(): Promise<ChainConfig> {
  const res = await fetch(`${API_URL}/config/chain`, {cache:"no-store"});
  if(!res.ok)throw new Error("Chain configuration unavailable");
  return res.json();
}

const STEPS = ["draft", "open", "reveal", "awarded", "completed"] as const;
const HINT: Record<string, string> = {
  draft: "Not published yet. Lock the escrow and deploy the sealed-bid contract to open bidding.",
  open: "Bidding is open. Vendors submit sealed bids that nobody can read.",
  reveal: "Bidding has closed. Vendors are revealing their prices.",
  awarded: "A winner was chosen. Milestone payments are released from the escrow.",
  completed: "All milestones have been paid.",
  cancelled: "This tender was cancelled.",
};

const ada = (n: number) => (n / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 2 });
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const short = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;
const kb = (n: number) => `${Math.max(1, Math.round(n / 1024))} KB`;

type RecordedEvent = { id: number; event_type: string; chain: string; tx_hash: string | null; observed_at: string };
type Detail = {tender:Tender;milestones:Milestone[];bids:Bid[];docs:TenderDocument[];chain:ChainConfig;events:RecordedEvent[]};
export default function TenderPage(){
  const params=useParams<{id:string}>();
  const tenderId=Number(params.id);
  const {isLoading,user}=useAuth();
  const [data,setData]=useState<Detail|null>(null);
  const [error,setError]=useState("");
  const [downloadError,setDownloadError]=useState("");
  useEffect(()=>{
    if(isLoading)return;
    let alive=true, running=false;
    setData(null);setError("");
    async function refresh(){
      if(running)return;running=true;
      try{
        if(!Number.isSafeInteger(tenderId)||tenderId<=0)throw new Error("Invalid tender ID");
        const tender=await getTender(tenderId);
        const [milestones,bids,docs,chain,events]=await Promise.all([listMilestones(tenderId),listBids(tenderId),listDocuments(tenderId),getChainConfig(),request<RecordedEvent[]>(`/tenders/${tenderId}/events`)]);
        if(alive){setData({tender,milestones,bids,docs,chain,events});setError("");}
      }catch(e){if(alive){setData(null);setError(e instanceof Error?e.message:"Unable to load tender");}}
      finally{running=false;}
    }
    const tick=()=>{void refresh();};tick();const timer=setInterval(tick,10000);window.addEventListener("cleantender:refresh-tender",tick);
    return ()=>{alive=false;clearInterval(timer);window.removeEventListener("cleantender:refresh-tender",tick);};
  },[tenderId,isLoading,user?.id]);
  if(!data || isLoading)return <><SiteHeader/><main className="container page"><PageHeader title="Tender details" intro={error||"Loading tender…"}/>{error&&<button className="btn" onClick={()=>window.dispatchEvent(new Event("cleantender:refresh-tender"))}>Retry</button>}</main></>;
  if(data.tender.status==="draft"&&!(user?.role==="admin"||user?.id===data.tender.creator_id))return <><SiteHeader/><main className="container page"><p className="err">This draft is private.</p></main></>;
  const {tender,milestones,bids,docs,chain,events}=data;
  const onMidnight = chain.winner_source === "midnight";
  // Midnight mode with website bidding: vendors seal in the browser, the platform records on Midnight.
  const webMidnight = onMidnight && Boolean(chain.midnight_web_bidding);
  const cutoff = chain.midnight_cutoff_minutes ?? 10;

  const step = STEPS.indexOf(tender.status as (typeof STEPS)[number]);

  // The worker updates the status every few seconds, so go by the deadlines themselves.
  const now = Date.now();
  const biddingClosed = now >= new Date(tender.bidding_end).getTime();
  const revealClosed = now >= new Date(tender.reveal_end).getTime();
  const canBid = tender.status === "open" && !biddingClosed;
  const canReveal = ["open", "reveal"].includes(tender.status) && biddingClosed && !revealClosed;
  const awaitingWinner = tender.status === "reveal" && revealClosed;
  // The API also enforces this boundary; never show stored prices during bidding.
  const publicBids = bids.map(b => ({...b, revealed_amount: biddingClosed ? b.revealed_amount : null}));
  const revealedCount = publicBids.filter((b) => b.revealed_amount != null).length;
  const isVendor = user?.role === "vendor";

  return (
    <>
    <SiteHeader />
    <main className="container page">
      <PageHeader
        back={{ href: "/tenders", label: "Tenders" }}
        eyebrow={tender.category}
        title={tender.title}
        intro={tender.description || "No description."}
      />

      {tender.status === "cancelled" ? (
        <p className="err" role="status">Cancelled</p>
      ) : (
        <ol className="stepper" aria-label="Tender progress">
          {STEPS.map((s, i) => (
            <li key={s} className={i < step ? "done" : i === step ? "now" : ""} aria-current={i === step ? "step" : undefined}>
              {s}
            </li>
          ))}
        </ol>
      )}
      <p className="muted">{HINT[tender.status]}</p>
      {onMidnight && ["open", "reveal"].includes(tender.status) && (
        <p className="muted sm">Bids for this tender live on Midnight. The list below refreshes from the ledger every couple of minutes.</p>
      )}


      {tender.status === "draft" && <DraftEditor tender={tender} milestones={milestones} />}
      {tender.status === "draft" && (
        <PublishForm tenderId={tenderId} creatorId={tender.creator_id} requireChainIds={!chain.placeholders_allowed} autoOpen={Boolean(chain.auto_open)} />
      )}
      {user?.role === "vendor" && onMidnight && !webMidnight && tender.midnight_contract && (canBid || canReveal) && (
        <MidnightBidPanel
          contract={tender.midnight_contract}
          phase={canBid ? "bidding" : "reveal"}
          closesAt={canBid ? tender.bidding_end : tender.reveal_end}
        />
      )}
      {["open", "reveal"].includes(tender.status) && (
        <CancelPanel tenderId={tenderId} status={tender.status} creatorId={tender.creator_id} />
      )}
      {isVendor && (!onMidnight || webMidnight) && canBid && (
        <BidForm key={`${user?.id}:${tenderId}`} tenderId={tenderId} midnight={webMidnight} biddingEnd={tender.bidding_end} cutoffMinutes={cutoff} minimumBid={tender.minimum_bid_lovelace ?? 1} budget={tender.budget_lovelace} />
      )}
      {isVendor && (!onMidnight || webMidnight) && canReveal && (
        <RevealForm key={`${user?.id}:${tenderId}`} tenderId={tenderId} revealEnd={tender.reveal_end} midnight={webMidnight} cutoffMinutes={cutoff} />
      )}
      {(canReveal || awaitingWinner) && (
        <p className="muted" role="status" style={{ marginTop: 16 }}>
          Reveal progress: <b>{revealedCount}</b> of <b>{bids.length}</b> sealed bids revealed.
          {awaitingWinner &&
            (revealedCount > 0
              ? " The reveal period has ended. Selecting the lowest valid bid and recording it on Cardano…"
              : " The local index currently contains no revealed bids. Waiting for final Midnight verification.")}
        </p>
      )}
      <div className="facts">
        <div><span className="eyebrow">Budget</span><b>{ada(tender.budget_lovelace)} ADA</b></div>
        <div><span className="eyebrow">Bidding closes</span><b>{when(tender.bidding_end)}</b></div>
        <div><span className="eyebrow">Reveal ends</span><b>{when(tender.reveal_end)}</b></div>
        {tender.winning_bid != null && <div><span className="eyebrow">Winning bid</span><b>{ada(tender.winning_bid)} ADA</b></div>}
      </div>

      {(tender.escrow_tx || tender.midnight_contract) && (
        <section className="block">
          <h2>On-chain record</h2>
          {tender.escrow_tx && (
            <p>
              Cardano escrow:{" "}
              <a className="link" href={`https://preprod.cardanoscan.io/transaction/${tender.escrow_tx}`} target="_blank" rel="noreferrer">
                {short(tender.escrow_tx)}
              </a>
            </p>
          )}
          {tender.midnight_contract && <p>Midnight contract: <code>{short(tender.midnight_contract)}</code></p>}
          {tender.winner_payout_key && <p>Winner payout key: <code>{short(tender.winner_payout_key)}</code></p>}
        </section>
      )}

      {tender.assigned_auditor_id != null && <p className="muted sm">Independent auditor assigned: account #{tender.assigned_auditor_id}</p>}
      <MilestonesList
        tenderId={tenderId}
        initialMilestones={milestones}
        tenderStatus={tender.status}
        budgetLovelace={tender.winning_bid ?? tender.budget_lovelace}
        escrowVersion={tender.escrow_version ?? 1}
        creatorId={tender.creator_id}
        demoMode={chain.placeholders_allowed}
      />

      <section className="block">
        <h2>Transaction timeline</h2>
        <p className="muted sm">Recorded activity is refreshed automatically. Cardano transaction links allow independent testnet verification.</p>
        {events.length === 0 ? <p className="muted">No recorded events yet.</p> : <ol className="ct-timeline">{events.map(event => <li key={event.id}>
          <div><b>{event.event_type.replaceAll("_", " ")}</b><small>{event.chain} · {when(event.observed_at)}</small></div>
          {event.tx_hash && event.chain === "cardano" && <a className="link" href={`https://preprod.cardanoscan.io/transaction/${event.tx_hash}`} target="_blank" rel="noreferrer">{short(event.tx_hash)} ↗</a>}
        </li>)}</ol>}
      </section>
      <section className="block">
        <h2>Bids</h2>
        <p className="muted sm">Prices stay hidden until the reveal. Each bidder appears only as an anonymous key.</p>
        {bids.length === 0 ? (
          <p className="muted">No bids yet.</p>
        ) : (
          <ul className="list">
            {publicBids.map((b) => (
              <li key={b.bidder_key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: "1.1rem" }}>{b.revealed_amount != null ? "🔓" : "🔒"}</span>
                  <div>
                    <code title={b.bidder_key}>{short(b.bidder_key)}</code>
                    <small className="muted sm" style={{ display: "block" }}>
                      Commitment: {short(b.commitment)}
                    </small>
                  </div>
                </div>
                <span className={`pill2 ${b.revealed_amount != null ? "approved" : ""}`}>
                  {b.revealed_amount != null ? `ADA ${ada(b.revealed_amount)}` : "SEALED"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="block">
        <h2>Documents</h2>{downloadError&&<p className="err" role="alert">{downloadError}</p>}
        {docs.length === 0 ? (
          <p className="muted">No documents.</p>
        ) : (
          <ul className="list">
            {docs.map((d) => (
              <li key={d.id}>
                <button className="link" onClick={()=>{setDownloadError("");downloadDocument(d.id,d.filename).catch(e=>setDownloadError(e.message));}}>{d.filename}</button>
                <span className="muted sm">{kb(d.size_bytes)} · SHA-256 <code>{d.sha256.slice(0, 12)}…</code></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
    </>
  );
}
