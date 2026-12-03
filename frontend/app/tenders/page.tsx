<<<<<<< HEAD
import Link from "next/link";
import { listTenders, type Tender } from "@/lib/api";

const ada = (lovelace: number) =>
  (lovelace / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 2 });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium" });

export default async function TendersPage() {
  let tenders: Tender[] = [];
  let error = "";
  try {
    tenders = await listTenders();
  } catch (e) {
    error = e instanceof Error ? e.message : "Could not reach the API";
  }

  return (
    <main className="container" style={{ paddingTop: 120, paddingBottom: 80 }}>
      <Link href="/" className="link">← Home</Link>
      <h1 style={{ margin: "16px 0 16px" }}>Tenders</h1>
      <Link className="btn btn-sm" href="/tenders/new">New tender</Link>

      {error && (
        <p role="alert" className="err" style={{ marginTop: 24 }}>
          Could not load tenders: {error}. Is the backend running at http://localhost:8000?
        </p>
      )}
      {!error && tenders.length === 0 && <p className="muted" style={{ marginTop: 24 }}>No tenders yet.</p>}

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", marginTop: 32 }}>
        {tenders.map((t) => (
          <article key={t.id} className="card svc" style={{ margin: 0 }}>
            <span className="eyebrow">{t.status}</span>
            <h3 style={{ margin: "10px 0 6px" }}>
              <Link href={`/tenders/${t.id}`}>{t.title}</Link>
            </h3>
            <p style={{ marginBottom: 12 }}>{t.description || "No description"}</p>
            <p><b>{ada(t.budget_lovelace)} ADA</b> · {t.category}</p>
            <p className="muted sm">Bids close {day(t.bidding_end)} · reveal ends {day(t.reveal_end)}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
=======
import PageHeader from '../components/PageHeader';
import SiteHeader from '../components/SiteHeader';
import TenderBrowser from './TenderBrowser';
export default async function TendersPage({searchParams}:{searchParams:Promise<{view?:string}>}){const {view}=await searchParams;return <><SiteHeader/><main className="container page"><PageHeader eyebrow="PROCUREMENT MARKETPLACE" title="Explore opportunities." intro="Search published procurement records, follow the current phase and find work that matches your business."/><TenderBrowser initialView={view==='mine'?'mine':'all'}/></main></>}
>>>>>>> fix-backend
