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
  creator_id?: number | null;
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
  const token = typeof window !== "undefined" ? localStorage.getItem("cleantender_token") : null;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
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

export const listTenders = (filters: { creatorId?: number } = {}) =>
  request<Tender[]>(filters.creatorId ? `/tenders?creator_id=${filters.creatorId}&limit=200` : "/tenders?limit=200");
export const getTender = (id: number) => request<Tender>(`/tenders/${id}`);
export const listMilestones = (id: number) => request<Milestone[]>(`/tenders/${id}/milestones`);
export const listBids = (id: number) => request<Bid[]>(`/tenders/${id}/bids`);
export const listDocuments = (id: number) => request<TenderDocument[]>(`/tenders/${id}/documents`);
export const createTender = (data: NewTender) =>
  request<Tender>("/tenders", { method: "POST", body: JSON.stringify(data) });
export const publishTender = (id: number, escrow_tx?: string, midnight_contract?: string) =>
  request<Tender>(`/tenders/${id}/publish`, {
    method: "POST",
    body: JSON.stringify({ escrow_tx, midnight_contract }),
  });

export type AdminOverview = {
  health: {
    database: string;
    cardano_preprod: string;
    midnight_indexer: string;
    worker_interval_sec: number;
  };
  stats: {
    total_tenders: number;
    open_tenders: number;
    awarded_tenders: number;
    completed_tenders: number;
    total_bids: number;
    total_escrow_ada: number;
  };
  relay_jobs: {
    id: number;
    tender_id: number;
    status: string;
    attempts: number;
    last_error: string | null;
    tx_hash: string | null;
    updated_at: string | null;
  }[];
  events: {
    id: number;
    chain: string;
    event_type: string;
    tender_id: number | null;
    tx_hash: string | null;
    payload: Record<string, unknown>;
    observed_at: string | null;
  }[];
  users: {
    id: number;
    email: string;
    full_name: string;
    role: string;
    organization: string | null;
    created_at: string | null;
  }[];
};

export const getAdminOverview = () => request<AdminOverview>("/admin/overview");

export type NewBid = {
  bidder_key: string;
  commitment?: string;
  bid_amount?: number;
};

export const submitBid = (tenderId: number, data: NewBid) =>
  request<Bid>(`/tenders/${tenderId}/bids`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const approveMilestone = (tenderId: number, position: number) =>
  request<Milestone>(`/tenders/${tenderId}/milestones/${position}/approve`, {
    method: "POST",
  });

export const releaseMilestone = (tenderId: number, position: number, release_tx: string) =>
  request<Milestone>(`/tenders/${tenderId}/milestones/${position}/released`, {
    method: "POST",
    body: JSON.stringify({ release_tx }),
  });
