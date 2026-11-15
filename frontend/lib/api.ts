export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Tender = {
  id: number;
  title: string;
  description: string;
  category: string;
  budget_lovelace: number;
  bidding_end: string;
  reveal_end: string;
  status: "draft" | "open" | "reveal" | "awarded" | "completed" | "cancelled";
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
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const listTenders = () => request<Tender[]>("/tenders");
export const getTender = (id: number) => request<Tender>(`/tenders/${id}`);

export type NewTender = {
  title: string;
  description: string;
  category: string;
  budget_lovelace: number;
  bidding_end: string;
  reveal_end: string;
  milestones: { amount_lovelace: number }[];
};

export const createTender = (data: NewTender) =>
  request<Tender>("/tenders", { method: "POST", body: JSON.stringify(data) });