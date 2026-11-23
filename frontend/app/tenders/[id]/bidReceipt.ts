// Sealed-bid helpers shared by BidForm and RevealForm.
//
// The vendor's SECRET never leaves the browser until the reveal. From it we derive:
//   bidderKey  = sha256("cleantender:key:" + secret)                    (public)
//   commitment = sha256("cleantender:bid:" + secret + ":" + lovelace)   (public)
// The backend recomputes both at reveal (app/services/bid_commitments.py), so the two must match.

export type BidReceipt = {
  version: 2;
  tenderId: number;
  secret: string;
  bidderKey: string;
  commitment: string;
  amountLovelace: number;
  amountAda: string;
  placedAt: string;
};

const storageKey = (tenderId: number) => `cleantender:bid-receipt:${tenderId}`;

export function randomSecret(): string {
  const bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  return toHex(bytes);
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function sha256Hex(text: string): Promise<string> {
  const hash = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return toHex(new Uint8Array(hash));
}

export const bidderKeyFor = (secret: string) => sha256Hex(`cleantender:key:${secret.toLowerCase()}`);
export const commitmentFor = (secret: string, lovelace: number) =>
  sha256Hex(`cleantender:bid:${secret.toLowerCase()}:${lovelace}`);

export function adaToLovelace(ada: string): number | null {
  const n = parseFloat(ada.trim());
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 1_000_000);
}

export function saveReceipt(receipt: BidReceipt): boolean {
  try {
    window.localStorage.setItem(storageKey(receipt.tenderId), JSON.stringify(receipt));
    return true;
  } catch {
    return false;
  }
}

export function loadReceipt(tenderId: number): BidReceipt | null {
  try {
    const raw = window.localStorage.getItem(storageKey(tenderId));
    if (!raw) return null;
    const r = JSON.parse(raw) as BidReceipt;
    return r && r.version === 2 && r.tenderId === tenderId && r.secret ? r : null;
  } catch {
    return null;
  }
}

export function parseReceipt(text: string, tenderId: number): BidReceipt | null {
  try {
    const r = JSON.parse(text) as BidReceipt;
    if (r?.version !== 2 || r.tenderId !== tenderId || !/^[0-9a-f]{64}$/i.test(r.secret)) return null;
    return r;
  } catch {
    return null;
  }
}

export function downloadReceipt(receipt: BidReceipt) {
  const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cleantender-bid-${receipt.tenderId}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** API errors look like {"error": {"code", "message"}}. */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  let token: string | null = null;
  try {
    token = window.localStorage.getItem("cleantender_token");
  } catch {
    /* storage blocked */
  }
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.error?.message ?? `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

const BECH32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

/**
 * Payment key hash (56 hex) from a bech32 Cardano address (addr / addr_test).
 * Returns null for script addresses or anything that does not decode.
 */
export function paymentKeyHash(address: string | null | undefined): string | null {
  if (!address) return null;
  const a = address.toLowerCase();
  const sep = a.lastIndexOf("1");
  if (sep < 1 || !a.startsWith("addr")) return null;
  const words: number[] = [];
  for (const ch of a.slice(sep + 1, -6)) {
    const v = BECH32.indexOf(ch);
    if (v < 0) return null;
    words.push(v);
  }
  const bytes: number[] = [];
  let acc = 0;
  let bits = 0;
  for (const w of words) {
    acc = (acc << 5) | w;
    bits += 5;
    while (bits >= 8) {
      bits -= 8;
      bytes.push((acc >> bits) & 0xff);
    }
  }
  if (bytes.length < 29) return null;
  const type = bytes[0] >> 4;
  if (![0, 2, 4, 6].includes(type)) return null; // payment part is a script, not a key
  return toHex(Uint8Array.from(bytes.slice(1, 29)));
}
