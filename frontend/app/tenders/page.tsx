import Link from "next/link";
import { listTenders, type Tender } from "@/lib/api";
import PageHeader from "../components/PageHeader";
import SiteHeader from "../components/SiteHeader";

import TenderBrowser from "./TenderBrowser";

export default async function TendersPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  let tenders: Tender[] = [];
  let error = "";
  try {
    tenders = await listTenders();
  } catch (e) {
    error = e instanceof Error ? e.message : "Could not reach the API";
  }

  return (
    <>
    <SiteHeader />
    <main className="container page">
      <PageHeader
        eyebrow="Procurement"
        title="Tenders"
        intro="Sealed-bid tenders, from bidding to milestone payments."
        actions={<Link className="btn btn-sm" href="/tenders/new">New tender</Link>}
      />

      {error && (
        <p role="alert" className="err" style={{ marginTop: 24 }}>
          Could not load tenders: {error}. Is the backend running at http://localhost:8000?
        </p>
      )}
      {!error && <TenderBrowser initial={tenders} initialView={view === "mine" ? "mine" : "all"} />}
    </main>
    </>
  );
}
