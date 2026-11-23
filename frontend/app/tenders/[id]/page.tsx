import { notFound } from "next/navigation";
import { API_URL, getTender, listBids, listDocuments, listMilestones } from "@/lib/api";
import AutoRefresh from "./AutoRefresh";
import BidForm from "./BidForm";
import MilestonesList from "./MilestonesList";
import PublishForm from "./PublishForm";
import RevealForm from "./RevealForm";
import MidnightBidPanel from "./MidnightBidPanel";
import PageHeader from "../../components/PageHeader";
import SiteHeader from "../../components/SiteHeader";

type ChainConfig = { winner_source: "database" | "midnight"; placeholders_allowed: boolean; auto_open?: boolean };

async function getChainConfig(): Promise<ChainConfig> {
  try {
    const res = await fetch(`${API_URL}/config/chain`, { cache: "no-store" });
    if (res.ok) return (await res.json()) as ChainConfig;
  } catch {
    /* older backend: fall through */
  }
  return { winner_source: "database", placeholders_allowed: true };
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

export default async function TenderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tenderId = Number(id);
  if (!Number.isInteger(tenderId)) notFound();

  const tender = await getTender(tenderId).catch(() => null);
  if (!tender) notFound();

  const [milestones, bids, docs, chain] = await Promise.all([
    listMilestones(tenderId).catch(() => []),
    listBids(tenderId).catch(() => []),
    listDocuments(tenderId).catch(() => []),
    getChainConfig(),
  ]);
  const onMidnight = chain.winner_source === "midnight";

  const step = STEPS.indexOf(tender.status as (typeof STEPS)[number]);

  // The worker updates the status every few seconds, so go by the deadlines themselves.
  const now = Date.now();
  const biddingClosed = now >= new Date(tender.bidding_end).getTime();
  const revealClosed = now >= new Date(tender.reveal_end).getTime();
  const canBid = tender.status === "open" && !biddingClosed;
  const canReveal = ["open", "reveal"].includes(tender.status) && biddingClosed && !revealClosed;
  const awaitingWinner = tender.status === "reveal" && revealClosed;
  const revealedCount = bids.filter((b) => b.revealed_amount != null).length;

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

      {["open", "reveal", "awarded"].includes(tender.status) && <AutoRefresh />}
      {tender.status === "draft" && (
        <PublishForm tenderId={tenderId} creatorId={tender.creator_id} requireChainIds={!chain.placeholders_allowed} autoOpen={Boolean(chain.auto_open)} />
      )}
      {onMidnight && tender.midnight_contract && (canBid || canReveal) && (
        <MidnightBidPanel
          contract={tender.midnight_contract}
          phase={canBid ? "bidding" : "reveal"}
          closesAt={canBid ? tender.bidding_end : tender.reveal_end}
        />
      )}
      {!onMidnight && canBid && <BidForm tenderId={tenderId} />}
      {!onMidnight && canReveal && <RevealForm tenderId={tenderId} revealEnd={tender.reveal_end} />}
      {(canReveal || awaitingWinner) && (
        <p className="muted" role="status" style={{ marginTop: 16 }}>
          Reveal progress: <b>{revealedCount}</b> of <b>{bids.length}</b> sealed bids revealed.
          {awaitingWinner &&
            (revealedCount > 0
              ? " The reveal period has ended. Selecting the lowest valid bid and recording it on Cardano…"
              : " The reveal period has ended with no revealed bids, so there is no winner.")}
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

      <MilestonesList
        tenderId={tenderId}
        initialMilestones={milestones}
        tenderStatus={tender.status}
        budgetLovelace={tender.budget_lovelace}
        creatorId={tender.creator_id}
        demoMode={chain.placeholders_allowed}
      />

      <section className="block">
        <h2>Bids</h2>
        <p className="muted sm">Prices stay hidden until the reveal. Each bidder appears only as an anonymous key.</p>
        {bids.length === 0 ? (
          <p className="muted">No bids yet.</p>
        ) : (
          <ul className="list">
            {bids.map((b) => (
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
        <h2>Documents</h2>
        {docs.length === 0 ? (
          <p className="muted">No documents.</p>
        ) : (
          <ul className="list">
            {docs.map((d) => (
              <li key={d.id}>
                <a className="link" href={`${API_URL}/documents/${d.id}/download`}>{d.filename}</a>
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
