import Link from "next/link";
import { notFound } from "next/navigation";
import { API_URL, getTender, listBids, listDocuments, listMilestones } from "@/lib/api";
<<<<<<< Updated upstream
=======
import AutoRefresh from "./AutoRefresh";
import PublishForm from "./PublishForm";
>>>>>>> Stashed changes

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

  const [milestones, bids, docs] = await Promise.all([
    listMilestones(tenderId).catch(() => []),
    listBids(tenderId).catch(() => []),
    listDocuments(tenderId).catch(() => []),
  ]);

  const step = STEPS.indexOf(tender.status as (typeof STEPS)[number]);

  return (
    <main className="container" style={{ paddingTop: 120, paddingBottom: 80 }}>
      <Link href="/tenders" className="link">← Tenders</Link>
      <span className="eyebrow" style={{ display: "block", marginTop: 20 }}>{tender.category}</span>
      <h1 style={{ margin: "6px 0 10px" }}>{tender.title}</h1>
      <p className="muted" style={{ maxWidth: 640 }}>{tender.description || "No description."}</p>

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

<<<<<<< Updated upstream
=======
      {["open", "reveal", "awarded"].includes(tender.status) && <AutoRefresh />}
      {tender.status === "draft" && <PublishForm tenderId={tenderId} />}

>>>>>>> Stashed changes
      <div className="facts">
        <div><span className="eyebrow">Budget</span><b>{ada(tender.budget_lovelace)} ADA</b></div>
        <div><span className="eyebrow">Bidding closes</span><b>{when(tender.bidding_end)}</b></div>
        <div><span className="eyebrow">Reveal ends</span><b>{when(tender.reveal_end)}</b></div>
        {tender.winning_bid != null && <div><span className="eyebrow">Winning bid</span><b>{tender.winning_bid}</b></div>}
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

      <section className="block">
        <h2>Milestones</h2>
        {milestones.length === 0 ? (
          <p className="muted">None defined.</p>
        ) : (
          <ul className="list">
            {milestones.map((m) => (
              <li key={m.position}>
                <span>{m.position + 1}. {ada(m.amount_lovelace)} ADA</span>
                <span className={`pill2 ${m.status}`}>{m.status}</span>
                {m.release_tx && (
                  <a className="link sm" href={`https://preprod.cardanoscan.io/transaction/${m.release_tx}`} target="_blank" rel="noreferrer">
                    payment
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="block">
        <h2>Bids</h2>
        <p className="muted sm">Prices stay hidden until the reveal. Each bidder appears only as an anonymous key.</p>
        {bids.length === 0 ? (
          <p className="muted">No bids yet.</p>
        ) : (
          <ul className="list">
            {bids.map((b) => (
              <li key={b.bidder_key}>
                <code>{short(b.bidder_key)}</code>
                <span>{b.revealed_amount != null ? `revealed: ${b.revealed_amount}` : "sealed"}</span>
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
  );
}
