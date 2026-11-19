export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type TenderStatus = "draft" | "open" | "reveal" | "awarded" | "completed" | "cancelled";

export type Tender = {
  id: number;
  title: string;
  description: string;
  category: string;
  budget_lovelace: number;
  bidding_end: string;
  reveal_end: string;
  status: TenderStatus;
  escrow_tx?: string | null;
  midnight_contract?: string | null;
  winner_payout_key?: string | null;
  winning_bid?: number | null;
};

export type Milestone = {
  position: number;
  amount_lovelace: number;
  status: "pending" | "approved" | "released";
  release_tx?: string | null;
};

export type Bid = {
  bidder_key: string;
  commitment: string;
  revealed_amount?: number | null;
};

export type TenderDocument = {
  id: number;
  filename: string;
  size_bytes: number;
  sha256: string;
};

export type NewTender = {
  title: string;
  description: string;
  category: string;
  budget_lovelace: number;
  bidding_end: string;
  reveal_end: string;
  milestones: { amount_lovelace: number }[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      message = body?.error?.message ?? body?.detail ?? message;
    } catch {}
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }
  return res.json() as Promise<T>;
}

export const listTenders = () => request<Tender[]>("/tenders");
export const getTender = (id: number) => request<Tender>(`/tenders/${id}`);
export const listMilestones = (id: number) => request<Milestone[]>(`/tenders/${id}/milestones`);
export const listBids = (id: number) => request<Bid[]>(`/tenders/${id}/bids`);
export const listDocuments = (id: number) => request<TenderDocument[]>(`/tenders/${id}/documents`);
export const createTender = (data: NewTender) =>
  request<Tender>("/tenders", { method: "POST", body: JSON.stringify(data) });
<<<<<<< Updated upstream
=======

export const publishTender = (id: number, escrow_tx: string, midnight_contract: string) =>
  request<Tender>(`/tenders/${id}/publish`, {
    method: "POST",
    body: JSON.stringify({ escrow_tx, midnight_contract }),
  });
>>>>>>> Stashed changes
