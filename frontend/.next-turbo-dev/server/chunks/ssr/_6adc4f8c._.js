module.exports = [
"[project]/lib/api.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "API_URL",
    ()=>API_URL,
    "ApiError",
    ()=>ApiError,
    "approveMilestone",
    ()=>approveMilestone,
    "auditMilestone",
    ()=>auditMilestone,
    "authHeaders",
    ()=>authHeaders,
    "createTender",
    ()=>createTender,
    "downloadDocument",
    ()=>downloadDocument,
    "getAdminOverview",
    ()=>getAdminOverview,
    "getTender",
    ()=>getTender,
    "listBids",
    ()=>listBids,
    "listDocuments",
    ()=>listDocuments,
    "listMilestones",
    ()=>listMilestones,
    "listTenders",
    ()=>listTenders,
    "publishTender",
    ()=>publishTender,
    "refreshTender",
    ()=>refreshTender,
    "releaseMilestone",
    ()=>releaseMilestone,
    "request",
    ()=>request,
    "submitBid",
    ()=>submitBid,
    "updateTender",
    ()=>updateTender,
    "uploadTenderDocument",
    ()=>uploadTenderDocument
]);
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
class ApiError extends Error {
    status;
    constructor(message, status){
        super(message), this.status = status;
        this.name = "ApiError";
    }
}
async function request(path, init) {
    const token = ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : null;
    const headers = {
        "Content-Type": "application/json",
        ...("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : {},
        ...init?.headers ?? {}
    };
    // A network outage must not look like an empty marketplace or hang indefinitely.
    let res;
    try {
        res = await fetch(`${API_URL}${path}`, {
            ...init,
            headers,
            cache: "no-store",
            signal: init?.signal ?? AbortSignal.timeout(30000)
        });
    } catch (error) {
        if (init?.signal?.aborted) throw error;
        const readOnly = !init?.method || init.method.toUpperCase() === "GET";
        throw new Error(readOnly ? "Cannot reach CleanTender API. Check the backend and retry." : "Request outcome unknown. Refresh the record before retrying; it may already have been accepted.");
    }
    if (!res.ok) {
        if (res.status === 401 && token && "undefined" !== "undefined" && sessionStorage.getItem("cleantender_token") === token) //TURBOPACK unreachable
        ;
        let message = res.statusText;
        try {
            const body = await res.json();
            message = body?.error?.message ?? body?.detail ?? message;
        } catch  {}
        throw new ApiError(typeof message === "string" ? message : JSON.stringify(message), res.status);
    }
    return res.json();
}
const listTenders = (filters = {})=>{
    const params = new URLSearchParams({
        limit: String(filters.limit ?? 200)
    });
    if (filters.offset) params.set("offset", String(filters.offset));
    if (filters.query) params.set("q", filters.query);
    if (filters.phase) params.set("phase", filters.phase);
    if (filters.category) params.set("category", filters.category);
    if (filters.sort) params.set("sort", filters.sort);
    if (filters.assignedAuditorId) params.set("assigned_auditor_id", String(filters.assignedAuditorId));
    if (filters.creatorId) params.set("creator_id", String(filters.creatorId));
    if (filters.status) params.set("status", filters.status);
    if (filters.includeDrafts) params.set("include_drafts", "true");
    if (filters.includeOutcomes) params.set("include_outcomes", "true");
    return request(`/tenders?${params}`);
};
const getTender = (id)=>request(`/tenders/${id}`);
const listMilestones = (id)=>request(`/tenders/${id}/milestones`);
const listBids = (id, offset = 0, limit = 50)=>request(`/tenders/${id}/bids?offset=${offset}&limit=${limit}`);
const listDocuments = (id)=>request(`/tenders/${id}/documents`);
const createTender = (data)=>request("/tenders", {
        method: "POST",
        body: JSON.stringify(data)
    });
const publishTender = (id, escrow_tx, midnight_contract)=>request(`/tenders/${id}/publish`, {
        method: "POST",
        body: JSON.stringify({
            escrow_tx,
            midnight_contract
        })
    });
const getAdminOverview = ()=>request("/admin/overview");
const submitBid = (tenderId, data)=>request(`/tenders/${tenderId}/bids`, {
        method: "POST",
        body: JSON.stringify(data)
    });
const approveMilestone = (tenderId, position)=>request(`/tenders/${tenderId}/milestones/${position}/approve`, {
        method: "POST"
    });
const releaseMilestone = (tenderId, position, release_tx)=>request(`/tenders/${tenderId}/milestones/${position}/released`, {
        method: "POST",
        body: JSON.stringify({
            release_tx
        })
    });
const auditMilestone = (tenderId, position)=>request(`/tenders/${tenderId}/milestones/${position}/audit`, {
        method: "POST"
    });
const updateTender = (id, data)=>request(`/tenders/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data)
    });
async function uploadTenderDocument(id, file) {
    const data = new FormData();
    data.append("file", file);
    const token = sessionStorage.getItem("cleantender_token");
    const res = await fetch(`${API_URL}/tenders/${id}/documents`, {
        method: "POST",
        body: data,
        headers: token ? {
            Authorization: `Bearer ${token}`
        } : {}
    });
    if (!res.ok) {
        const body = await res.json().catch(()=>null);
        throw new Error(body?.error?.message ?? `Upload failed (${res.status})`);
    }
    return res.json();
}
const authHeaders = ()=>{
    const token = ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : null;
    return ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : {};
};
const refreshTender = ()=>window.dispatchEvent(new Event("cleantender:refresh-tender"));
async function downloadDocument(id, filename) {
    const res = await fetch(`${API_URL}/documents/${id}/download`, {
        headers: authHeaders()
    });
    if (!res.ok) throw new Error(`Download failed (${res.status})`);
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
}),
"[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Sealed-bid helpers shared by BidForm and RevealForm.
//
// The vendor's SECRET never leaves the browser until the reveal. From it we derive:
//   bidderKey  = sha256("cleantender:key:" + secret)                    (public)
//   commitment = sha256("cleantender:bid:" + secret + ":" + lovelace)   (public)
// The backend recomputes both at reveal (app/services/bid_commitments.py), so the two must match.
__turbopack_context__.s([
    "adaToLovelace",
    ()=>adaToLovelace,
    "bidderKeyFor",
    ()=>bidderKeyFor,
    "commitmentFor",
    ()=>commitmentFor,
    "downloadReceipt",
    ()=>downloadReceipt,
    "importReceipt",
    ()=>importReceipt,
    "listReceiptIds",
    ()=>listReceiptIds,
    "loadReceipt",
    ()=>loadReceipt,
    "midnightBidderKey",
    ()=>midnightBidderKey,
    "midnightCommitment",
    ()=>midnightCommitment,
    "parseReceipt",
    ()=>parseReceipt,
    "paymentKeyHash",
    ()=>paymentKeyHash,
    "postJson",
    ()=>postJson,
    "randomSecret",
    ()=>randomSecret,
    "saveReceipt",
    ()=>saveReceipt,
    "sha256Hex",
    ()=>sha256Hex
]);
const storageKey = (tenderId)=>{
    const user = JSON.parse(window.sessionStorage.getItem("cleantender_user") || "null");
    if (!user || user.role !== "vendor") throw new Error("Vendor sign-in required");
    return `cleantender:bid-receipt:user:${user.id}:${tenderId}`;
};
function randomSecret() {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    return toHex(bytes);
}
function toHex(bytes) {
    return Array.from(bytes).map((b)=>b.toString(16).padStart(2, "0")).join("");
}
async function sha256Hex(text) {
    const hash = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return toHex(new Uint8Array(hash));
}
const bidderKeyFor = (secret)=>sha256Hex(`cleantender:key:${secret.toLowerCase()}`);
const commitmentFor = (secret, lovelace)=>sha256Hex(`cleantender:bid:${secret.toLowerCase()}:${lovelace}`);
function adaToLovelace(ada) {
    const clean = ada.trim();
    if (!/^\d+(?:\.\d{1,6})?$/.test(clean)) return null;
    const [whole, frac = ""] = clean.split(".");
    const units = BigInt(whole) * BigInt(1000000) + BigInt(frac.padEnd(6, "0"));
    if (units <= BigInt(0) || units > BigInt("45000000000000000") || units > BigInt(Number.MAX_SAFE_INTEGER)) return null;
    return Number(units);
}
function saveReceipt(receipt) {
    try {
        window.localStorage.setItem(storageKey(receipt.tenderId), JSON.stringify(receipt));
        return true;
    } catch  {
        return false;
    }
}
function loadReceipt(tenderId) {
    try {
        const raw = window.localStorage.getItem(storageKey(tenderId));
        if (!raw) return null;
        const r = JSON.parse(raw);
        return r && (r.version === 2 || r.version === 3) && r.tenderId === tenderId && r.secret ? r : null;
    } catch  {
        return null;
    }
}
function parseReceipt(text, tenderId) {
    try {
        const r = JSON.parse(text);
        if (r?.version !== 2 && r?.version !== 3 || r.tenderId !== tenderId || !/^[0-9a-f]{64}$/i.test(r.secret)) return null;
        return r;
    } catch  {
        return null;
    }
}
function downloadReceipt(receipt) {
    const blob = new Blob([
        JSON.stringify(receipt, null, 2)
    ], {
        type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cleantender-bid-${receipt.tenderId}.json`;
    a.click();
    URL.revokeObjectURL(url);
}
async function postJson(url, body) {
    let token = null;
    try {
        token = window.sessionStorage.getItem("cleantender_token");
    } catch  {
    /* storage blocked */ }
    let res;
    try {
        res = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...token ? {
                    Authorization: `Bearer ${token}`
                } : {}
            },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(30000)
        });
    } catch  {
        throw new Error("Request outcome unknown. Refresh the tender and check its status before retrying. Keep your bid receipt.");
    }
    const data = await res.json().catch(()=>null);
    if (!res.ok) {
        const message = data?.error?.message ?? `Request failed (${res.status})`;
        throw new Error(message);
    }
    return data;
}
const BECH32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function paymentKeyHash(address) {
    if (!address) return null;
    const a = address.toLowerCase();
    const sep = a.lastIndexOf("1");
    if (sep < 1 || !a.startsWith("addr")) return null;
    const words = [];
    for (const ch of a.slice(sep + 1, -6)){
        const v = BECH32.indexOf(ch);
        if (v < 0) return null;
        words.push(v);
    }
    const bytes = [];
    let acc = 0;
    let bits = 0;
    for (const w of words){
        acc = acc << 5 | w;
        bits += 5;
        while(bits >= 8){
            bits -= 8;
            bytes.push(acc >> bits & 0xff);
        }
    }
    if (bytes.length < 29) return null;
    const type = bytes[0] >> 4;
    if (![
        0,
        2,
        4,
        6
    ].includes(type)) return null; // payment part is a script, not a key
    return toHex(Uint8Array.from(bytes.slice(1, 29)));
}
// ---- Midnight mode (contract v2) ------------------------------------------------------------
// Byte-for-byte what tender.compact checks with persistentHash:
//   bidderKey  = SHA-256(secret)
//   commitment = SHA-256(le8(tenderId) || secret || le8(amount) || payoutKey)
const fromHex = (h)=>Uint8Array.from((h.match(/../g) ?? []).map((b)=>parseInt(b, 16)));
function le8(n) {
    const out = new Uint8Array(8);
    let v = BigInt(n);
    for(let i = 0; i < 8; i++){
        out[i] = Number(v & BigInt(255));
        v = v >> BigInt(8);
    }
    return out;
}
async function sha256Bytes(bytes) {
    const copy = new ArrayBuffer(bytes.length); // a plain ArrayBuffer satisfies every TS lib version
    new Uint8Array(copy).set(bytes);
    const hash = await window.crypto.subtle.digest("SHA-256", copy);
    return toHex(new Uint8Array(hash));
}
const midnightBidderKey = (secretHex)=>sha256Bytes(fromHex(secretHex));
function midnightCommitment(tenderId, secretHex, lovelace, payoutHex) {
    const parts = [
        le8(tenderId),
        fromHex(secretHex),
        le8(lovelace),
        fromHex(payoutHex)
    ];
    const all = new Uint8Array(parts.reduce((n, p)=>n + p.length, 0));
    let o = 0;
    for (const p of parts){
        all.set(p, o);
        o += p.length;
    }
    return sha256Bytes(all);
}
function listReceiptIds() {
    try {
        const user = JSON.parse(sessionStorage.getItem("cleantender_user") || "null");
        if (user?.role !== "vendor") return [];
        const prefix = `cleantender:bid-receipt:user:${user.id}:`;
        return Object.keys(localStorage).filter((k)=>k.startsWith(prefix)).map((k)=>Number(k.slice(prefix.length))).filter((id)=>Number.isSafeInteger(id) && id > 0 && !!loadReceipt(id));
    } catch  {
        return [];
    }
}
async function importReceipt(text) {
    const parsed = JSON.parse(text);
    if (!Number.isSafeInteger(parsed?.tenderId) || parsed.tenderId < 1) throw new Error("Invalid tender number in receipt.");
    const r = parseReceipt(text, parsed.tenderId);
    if (!r || r.version !== 3 || !r.payoutKey || !/^[0-9a-f]{56}$/i.test(r.payoutKey) || !Number.isSafeInteger(r.amountLovelace) || r.amountLovelace <= 0 || adaToLovelace(r.amountAda) !== r.amountLovelace) throw new Error("Use an original version 3 receipt with a valid payout and amount.");
    const key = await midnightBidderKey(r.secret);
    const commitment = await midnightCommitment(r.tenderId, r.secret, r.amountLovelace, r.payoutKey);
    if (key !== r.bidderKey || commitment !== r.commitment) throw new Error("Receipt contents do not match its sealed commitment.");
    const previous = loadReceipt(r.tenderId);
    if (previous && previous.commitment !== r.commitment) throw new Error("A different receipt already exists for this tender. Keep both downloaded backups; do not overwrite it.");
    if (!saveReceipt(r)) throw new Error("Browser storage unavailable. Keep your downloaded receipt.");
    return r;
}
}),
"[project]/app/components/QualificationQueue.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>QualificationQueue
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
function QualificationQueue() {
    const [rows, setRows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        const load = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/my/qualification-queue?offset=${page * 20}&limit=21`).then((v)=>{
                if (live) {
                    setRows(v);
                    setError('');
                }
            }).catch((e)=>{
                if (live) setError(e instanceof Error ? e.message : 'Unable to load qualifications');
            });
        void load();
        const timer = setInterval(load, 15000);
        return ()=>{
            live = false;
            clearInterval(timer);
        };
    }, [
        page
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                children: "Supplier qualification queue"
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationQueue.tsx",
                lineNumber: 6,
                columnNumber: 540
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Review declarations before the online bidding cutoff."
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationQueue.tsx",
                lineNumber: 6,
                columnNumber: 577
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationQueue.tsx",
                lineNumber: 6,
                columnNumber: 645
            }, this),
            rows === null ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Loading…"
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationQueue.tsx",
                lineNumber: 6,
                columnNumber: 686
            }, this) : rows.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "No pending qualification reviews."
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationQueue.tsx",
                lineNumber: 6,
                columnNumber: 718
            }, this) : rows.slice(0, 20).map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "contract-row",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: r.title
                                }, void 0, false, {
                                    fileName: "[project]/app/components/QualificationQueue.tsx",
                                    lineNumber: 6,
                                    columnNumber: 843
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "Bidding ends ",
                                        new Date(r.bidding_end).toLocaleString()
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/QualificationQueue.tsx",
                                    lineNumber: 6,
                                    columnNumber: 869
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/QualificationQueue.tsx",
                            lineNumber: 6,
                            columnNumber: 838
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                            className: "dash-secondary",
                            href: `/tenders/${r.tender_id}#qualifications`,
                            children: "Review declaration →"
                        }, void 0, false, {
                            fileName: "[project]/app/components/QualificationQueue.tsx",
                            lineNumber: 6,
                            columnNumber: 937
                        }, this)
                    ]
                }, r.qualification_id, true, {
                    fileName: "[project]/app/components/QualificationQueue.tsx",
                    lineNumber: 6,
                    columnNumber: 783
                }, this)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "contract-row",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: !page,
                        onClick: ()=>setPage((p)=>p - 1),
                        children: "Previous"
                    }, void 0, false, {
                        fileName: "[project]/app/components/QualificationQueue.tsx",
                        lineNumber: 6,
                        columnNumber: 1083
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: !rows || rows.length <= 20,
                        onClick: ()=>setPage((p)=>p + 1),
                        children: "Next"
                    }, void 0, false, {
                        fileName: "[project]/app/components/QualificationQueue.tsx",
                        lineNumber: 6,
                        columnNumber: 1182
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/QualificationQueue.tsx",
                lineNumber: 6,
                columnNumber: 1053
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/QualificationQueue.tsx",
        lineNumber: 6,
        columnNumber: 508
    }, this);
}
}),
"[project]/lib/participation.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "actionCentre",
    ()=>actionCentre,
    "participationFor",
    ()=>participationFor,
    "participationPage",
    ()=>participationPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
;
const participationFor = (id)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/my/participation/${id}`);
const participationPage = (query)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/my/participation?${query}`);
const actionCentre = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])('/my/action-centre');
}),
"[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>UiIcon
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
;
// Small, dependency-free outline icon set; decorative icons never replace accessible labels.
const paths = {
    participation: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "4",
                y: "4",
                width: "16",
                height: "17",
                rx: "2"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 5,
                columnNumber: 20
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8 9h8m-8 4h8m-8 4h5"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 5,
                columnNumber: 69
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    bookmark: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
        d: "M6 3h12v18l-6-4-6 4z"
    }, void 0, false, {
        fileName: "[project]/app/components/UiIcon.tsx",
        lineNumber: 6,
        columnNumber: 13
    }, ("TURBOPACK compile-time value", void 0)),
    clarifications: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M4 4h16v12H9l-5 4z"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 7,
                columnNumber: 21
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8 8h8m-8 4h5"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 7,
                columnNumber: 51
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    contracts: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "4",
                y: "4",
                width: "16",
                height: "17",
                rx: "2"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 8,
                columnNumber: 16
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8 8h8m-8 4h8m-8 4h4"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 8,
                columnNumber: 65
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    payments: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "3",
                y: "6",
                width: "18",
                height: "13",
                rx: "2"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 9,
                columnNumber: 15
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M3 10h18m-14 5h4"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 9,
                columnNumber: 64
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    outcomes: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M8 3h8v5a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v7m-4 0h8"
        }, void 0, false, {
            fileName: "[project]/app/components/UiIcon.tsx",
            lineNumber: 10,
            columnNumber: 15
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false),
    notifications: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M18 8a6 6 0 0 0-12 0v6l-2 3h16l-2-3zM10 21h4"
        }, void 0, false, {
            fileName: "[project]/app/components/UiIcon.tsx",
            lineNumber: 11,
            columnNumber: 20
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false),
    overview: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "3",
                y: "3",
                width: "7",
                height: "7",
                rx: "1.4"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 12,
                columnNumber: 15
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "14",
                y: "3",
                width: "7",
                height: "7",
                rx: "1.4"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 12,
                columnNumber: 64
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "3",
                y: "14",
                width: "7",
                height: "7",
                rx: "1.4"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 12,
                columnNumber: 114
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "14",
                y: "14",
                width: "7",
                height: "7",
                rx: "1.4"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 12,
                columnNumber: 164
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    tenders: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "4",
                y: "3",
                width: "16",
                height: "18",
                rx: "2"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 13,
                columnNumber: 14
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8 8h8M8 12h8M8 16h5"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 13,
                columnNumber: 63
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    actions: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M9 3h6l1 3h4v15H4V6h4z"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 14,
                columnNumber: 14
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m8 13 2 2 5-5"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 14,
                columnNumber: 48
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    accounts: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "9",
                cy: "8",
                r: "3"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 15,
                columnNumber: 15
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v1"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 15,
                columnNumber: 44
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    automation: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M3 12h4l3-8 4 16 3-8h4"
        }, void 0, false, {
            fileName: "[project]/app/components/UiIcon.tsx",
            lineNumber: 16,
            columnNumber: 17
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false),
    activity: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M4 18V6m0 12h16M8 14l4-5 4 3 4-7"
        }, void 0, false, {
            fileName: "[project]/app/components/UiIcon.tsx",
            lineNumber: 17,
            columnNumber: 15
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false),
    approvals: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m12 3 8 4v5c0 5-4 8-8 10-4-2-8-5-8-10V7z"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 18,
                columnNumber: 16
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m8 12 3 3 5-6"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 18,
                columnNumber: 68
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    receipts: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6"
        }, void 0, false, {
            fileName: "[project]/app/components/UiIcon.tsx",
            lineNumber: 19,
            columnNumber: 15
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false),
    plus: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
        d: "M12 5v14M5 12h14"
    }, void 0, false, {
        fileName: "[project]/app/components/UiIcon.tsx",
        lineNumber: 20,
        columnNumber: 9
    }, ("TURBOPACK compile-time value", void 0)),
    arrow: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
        d: "M4 12h15m-6-6 6 6-6 6"
    }, void 0, false, {
        fileName: "[project]/app/components/UiIcon.tsx",
        lineNumber: 21,
        columnNumber: 10
    }, ("TURBOPACK compile-time value", void 0)),
    external: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
        d: "M13 5h6v6m0-6-9 9M9 5H5v14h14v-4"
    }, void 0, false, {
        fileName: "[project]/app/components/UiIcon.tsx",
        lineNumber: 22,
        columnNumber: 13
    }, ("TURBOPACK compile-time value", void 0)),
    refresh: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
            d: "M20 11a8 8 0 1 0-2 7M20 4v7h-7"
        }, void 0, false, {
            fileName: "[project]/app/components/UiIcon.tsx",
            lineNumber: 23,
            columnNumber: 14
        }, ("TURBOPACK compile-time value", void 0))
    }, void 0, false),
    search: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                cx: "10.5",
                cy: "10.5",
                r: "6.5"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 24,
                columnNumber: 13
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "m16 16 5 5"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 24,
                columnNumber: 50
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    menu: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
        d: "M4 6h16M4 12h16M4 18h16"
    }, void 0, false, {
        fileName: "[project]/app/components/UiIcon.tsx",
        lineNumber: 25,
        columnNumber: 9
    }, ("TURBOPACK compile-time value", void 0)),
    close: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
        d: "m6 6 12 12M18 6 6 18"
    }, void 0, false, {
        fileName: "[project]/app/components/UiIcon.tsx",
        lineNumber: 26,
        columnNumber: 10
    }, ("TURBOPACK compile-time value", void 0)),
    wallet: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "3",
                y: "5",
                width: "18",
                height: "14",
                rx: "2"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 27,
                columnNumber: 13
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M21 10h-5a2 2 0 0 0 0 4h5"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 27,
                columnNumber: 62
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true),
    lock: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                x: "5",
                y: "10",
                width: "14",
                height: "11",
                rx: "2"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 28,
                columnNumber: 11
            }, ("TURBOPACK compile-time value", void 0)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                d: "M8 10V7a4 4 0 0 1 8 0v3"
            }, void 0, false, {
                fileName: "[project]/app/components/UiIcon.tsx",
                lineNumber: 28,
                columnNumber: 61
            }, ("TURBOPACK compile-time value", void 0))
        ]
    }, void 0, true)
};
function UiIcon({ name, size = 20 }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        "aria-hidden": "true",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "1.7",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: "ui-icon",
        children: paths[name] ?? paths.overview
    }, void 0, false, {
        fileName: "[project]/app/components/UiIcon.tsx",
        lineNumber: 31,
        columnNumber: 10
    }, this);
}
}),
"[project]/lib/tenderOutcome.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "reasonLabels",
    ()=>reasonLabels,
    "reasonText",
    ()=>reasonText,
    "refundCopy",
    ()=>refundCopy,
    "waitingCopy",
    ()=>waitingCopy
]);
const reasonLabels = {
    no_bids: 'No bids submitted',
    no_reveals: 'No bids revealed',
    no_valid_bids: 'No eligible winning bid',
    no_winner: 'No winning bid recorded',
    buyer_cancelled: 'Cancelled by buyer',
    draft_cancelled: 'Draft withdrawn',
    operator_cancelled: 'Cancelled by authorized operator',
    unknown: 'Cancellation reason not recorded'
};
const reasonText = {
    no_bids: 'The competition ended without a submitted bid in the decision record.',
    no_reveals: 'Suppliers submitted commitments, but no bids were revealed in the final decision record.',
    no_valid_bids: 'The recorded competition outcome contains no eligible winner.',
    no_winner: 'The recorded winner check found no winner after the reveal period.',
    buyer_cancelled: 'The buyer stopped this procurement before an award was made.',
    draft_cancelled: 'The draft was withdrawn before publication.',
    operator_cancelled: 'An authorized operator stopped the procurement.',
    unknown: 'This record predates detailed cancellation evidence or has no recorded reason. The exact cause cannot be established from the status alone.'
};
const refundCopy = {
    recorded: [
        'Refund transaction recorded',
        'The application recorded a successful Cardano refund. Inspect the transaction to independently verify settlement.'
    ],
    queued: [
        'Refund queued',
        'A refund request is waiting for processing and required checks. Funds are not yet shown as returned.'
    ],
    running: [
        'Refund processing',
        'A Cardano operation is in progress. Do not assume the refund has completed.'
    ],
    failed: [
        'Refund needs reconciliation',
        'The last refund attempt failed or has an uncertain outcome. An operator must inspect the escrow before retrying.'
    ],
    simulated: [
        'Simulated outcome',
        'No real Cardano funds were moved by this test tender.'
    ],
    not_required: [
        'No escrow refund required',
        'No escrow reference is recorded for this direct cancellation.'
    ],
    not_recorded: [
        'Refund not verified',
        'No matching refund evidence is available. An operator should reconcile the escrow if funds were locked.'
    ],
    not_requested: [
        'Refund not requested',
        'No active refund request is recorded. This is not a confirmation that funds have returned.'
    ]
};
const waitingCopy = {
    finality: [
        'Waiting for reveal finality',
        'The reveal deadline has passed. Pending Midnight operations and finality checks must finish first.'
    ],
    queued: [
        'Winner verification queued',
        'The worker will process the final competition result.'
    ],
    verifying: [
        'Verifying final outcome',
        'The application is checking the winner and preparing the award where eligible.'
    ],
    recording: [
        'Waiting for recorded award',
        'A completed relay job exists but the tender has not yet recorded the award. Contact the operator if this persists.'
    ],
    review_required: [
        'Outcome requires operator review',
        'The last winner verification or award attempt failed. Do not assume the procurement is cancelled or funds are returned.'
    ],
    awaiting_verification: [
        'Awaiting final outcome',
        'No final decision has been recorded. Indexed bid counts can lag the blockchain.'
    ],
    no_winner: [
        'No winner recorded',
        'The recorded competition check found no winner. Cancellation and any escrow refund are separate steps.'
    ],
    refund_queued: refundCopy.queued,
    refund_running: refundCopy.running,
    refund_failed: refundCopy.failed
};
}),
"[project]/app/components/ParticipationPortfolio.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ParticipationPortfolio
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/participation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tenderOutcome.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
;
;
const kinds = [
    [
        'all',
        'All interactions'
    ],
    [
        'bid',
        'My bids'
    ],
    [
        'question',
        'Clarifications'
    ],
    [
        'saved',
        'Saved'
    ],
    [
        'viewed',
        'Recently viewed'
    ],
    [
        'won',
        'Won contracts'
    ]
];
const phases = [
    [
        'all',
        'All phases'
    ],
    [
        'open',
        'Bidding open'
    ],
    [
        'reveal',
        'Reveal'
    ],
    [
        'waiting',
        'Verifying'
    ],
    [
        'awarded',
        'Awarded'
    ],
    [
        'completed',
        'Completed'
    ],
    [
        'cancelled',
        'Cancelled'
    ]
];
function ParticipationPortfolio({ revision, onReceipts }) {
    const [kind, setKind] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all'), [stage, setStage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all'), [q, setQ] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [result, setResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true), [rev, setRev] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true, running = false;
        setLoading(true);
        setError('');
        setResult(null);
        async function load() {
            if (running) return;
            running = true;
            try {
                const query = new URLSearchParams({
                    kind,
                    stage,
                    q,
                    offset: String(page * 12),
                    limit: '12'
                });
                const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["participationPage"])(query);
                if (live) {
                    setResult(r);
                    setError('');
                }
            } catch (e) {
                if (live) setError(e instanceof Error ? e.message : 'Unable to load your tenders');
            } finally{
                running = false;
                if (live) setLoading(false);
            }
        }
        const timer = setTimeout(load, 200), poll = setInterval(load, 15000);
        window.addEventListener('focus', load);
        return ()=>{
            live = false;
            clearTimeout(timer);
            clearInterval(poll);
            window.removeEventListener('focus', load);
        };
    }, [
        kind,
        stage,
        q,
        page,
        revision,
        rev
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel participation-portfolio",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "participation-heading",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: "YOUR ACTIVITY / ALL DEVICES"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 109
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "My tenders"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 173
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: "Follow bids, clarifications, saved opportunities and recently viewed tenders. Your participation is private to this account."
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 192
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 104
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        onClick: ()=>setRev((x)=>x + 1),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "refresh"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 393
                            }, this),
                            " Refresh"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 329
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                lineNumber: 15,
                columnNumber: 65
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "participation-tabs",
                "aria-label": "Interaction type",
                children: kinds.map(([id, label])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: kind === id ? 'selected' : '',
                        type: "button",
                        "aria-pressed": kind === id,
                        onClick: ()=>{
                            setKind(id);
                            setPage(0);
                        },
                        children: label
                    }, id, false, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 531
                    }, this))
            }, void 0, false, {
                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                lineNumber: 15,
                columnNumber: 440
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "browser-filters",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        "aria-label": "Search my tenders",
                        placeholder: "Search tender title, category or ID",
                        value: q,
                        onChange: (e)=>{
                            setQ(e.target.value);
                            setPage(0);
                        }
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 719
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        "aria-label": "Tender phase",
                        value: stage,
                        onChange: (e)=>{
                            setStage(e.target.value);
                            setPage(0);
                        },
                        children: phases.map(([id, label])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: id,
                                children: label
                            }, id, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 992
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 866
                    }, this),
                    kind === 'viewed' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: busy,
                        onClick: async ()=>{
                            if (!window.confirm('Clear your recent viewing history? Saved tenders and bids are not affected.')) return;
                            setBusy(true);
                            try {
                                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])('/my/tender-visits', {
                                    method: 'DELETE'
                                });
                                setPage(0);
                                setRev((x)=>x + 1);
                            } catch (e) {
                                setError(e instanceof Error ? e.message : 'Unable to clear history');
                            } finally{
                                setBusy(false);
                            }
                        },
                        children: "Clear viewing history"
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 1065
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                lineNumber: 15,
                columnNumber: 686
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                children: [
                    "Your sealed bid receipt stays on your device. If you switch devices, restore your downloaded receipt before revealing. ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        onClick: onReceipts,
                        children: "Manage private receipts"
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 1623
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                lineNumber: 15,
                columnNumber: 1474
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "callout err",
                role: "alert",
                children: [
                    error,
                    result ? ' · Showing last successful refresh.' : ''
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                lineNumber: 15,
                columnNumber: 1725
            }, this),
            loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-skeleton",
                "aria-label": "Loading your tenders"
            }, void 0, false, {
                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                lineNumber: 15,
                columnNumber: 1835
            }, this) : result && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted",
                        children: [
                            result.total,
                            " matching tenders"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 1912
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "participation-grid",
                        children: result.items.map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                className: "participation-card",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "participation-meta",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `dash-status status-${t.phase}`,
                                                children: t.phase === 'waiting' ? 'Verifying' : t.phase
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                lineNumber: 15,
                                                columnNumber: 2112
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: [
                                                    "#",
                                                    t.id,
                                                    " · ",
                                                    t.category
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                lineNumber: 15,
                                                columnNumber: 2210
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                        lineNumber: 15,
                                        columnNumber: 2076
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            href: `/tenders/${t.id}`,
                                            children: t.title
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                            lineNumber: 15,
                                            columnNumber: 2257
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                        lineNumber: 15,
                                        columnNumber: 2253
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "participation-tags",
                                        children: [
                                            t.bid_states.map((s, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `outcome-pill outcome-${s.replaceAll(' ', '-')}`,
                                                    children: s
                                                }, `${s}-${i}`, false, {
                                                    fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                    lineNumber: 15,
                                                    columnNumber: 2371
                                                }, this)),
                                            t.saved && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "dash-status",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        name: "bookmark",
                                                        size: 15
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                        lineNumber: 15,
                                                        columnNumber: 2507
                                                    }, this),
                                                    " Saved"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                lineNumber: 15,
                                                columnNumber: 2477
                                            }, this),
                                            !!t.questions && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "dash-link",
                                                href: `/tenders/${t.id}#clarifications`,
                                                children: [
                                                    t.questions,
                                                    " question",
                                                    t.questions === 1 ? '' : 's',
                                                    " · ",
                                                    t.unanswered,
                                                    " unanswered"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                lineNumber: 15,
                                                columnNumber: 2572
                                            }, this),
                                            !t.bid_states.length && !t.questions && !t.saved && t.viewed_at && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "muted",
                                                children: [
                                                    "Viewed ",
                                                    new Date(t.viewed_at).toLocaleDateString()
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                lineNumber: 15,
                                                columnNumber: 2783
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                        lineNumber: 15,
                                        columnNumber: 2310
                                    }, this),
                                    t.phase === 'cancelled' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: [
                                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"][t.outcome?.reason || 'unknown'] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"].unknown,
                                            t.outcome ? ` · ${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refundCopy"][t.outcome.refund_state]?.[0] || 'Refund not verified'}` : ''
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                        lineNumber: 15,
                                        columnNumber: 2896
                                    }, this),
                                    [
                                        'open',
                                        'reveal'
                                    ].includes(t.phase) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: [
                                            t.phase === 'open' ? 'Bidding closes' : 'Reveal ends',
                                            ": ",
                                            new Date(t.phase === 'open' ? t.bidding_end : t.reveal_end).toLocaleString()
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                        lineNumber: 15,
                                        columnNumber: 3111
                                    }, this),
                                    t.bid_states.some((s)=>[
                                            'reveal required',
                                            'reveal failed'
                                        ].includes(s)) && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadReceipt"])(t.id) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "callout info",
                                        children: "Restore your original receipt before revealing."
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                        lineNumber: 15,
                                        columnNumber: 3352
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "participation-actions",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "btn",
                                                href: t.won ? `/contracts/${t.id}` : t.bid_states.some((s)=>[
                                                        'reveal required',
                                                        'reveal failed',
                                                        'bid failed'
                                                    ].includes(s)) ? `/tenders/${t.id}#tender-actions` : `/tenders/${t.id}`,
                                                children: [
                                                    t.won ? 'Open contract' : t.bid_states.some((s)=>[
                                                            'reveal required',
                                                            'reveal failed'
                                                        ].includes(s)) ? 'Review reveal' : t.bid_states.includes('bid failed') ? 'Review submission' : t.phase === 'cancelled' ? 'View outcome' : 'Open tender',
                                                    " ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        name: "arrow",
                                                        size: 17
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                        lineNumber: 15,
                                                        columnNumber: 3880
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                lineNumber: 15,
                                                columnNumber: 3471
                                            }, this),
                                            t.won && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "dash-secondary",
                                                href: `/tenders/${t.id}`,
                                                children: "Original tender"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                                lineNumber: 15,
                                                columnNumber: 3927
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                        lineNumber: 15,
                                        columnNumber: 3432
                                    }, this)
                                ]
                            }, t.id, true, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 2025
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 1968
                    }, this),
                    !result.items.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-empty",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: "No matching interactions."
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 4084
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                className: "dash-link",
                                href: "/tenders",
                                children: "Explore opportunities →"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 4116
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 4056
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "market-pagination",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: !page,
                                onClick: ()=>setPage((p)=>p - 1),
                                children: "Previous"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 4232
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "Page ",
                                    page + 1,
                                    " / ",
                                    Math.max(1, Math.ceil(result.total / 12))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 4331
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: (page + 1) * 12 >= result.total,
                                onClick: ()=>setPage((p)=>p + 1),
                                children: "Next"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                                lineNumber: 15,
                                columnNumber: 4400
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
                        lineNumber: 15,
                        columnNumber: 4197
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/ParticipationPortfolio.tsx",
        lineNumber: 15,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/ClarificationPortfolio.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ClarificationPortfolio
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
function ClarificationPortfolio({ role, revision }) {
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all'), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [result, setResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true, running = false;
        setResult(null);
        setError('');
        async function load() {
            if (running) return;
            running = true;
            try {
                const d = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/my/clarifications?state=${state}&offset=${page * 12}&limit=12`);
                if (live) {
                    setResult(d);
                    setError('');
                }
            } catch (e) {
                if (live) setError(e instanceof Error ? e.message : 'Unable to load clarifications');
            } finally{
                running = false;
            }
        }
        void load();
        const timer = setInterval(load, 15000);
        window.addEventListener('focus', load);
        return ()=>{
            live = false;
            clearInterval(timer);
            window.removeEventListener('focus', load);
        };
    }, [
        state,
        page,
        revision
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel participation-portfolio",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                children: role === 'buyer' ? 'Supplier questions' : 'My clarification questions'
            }, void 0, false, {
                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                lineNumber: 10,
                columnNumber: 65
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Track published questions and responses without searching individual tenders."
            }, void 0, false, {
                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                lineNumber: 10,
                columnNumber: 140
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "browser-filters",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                    "aria-label": "Response status",
                    value: state,
                    onChange: (e)=>{
                        setState(e.target.value);
                        setPage(0);
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                            value: "all",
                            children: "All questions"
                        }, void 0, false, {
                            fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                            lineNumber: 10,
                            columnNumber: 360
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                            value: "unanswered",
                            children: "Unanswered"
                        }, void 0, false, {
                            fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                            lineNumber: 10,
                            columnNumber: 402
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                            value: "answered",
                            children: "Answered"
                        }, void 0, false, {
                            fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                            lineNumber: 10,
                            columnNumber: 448
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                    lineNumber: 10,
                    columnNumber: 257
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                lineNumber: 10,
                columnNumber: 224
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "callout err",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                lineNumber: 10,
                columnNumber: 513
            }, this),
            !result && !error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-skeleton",
                "aria-label": "Loading clarifications"
            }, void 0, false, {
                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                lineNumber: 10,
                columnNumber: 582
            }, this) : result && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted",
                        children: [
                            result.total,
                            " questions"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                        lineNumber: 10,
                        columnNumber: 661
                    }, this),
                    result.items.map((q)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                            className: "participation-card question-card",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "dash-kicker",
                                    children: [
                                        "#",
                                        q.tender_id,
                                        " · ",
                                        q.title
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                    lineNumber: 10,
                                    columnNumber: 796
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    children: q.question
                                }, void 0, false, {
                                    fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                    lineNumber: 10,
                                    columnNumber: 859
                                }, this),
                                q.answer ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "apex-answer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            children: "Published response"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                            lineNumber: 10,
                                            columnNumber: 919
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            children: q.answer
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                            lineNumber: 10,
                                            columnNumber: 944
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                    lineNumber: 10,
                                    columnNumber: 890
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "muted",
                                    children: q.open ? 'Awaiting response' : 'Clarification period closed'
                                }, void 0, false, {
                                    fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                    lineNumber: 10,
                                    columnNumber: 968
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    className: "dash-link",
                                    href: `/tenders/${q.tender_id}#clarification-${q.id}`,
                                    children: [
                                        role === 'buyer' && q.open && !q.answer ? 'Answer question' : 'View tender discussion',
                                        " →"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                    lineNumber: 10,
                                    columnNumber: 1052
                                }, this)
                            ]
                        }, q.id, true, {
                            fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                            lineNumber: 10,
                            columnNumber: 731
                        }, this)),
                    !result.items.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "dash-empty",
                        children: "No matching questions."
                    }, void 0, false, {
                        fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                        lineNumber: 10,
                        columnNumber: 1257
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "market-pagination",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: !page,
                                onClick: ()=>setPage((p)=>p - 1),
                                children: "Previous"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                lineNumber: 10,
                                columnNumber: 1345
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "Page ",
                                    page + 1
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                lineNumber: 10,
                                columnNumber: 1444
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: (page + 1) * 12 >= result.total,
                                onClick: ()=>setPage((p)=>p + 1),
                                children: "Next"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                                lineNumber: 10,
                                columnNumber: 1470
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ClarificationPortfolio.tsx",
                        lineNumber: 10,
                        columnNumber: 1310
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/ClarificationPortfolio.tsx",
        lineNumber: 10,
        columnNumber: 9
    }, this);
}
}),
"[project]/lib/tenderPresentation.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "phaseOf",
    ()=>phaseOf,
    "visibleBidAmount",
    ()=>visibleBidAmount
]);
function phaseOf(tender, now) {
    if (tender.status === "open" || tender.status === "reveal") {
        if (now >= Date.parse(tender.reveal_end)) return "waiting";
        if (now >= Date.parse(tender.bidding_end)) return "reveal";
    }
    return tender.status;
}
function visibleBidAmount(bid, tender, now) {
    if (tender.status === "draft") return null;
    const start = Date.parse(tender.bidding_end);
    const revealed = Date.parse(bid.revealed_at ?? "");
    if (!Number.isFinite(start) || !Number.isFinite(revealed) || now < start || revealed < start || revealed > now) return null;
    // revealed_at is an index observation time, not necessarily the on-chain execution time.
    // An observation after reveal_end can represent an earlier valid on-chain reveal.
    return typeof bid.revealed_amount === "number" && bid.revealed_amount > 0 ? bid.revealed_amount : null;
}
}),
"[project]/lib/contracts.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fileRequest",
    ()=>fileRequest,
    "listContracts",
    ()=>listContracts,
    "listOutcomes",
    ()=>listOutcomes,
    "money",
    ()=>money,
    "saveFile",
    ()=>saveFile
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
;
const money = (n)=>n == null ? 'Not recorded' : `${(n / 1e6).toLocaleString(undefined, {
        maximumFractionDigits: 6
    })} ADA`;
const listContracts = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])('/contracts');
const listOutcomes = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])('/my/bid-outcomes');
async function fileRequest(path, body) {
    const token = sessionStorage.getItem('cleantender_token');
    const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}${path}`, {
        method: body ? 'POST' : 'GET',
        body,
        headers: token ? {
            Authorization: `Bearer ${token}`
        } : {},
        cache: 'no-store',
        signal: AbortSignal.timeout(30000)
    });
    if (!res.ok) {
        if (res.status === 401 && token && sessionStorage.getItem('cleantender_token') === token) {
            for (const key of [
                'cleantender_token',
                'cleantender_user',
                'cleantender_wallet'
            ])sessionStorage.removeItem(key);
            window.location.replace('/login');
        }
        let message = 'Request failed';
        try {
            const data = await res.json();
            message = data.error?.message || data.detail || message;
        } catch  {}
        throw new Error(typeof message === 'string' ? message : 'Check request fields and try again.');
    }
    return res;
}
function saveFile(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
}),
"[project]/app/components/WorkspaceDirectory.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WorkspaceDirectory
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tenderOutcome.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderPresentation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tenderPresentation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/contracts.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
;
function WorkspaceDirectory({ user }) {
    const [rows, setRows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]), [q, setQ] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [search, setSearch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [phase, setPhase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [sort, setSort] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('recent'), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true), [rev, setRev] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [now, setNow] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(Date.now());
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const t = setTimeout(()=>{
            setSearch(q);
            setPage(0);
        }, 300);
        return ()=>clearTimeout(t);
    }, [
        q
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const t = setInterval(()=>setNow(Date.now()), 1000);
        return ()=>clearInterval(t);
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let alive = true;
        setLoading(true);
        setError('');
        const role = user.role;
        const load = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listTenders"])({
                ...role === 'buyer' ? {
                    creatorId: user.id
                } : role === 'auditor' ? {
                    assignedAuditorId: user.id
                } : role === 'admin' ? {
                    includeDrafts: true
                } : {},
                query: search,
                phase,
                sort,
                includeOutcomes: true,
                offset: page * 10,
                limit: 11
            }).then((v)=>{
                if (alive) {
                    setRows(v);
                    setError('');
                }
            }).catch((e)=>{
                if (alive) setError(e.message);
            }).finally(()=>{
                if (alive) setLoading(false);
            });
        void load();
        const t = setInterval(load, 20000);
        return ()=>{
            alive = false;
            clearInterval(t);
        };
    }, [
        user.id,
        user.role,
        search,
        phase,
        sort,
        page,
        rev
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                children: user.role === 'buyer' ? 'My tenders' : user.role === 'auditor' ? 'Assigned tenders' : 'Tender directory'
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 1179
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Search the complete permitted directory, not only the latest records."
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 1282
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "browser-filters",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        "aria-label": "Search tenders",
                        placeholder: "Search title, description or category",
                        value: q,
                        onChange: (e)=>setQ(e.target.value)
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                        lineNumber: 4,
                        columnNumber: 1391
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        "aria-label": "Phase",
                        value: phase,
                        onChange: (e)=>{
                            setPhase(e.target.value);
                            setPage(0);
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "",
                                children: "All phases"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                lineNumber: 4,
                                columnNumber: 1617
                            }, this),
                            [
                                'draft',
                                'open',
                                'reveal',
                                'waiting',
                                'awarded',
                                'completed',
                                'cancelled'
                            ].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: s,
                                    children: s === 'waiting' ? 'Verifying' : s
                                }, s, false, {
                                    fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                    lineNumber: 4,
                                    columnNumber: 1731
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                        lineNumber: 4,
                        columnNumber: 1524
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        "aria-label": "Sort",
                        value: sort,
                        onChange: (e)=>{
                            setSort(e.target.value);
                            setPage(0);
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "recent",
                                children: "Newest first"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                lineNumber: 4,
                                columnNumber: 1896
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "deadline",
                                children: "Deadline"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                lineNumber: 4,
                                columnNumber: 1940
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "budget",
                                children: "Budget"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                lineNumber: 4,
                                columnNumber: 1982
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                        lineNumber: 4,
                        columnNumber: 1806
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        onClick: ()=>setRev((v)=>v + 1),
                        children: "Refresh"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                        lineNumber: 4,
                        columnNumber: 2029
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 1358
            }, this),
            error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 2122
            }, this) : loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "status",
                children: "Loading…"
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 2158
            }, this) : rows.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-table-wrap",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "dash-table",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Tender"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                        lineNumber: 4,
                                        columnNumber: 2274
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Phase"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                        lineNumber: 4,
                                        columnNumber: 2289
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Budget"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                        lineNumber: 4,
                                        columnNumber: 2303
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Deadline"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                        lineNumber: 4,
                                        columnNumber: 2318
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        children: "Action"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                        lineNumber: 4,
                                        columnNumber: 2335
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                lineNumber: 4,
                                columnNumber: 2270
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                            lineNumber: 4,
                            columnNumber: 2263
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            children: rows.slice(0, 10).map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    children: t.title
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2414
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                    children: [
                                                        "#",
                                                        t.id,
                                                        " · ",
                                                        t.category
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2430
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                            lineNumber: 4,
                                            columnNumber: 2410
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `dash-status status-${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderPresentation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["phaseOf"])(t, now)}`,
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderPresentation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["phaseOf"])(t, now)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2476
                                                }, this),
                                                t.status === 'cancelled' && t.outcome && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                    children: [
                                                        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"][t.outcome.reason] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"].unknown,
                                                        " · ",
                                                        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refundCopy"][t.outcome.refund_state]?.[0] || 'Refund not verified'
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2592
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                            lineNumber: 4,
                                            columnNumber: 2472
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(t.budget_lovelace)
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                            lineNumber: 4,
                                            columnNumber: 2734
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: new Date(t.bidding_end).toLocaleDateString()
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                            lineNumber: 4,
                                            columnNumber: 2769
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "dash-link",
                                                href: `/tenders/${t.id}`,
                                                children: [
                                                    t.status === 'cancelled' ? 'View outcome' : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderPresentation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["phaseOf"])(t, now) === 'waiting' ? 'Check progress' : 'Open',
                                                    " →"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                                lineNumber: 4,
                                                columnNumber: 2828
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                            lineNumber: 4,
                                            columnNumber: 2824
                                        }, this)
                                    ]
                                }, t.id, true, {
                                    fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                                    lineNumber: 4,
                                    columnNumber: 2395
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                            lineNumber: 4,
                            columnNumber: 2363
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                    lineNumber: 4,
                    columnNumber: 2233
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 2200
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "No matching tenders."
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 3016
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-top-actions",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: !page || loading,
                        onClick: ()=>setPage((p)=>p - 1),
                        children: "Previous"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                        lineNumber: 4,
                        columnNumber: 3078
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            "Page ",
                            page + 1
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                        lineNumber: 4,
                        columnNumber: 3186
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: rows.length < 11 || loading || !!error,
                        onClick: ()=>setPage((p)=>p + 1),
                        children: "Next"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                        lineNumber: 4,
                        columnNumber: 3212
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceDirectory.tsx",
                lineNumber: 4,
                columnNumber: 3044
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/WorkspaceDirectory.tsx",
        lineNumber: 4,
        columnNumber: 1147
    }, this);
}
}),
"[project]/app/components/WorkspaceAnalytics.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WorkspaceAnalytics
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/contracts.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
const phases = [
    'draft',
    'open',
    'reveal',
    'waiting',
    'awarded',
    'completed',
    'cancelled'
];
const colors = [
    '#8792aa',
    '#13b39b',
    '#f2a342',
    '#5384f5',
    '#a274f4',
    '#39a96d',
    '#dc6a83'
];
function WorkspaceAnalytics({ role }) {
    const [days, setDays] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(90), [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [revision, setRevision] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const reduce = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let active = true;
        setError('');
        setData(null);
        const load = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/my/analytics?days=${days}`).then((v)=>{
                if (active) {
                    setData(v);
                    setError('');
                }
            }).catch((e)=>{
                if (active) setError(e.message);
            });
        void load();
        const timer = setInterval(load, 30000);
        return ()=>{
            active = false;
            clearInterval(timer);
        };
    }, [
        days,
        revision
    ]);
    if (error && !data) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                lineNumber: 16,
                columnNumber: 57
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: "dash-secondary",
                onClick: ()=>setRevision((v)=>v + 1),
                children: "Retry analytics"
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                lineNumber: 16,
                columnNumber: 84
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
        lineNumber: 16,
        columnNumber: 25
    }, this);
    if (!data) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "dash-skeleton",
        role: "status",
        "aria-label": "Loading analytics"
    }, void 0, false, {
        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
        lineNumber: 17,
        columnNumber: 18
    }, this);
    const total = Object.values(data.phase_counts).reduce((a, b)=>a + b, 0);
    const metrics = role === 'vendor' ? [
        [
            'Linked bids',
            data.extra.linked_bids ?? 0,
            'Your account',
            'participation'
        ],
        [
            'Contracts won',
            data.contract_count,
            'Recorded awards',
            'contracts'
        ],
        [
            'Payments received',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.paid_lovelace),
            'Recorded releases',
            'payments'
        ],
        [
            'Outstanding',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.remaining_lovelace),
            'Awarded less paid',
            'wallet'
        ]
    ] : role === 'admin' ? [
        [
            'Tender records',
            total,
            'All records',
            'tenders'
        ],
        [
            'Active accounts',
            data.extra.active_users ?? 0,
            'Registered and active',
            'accounts'
        ],
        [
            'Contract value',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.awarded_lovelace),
            'Recorded awards',
            'contracts'
        ],
        [
            'Failed jobs',
            data.extra.failed_jobs ?? 0,
            'Relay + Midnight',
            'automation'
        ]
    ] : role === 'auditor' ? [
        [
            'Assigned tenders',
            total,
            'Your assignments',
            'tenders'
        ],
        [
            'Pending authorization',
            data.pending_authorizations,
            'Awaiting audit',
            'approvals'
        ],
        [
            'Contract value',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.awarded_lovelace),
            'Recorded awards',
            'contracts'
        ],
        [
            'Recorded payments',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.paid_lovelace),
            'Released milestones',
            'contracts'
        ]
    ] : [
        [
            'My tenders',
            total,
            'All records in your portfolio',
            'tenders'
        ],
        [
            'Awarded contracts',
            data.contract_count,
            'Recorded awards',
            'contracts'
        ],
        [
            'Paid to suppliers',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.paid_lovelace),
            'Released milestones',
            'payments'
        ],
        [
            'Budget savings',
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.savings_lovelace),
            'Budget minus award',
            'wallet'
        ]
    ];
    const maxCreated = Math.max(1, ...data.series.map((p)=>p.created));
    const maxPaid = Math.max(1, ...data.series.map((p)=>p.paid));
    let stop = 0;
    const donut = phases.map((p, i)=>{
        const start = stop;
        stop += 100 * (data.phase_counts[p] ?? 0) / Math.max(1, total);
        return `${colors[i]} ${start}% ${stop}%`;
    }).join(',');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "nexus-analytics",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "nexus-toolbar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: "WORKSPACE INTELLIGENCE"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 21,
                                columnNumber: 82
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "Your portfolio at a glance"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 21,
                                columnNumber: 141
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "muted",
                                children: [
                                    "All matching database records · refreshed ",
                                    new Date(data.as_of).toLocaleTimeString()
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 21,
                                columnNumber: 176
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                        lineNumber: 21,
                        columnNumber: 77
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        children: [
                            "Chart period ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                value: days,
                                onChange: (e)=>setDays(Number(e.target.value)),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: 30,
                                        children: "30 days"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 21,
                                        columnNumber: 379
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: 90,
                                        children: "90 days"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 21,
                                        columnNumber: 414
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: 180,
                                        children: "180 days"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 21,
                                        columnNumber: 449
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: 365,
                                        children: "1 year"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 21,
                                        columnNumber: 486
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 21,
                                columnNumber: 312
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                        lineNumber: 21,
                        columnNumber: 292
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                lineNumber: 21,
                columnNumber: 46
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                children: [
                    "Showing last successful refresh. ",
                    error
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                lineNumber: 21,
                columnNumber: 552
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "nexus-metrics",
                children: metrics.map(([label, value, detail, icon], i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].article, {
                        className: `nexus-metric metric-${i}`,
                        initial: reduce ? false : {
                            opacity: 0,
                            y: 12
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        transition: {
                            duration: reduce ? 0 : .3,
                            delay: reduce ? 0 : i * .05
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: label
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 22,
                                        columnNumber: 272
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        name: icon
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 22,
                                        columnNumber: 292
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 22,
                                columnNumber: 267
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: value
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 22,
                                columnNumber: 319
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: detail
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 22,
                                columnNumber: 343
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                href: `#${icon === 'wallet' ? 'payments' : icon === 'payments' && (role === 'admin' || role === 'auditor') ? 'contracts' : icon}`,
                                children: [
                                    "View records ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        name: "arrow",
                                        size: 16
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 22,
                                        columnNumber: 493
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 22,
                                columnNumber: 366
                            }, this)
                        ]
                    }, label, true, {
                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                        lineNumber: 22,
                        columnNumber: 77
                    }, this))
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                lineNumber: 22,
                columnNumber: 2
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "nexus-charts",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                        className: "dash-panel",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        children: "Portfolio activity"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 23,
                                        columnNumber: 72
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: "Tender creation and milestone release in the selected period."
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 23,
                                        columnNumber: 99
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 23,
                                columnNumber: 64
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "nexus-chart-pair",
                                children: [
                                    {
                                        name: 'Tender records created',
                                        key: 'created',
                                        max: maxCreated
                                    },
                                    {
                                        name: 'Payments recorded (ADA)',
                                        key: 'paid',
                                        max: maxPaid
                                    }
                                ].map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                children: c.name
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                lineNumber: 23,
                                                columnNumber: 390
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: `nexus-bars bars-${c.key}`,
                                                "aria-hidden": "true",
                                                children: data.series.map((p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                children: c.key === 'paid' ? (p.paid / 1e6).toLocaleString(undefined, {
                                                                    maximumFractionDigits: 2
                                                                }) : p.created
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                lineNumber: 23,
                                                                columnNumber: 508
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].span, {
                                                                initial: false,
                                                                animate: {
                                                                    height: `${p[c.key] / c.max * 100}%`
                                                                },
                                                                transition: {
                                                                    duration: reduce ? 0 : .4
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                lineNumber: 23,
                                                                columnNumber: 606
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                children: p.from.slice(5)
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                lineNumber: 23,
                                                                columnNumber: 716
                                                            }, this)
                                                        ]
                                                    }, p.from, true, {
                                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                        lineNumber: 23,
                                                        columnNumber: 490
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                lineNumber: 23,
                                                columnNumber: 407
                                            }, this)
                                        ]
                                    }, c.key, true, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 23,
                                        columnNumber: 373
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 23,
                                columnNumber: 194
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("details", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("summary", {
                                        children: "View exact chart data"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 23,
                                        columnNumber: 785
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-table-wrap",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                            className: "dash-table",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "From (UTC)"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                lineNumber: 23,
                                                                columnNumber: 899
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Until (UTC)"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                lineNumber: 23,
                                                                columnNumber: 918
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Records created"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                lineNumber: 23,
                                                                columnNumber: 938
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                children: "Payments"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                lineNumber: 23,
                                                                columnNumber: 962
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                        lineNumber: 23,
                                                        columnNumber: 895
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                    lineNumber: 23,
                                                    columnNumber: 888
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                    children: data.series.map((p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: p.from
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                    lineNumber: 23,
                                                                    columnNumber: 1036
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: p.to
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                    lineNumber: 23,
                                                                    columnNumber: 1053
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: p.created
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                    lineNumber: 23,
                                                                    columnNumber: 1068
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(p.paid)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                                    lineNumber: 23,
                                                                    columnNumber: 1088
                                                                }, this)
                                                            ]
                                                        }, p.from, true, {
                                                            fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                            lineNumber: 23,
                                                            columnNumber: 1019
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                    lineNumber: 23,
                                                    columnNumber: 992
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                            lineNumber: 23,
                                            columnNumber: 858
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 23,
                                        columnNumber: 825
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 23,
                                columnNumber: 776
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                        lineNumber: 23,
                        columnNumber: 32
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                        className: "dash-panel",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "Lifecycle distribution"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 23,
                                columnNumber: 1193
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "nexus-donut",
                                "aria-hidden": "true",
                                style: {
                                    background: total ? `conic-gradient(${donut})` : 'var(--line,#d9dfeb)'
                                },
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: total
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                            lineNumber: 23,
                                            columnNumber: 1353
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                            children: "Tenders"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                            lineNumber: 23,
                                            columnNumber: 1377
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                    lineNumber: 23,
                                    columnNumber: 1348
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 23,
                                columnNumber: 1224
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "nexus-legend",
                                children: phases.map((p, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("i", {
                                                style: {
                                                    background: colors[i]
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                lineNumber: 23,
                                                columnNumber: 1473
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: p === 'waiting' ? 'Verifying' : p
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                lineNumber: 23,
                                                columnNumber: 1508
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: data.phase_counts[p] ?? 0
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                                lineNumber: 23,
                                                columnNumber: 1550
                                            }, this)
                                        ]
                                    }, p, true, {
                                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                        lineNumber: 23,
                                        columnNumber: 1460
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                                lineNumber: 23,
                                columnNumber: 1411
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                        lineNumber: 23,
                        columnNumber: 1161
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
                lineNumber: 23,
                columnNumber: 2
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/WorkspaceAnalytics.tsx",
        lineNumber: 21,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/OperationsDirectory.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>OperationsDirectory
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
function OperationsDirectory({ mode, revision }) {
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all'), [tid, setTid] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [result, setResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true, running = false;
        setResult(null);
        setError('');
        async function load() {
            if (running) return;
            running = true;
            const query = new URLSearchParams({
                offset: String(page * 20),
                limit: '20'
            });
            if (mode === 'jobs') {
                query.set('state', state);
                if (tid) query.set('tender_id', tid);
            }
            try {
                const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`${mode === 'jobs' ? '/admin/job-directory' : '/my/chain-activity'}?${query}`);
                if (live) {
                    setResult(r);
                    setError('');
                }
            } catch (e) {
                if (live) setError(e instanceof Error ? e.message : 'Unable to load records');
            } finally{
                running = false;
            }
        }
        void load();
        const timer = setInterval(load, 20000);
        return ()=>{
            live = false;
            clearInterval(timer);
        };
    }, [
        mode,
        revision,
        state,
        tid,
        page
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                children: mode === 'jobs' ? 'Transaction job directory' : 'Recorded chain activity'
            }, void 0, false, {
                fileName: "[project]/app/components/OperationsDirectory.tsx",
                lineNumber: 11,
                columnNumber: 41
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: mode === 'jobs' ? 'Inspect all recorded jobs, including older failures. Reconcile the chain and local journal before any retry.' : 'Review permitted event history. Open the trust report for transaction provenance.'
            }, void 0, false, {
                fileName: "[project]/app/components/OperationsDirectory.tsx",
                lineNumber: 11,
                columnNumber: 119
            }, this),
            mode === 'jobs' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "browser-filters",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        "aria-label": "Job state",
                        value: state,
                        onChange: (e)=>{
                            setState(e.target.value);
                            setPage(0);
                        },
                        children: [
                            'all',
                            'pending',
                            'running',
                            'done',
                            'failed'
                        ].map((v)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                children: v
                            }, v, false, {
                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 534
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 385
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "number",
                        min: 1,
                        "aria-label": "Filter tender ID",
                        placeholder: "Tender ID",
                        value: tid,
                        onChange: (e)=>{
                            setTid(e.target.value);
                            setPage(0);
                        }
                    }, void 0, false, {
                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 573
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/OperationsDirectory.tsx",
                lineNumber: 11,
                columnNumber: 352
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "callout err",
                role: "alert",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/OperationsDirectory.tsx",
                lineNumber: 11,
                columnNumber: 734
            }, this),
            !result && !error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-skeleton",
                "aria-label": "Loading records"
            }, void 0, false, {
                fileName: "[project]/app/components/OperationsDirectory.tsx",
                lineNumber: 11,
                columnNumber: 803
            }, this) : result && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted",
                        children: [
                            result.total,
                            " matching records"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 875
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-table-wrap",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                            className: "dash-table",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Tender"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1005
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Record"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1020
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "State / reference"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1035
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Recorded"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1061
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Action"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1078
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                                        lineNumber: 11,
                                        columnNumber: 1001
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/app/components/OperationsDirectory.tsx",
                                    lineNumber: 11,
                                    columnNumber: 994
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                    children: result.items.map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            children: r.title
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                            lineNumber: 11,
                                                            columnNumber: 1184
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                            children: [
                                                                "#",
                                                                r.tender_id
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                            lineNumber: 11,
                                                            columnNumber: 1200
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1180
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: 'kind' in r ? `${r.kind} · #${r.id}` : `${r.chain} · ${r.event_type.replaceAll('_', ' ')}`
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1234
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: 'kind' in r ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: `dash-status status-${r.status}`,
                                                                children: r.status
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                                lineNumber: 11,
                                                                columnNumber: 1347
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                children: [
                                                                    r.attempts,
                                                                    " attempts"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                                lineNumber: 11,
                                                                columnNumber: 1415
                                                            }, this)
                                                        ]
                                                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        title: r.reference ?? '',
                                                        children: r.reference ? `${r.reference.slice(0, 12)}…` : 'Not recorded'
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                        lineNumber: 11,
                                                        columnNumber: 1455
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1329
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: new Date('kind' in r ? r.updated_at : r.observed_at).toLocaleString()
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1556
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                            className: "dash-link",
                                                            href: `/tenders/${r.tender_id}#chain-history`,
                                                            children: "Inspect tender →"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                            lineNumber: 11,
                                                            columnNumber: 1635
                                                        }, this),
                                                        'published' in r && r.published && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                            className: "dash-secondary",
                                                            href: `/tenders/${r.tender_id}/report`,
                                                            children: "Trust report"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                            lineNumber: 11,
                                                            columnNumber: 1764
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/OperationsDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1631
                                                }, this)
                                            ]
                                        }, 'kind' in r ? `${r.kind}-${r.id}` : r.id, true, {
                                            fileName: "[project]/app/components/OperationsDirectory.tsx",
                                            lineNumber: 11,
                                            columnNumber: 1134
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/app/components/OperationsDirectory.tsx",
                                    lineNumber: 11,
                                    columnNumber: 1106
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/OperationsDirectory.tsx",
                            lineNumber: 11,
                            columnNumber: 964
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 931
                    }, this),
                    !result.items.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "dash-empty",
                        children: "No matching records."
                    }, void 0, false, {
                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 1914
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "market-pagination",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: !page,
                                onClick: ()=>setPage((p)=>p - 1),
                                children: "Previous"
                            }, void 0, false, {
                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 2000
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "Page ",
                                    page + 1
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 2099
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: (page + 1) * 20 >= result.total,
                                onClick: ()=>setPage((p)=>p + 1),
                                children: "Next"
                            }, void 0, false, {
                                fileName: "[project]/app/components/OperationsDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 2125
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/OperationsDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 1965
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/OperationsDirectory.tsx",
        lineNumber: 11,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/SystemHealth.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SystemHealth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
function SystemHealth() {
    const [probe, setProbe] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [checking, setChecking] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [health, setHealth] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [audit, setAudit] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [rev, setRev] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let alive = true;
        setError('');
        Promise.all([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])('/admin/system-health'),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/admin/account-audit?offset=${page * 50}`)
        ]).then(([h, a])=>{
            if (alive) {
                setHealth(h);
                setAudit(a);
            }
        }).catch((e)=>{
            if (alive) setError(e.message);
        });
        return ()=>{
            alive = false;
        };
    }, [
        rev,
        page
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "nexus-toolbar",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "System health & account audit"
                            }, void 0, false, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 690
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: "Configuration and recorded health signals, not a live blockchain guarantee."
                            }, void 0, false, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 728
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 685
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        onClick: ()=>setRev((v)=>v + 1),
                        children: "Refresh"
                    }, void 0, false, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 816
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/SystemHealth.tsx",
                lineNumber: 4,
                columnNumber: 654
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/SystemHealth.tsx",
                lineNumber: 4,
                columnNumber: 910
            }, this),
            health && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: [
                            "Deployment profile: ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: health.profile
                            }, void 0, false, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 972
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 949
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "nexus-service-grid",
                        children: health.services.map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        children: s.name
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/SystemHealth.tsx",
                                        lineNumber: 4,
                                        columnNumber: 1081
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                        children: s.status
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/SystemHealth.tsx",
                                        lineNumber: 4,
                                        columnNumber: 1098
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        children: s.detail
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/SystemHealth.tsx",
                                        lineNumber: 4,
                                        columnNumber: 1125
                                    }, this)
                                ]
                            }, s.name, true, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 1059
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 999
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "nexus-service-grid",
                        children: [
                            [
                                'Relay jobs',
                                health.relay_jobs
                            ],
                            [
                                'Midnight jobs',
                                health.midnight_jobs
                            ]
                        ].map(([label, counts])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                        children: String(label)
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/SystemHealth.tsx",
                                        lineNumber: 4,
                                        columnNumber: 1333
                                    }, this),
                                    Object.entries(counts).map(([k, v])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            children: [
                                                k,
                                                ": ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    children: v
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 1410
                                                }, this)
                                            ]
                                        }, k, true, {
                                            fileName: "[project]/app/components/SystemHealth.tsx",
                                            lineNumber: 4,
                                            columnNumber: 1394
                                        }, this))
                                ]
                            }, String(label), true, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 1304
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 1160
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-top-actions",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: checking,
                                onClick: async ()=>{
                                    setChecking(true);
                                    try {
                                        setProbe(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])("/admin/system-health/check-cardano", {
                                            method: "POST"
                                        }));
                                    } catch (e) {
                                        setError(e instanceof Error ? e.message : "Probe failed");
                                    } finally{
                                        setChecking(false);
                                    }
                                },
                                children: checking ? "Checking…" : "Check Cardano authentication"
                            }, void 0, false, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 1478
                            }, this),
                            probe && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                role: "status",
                                children: [
                                    probe.status,
                                    " · ",
                                    probe.detail
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 1846
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 1444
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        children: "Account changes"
                    }, void 0, false, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 1911
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-table-wrap",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                            className: "dash-table",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Time"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/SystemHealth.tsx",
                                                lineNumber: 4,
                                                columnNumber: 2009
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Action"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/SystemHealth.tsx",
                                                lineNumber: 4,
                                                columnNumber: 2022
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Actor ID"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/SystemHealth.tsx",
                                                lineNumber: 4,
                                                columnNumber: 2037
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Target ID"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/SystemHealth.tsx",
                                                lineNumber: 4,
                                                columnNumber: 2054
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Reason"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/SystemHealth.tsx",
                                                lineNumber: 4,
                                                columnNumber: 2072
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/SystemHealth.tsx",
                                        lineNumber: 4,
                                        columnNumber: 2005
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                    lineNumber: 4,
                                    columnNumber: 1998
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                    children: audit.map((a)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: new Date(a.created_at).toLocaleString()
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2136
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: a.action
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2186
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: a.actor_id ?? 'System'
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2205
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: a.target_id
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2236
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: a.detail
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                                    lineNumber: 4,
                                                    columnNumber: 2258
                                                }, this)
                                            ]
                                        }, a.id, true, {
                                            fileName: "[project]/app/components/SystemHealth.tsx",
                                            lineNumber: 4,
                                            columnNumber: 2121
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/app/components/SystemHealth.tsx",
                                    lineNumber: 4,
                                    columnNumber: 2100
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/SystemHealth.tsx",
                            lineNumber: 4,
                            columnNumber: 1968
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 1935
                    }, this),
                    !audit.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "No account changes recorded."
                    }, void 0, false, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 2322
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-top-actions",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: !page,
                                onClick: ()=>setPage((v)=>v - 1),
                                children: "Previous"
                            }, void 0, false, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 2392
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: audit.length < 50,
                                onClick: ()=>setPage((v)=>v + 1),
                                children: "Next"
                            }, void 0, false, {
                                fileName: "[project]/app/components/SystemHealth.tsx",
                                lineNumber: 4,
                                columnNumber: 2491
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/SystemHealth.tsx",
                        lineNumber: 4,
                        columnNumber: 2358
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/SystemHealth.tsx",
        lineNumber: 4,
        columnNumber: 622
    }, this);
}
}),
"[project]/app/components/WorkspaceAlerts.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WorkspaceAlerts
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
function WorkspaceAlerts() {
    const [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [revision, setRevision] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let alive = true;
        async function load() {
            try {
                const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/my/notifications?offset=${page * 30}`);
                if (alive) {
                    setData(rows);
                    setError('');
                }
            } catch (e) {
                if (alive) setError(e instanceof Error ? e.message : 'Could not load alerts');
            }
        }
        void load();
        const timer = setInterval(load, 20000);
        return ()=>{
            alive = false;
            clearInterval(timer);
        };
    }, [
        revision,
        page
    ]);
    async function mark(id) {
        setBusy(true);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(id ? `/my/notifications/${id}/read` : '/my/notifications/read-all', {
                method: 'POST'
            });
            setRevision((v)=>v + 1);
            window.dispatchEvent(new Event('ct-notifications'));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not update notification');
        } finally{
            setBusy(false);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "contract-portfolio nexus-inbox",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-panel",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "nexus-toolbar",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        children: "Notifications"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                        lineNumber: 8,
                                        columnNumber: 1024
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        children: "Saved task and outcome alerts. History is retained even after tasks are completed."
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                        lineNumber: 8,
                                        columnNumber: 1046
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                lineNumber: 8,
                                columnNumber: 1019
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: [
                                    data?.unread ?? 0,
                                    " unread"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                lineNumber: 8,
                                columnNumber: 1141
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                        lineNumber: 8,
                        columnNumber: 988
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-top-actions",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                onClick: ()=>setRevision((v)=>v + 1),
                                children: "Refresh"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                lineNumber: 8,
                                columnNumber: 1222
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: busy || !data?.unread,
                                onClick: ()=>void mark(),
                                children: "Mark all as read"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                lineNumber: 8,
                                columnNumber: 1307
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                        lineNumber: 8,
                        columnNumber: 1188
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                lineNumber: 8,
                columnNumber: 960
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "callout err",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                lineNumber: 8,
                columnNumber: 1444
            }, this),
            !data ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Loading alerts…"
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                lineNumber: 8,
                columnNumber: 1503
            }, this) : !data.items.length && !error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "dash-empty",
                children: "No recorded alerts."
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                lineNumber: 8,
                columnNumber: 1553
            }, this) : data.items.map((a)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                    className: `contract-row nexus-alert ${a.read_at ? '' : 'unread'}`,
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "nexus-alert-icon",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: a.title.toLowerCase().includes('award') ? 'outcomes' : 'notifications'
                            }, void 0, false, {
                                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                lineNumber: 8,
                                columnNumber: 1740
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                            lineNumber: 8,
                            columnNumber: 1705
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    children: a.title
                                }, void 0, false, {
                                    fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                    lineNumber: 8,
                                    columnNumber: 1835
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: a.text
                                }, void 0, false, {
                                    fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                    lineNumber: 8,
                                    columnNumber: 1853
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                    children: [
                                        new Date(a.created_at).toLocaleString(),
                                        " · ",
                                        a.read_at ? 'Read' : 'Unread'
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                    lineNumber: 8,
                                    columnNumber: 1868
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                            lineNumber: 8,
                            columnNumber: 1830
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "dash-top-actions",
                            children: [
                                !a.read_at && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    className: "dash-secondary",
                                    disabled: busy,
                                    onClick: ()=>void mark(a.id),
                                    children: "Mark read"
                                }, void 0, false, {
                                    fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                    lineNumber: 8,
                                    columnNumber: 2007
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    className: "btn",
                                    href: a.href,
                                    children: "Open record →"
                                }, void 0, false, {
                                    fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                                    lineNumber: 8,
                                    columnNumber: 2107
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                            lineNumber: 8,
                            columnNumber: 1960
                        }, this)
                    ]
                }, a.id, true, {
                    fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                    lineNumber: 8,
                    columnNumber: 1621
                }, this)),
            data && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-top-actions",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: !page,
                        onClick: ()=>setPage((p)=>p - 1),
                        children: "Previous"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                        lineNumber: 8,
                        columnNumber: 2222
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            "Page ",
                            page + 1
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                        lineNumber: 8,
                        columnNumber: 2321
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: (page + 1) * 30 >= data.total,
                        onClick: ()=>setPage((p)=>p + 1),
                        children: "Next"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                        lineNumber: 8,
                        columnNumber: 2347
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceAlerts.tsx",
                lineNumber: 8,
                columnNumber: 2188
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/WorkspaceAlerts.tsx",
        lineNumber: 8,
        columnNumber: 908
    }, this);
}
}),
"[project]/app/components/ContractPortfolio.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ContractPortfolio
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/contracts.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
const csv = (v)=>`"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;
function ContractPortfolio({ role, mode }) {
    const [items, setItems] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [outcomes, setOutcomes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [filter, setFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('all');
    const [version, setVersion] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let alive = true;
        setLoading(true);
        setError('');
        const load = ()=>Promise.all([
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listContracts"])(),
                mode === 'outcomes' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listOutcomes"])() : Promise.resolve([])
            ]).then(([c, o])=>{
                if (alive) {
                    setItems(c);
                    setOutcomes(o);
                    setError('');
                }
            }).catch((e)=>{
                if (alive) setError(e.message);
            }).finally(()=>{
                if (alive) setLoading(false);
            });
        void load();
        const timer = setInterval(load, 20000);
        window.addEventListener('focus', load);
        return ()=>{
            alive = false;
            clearInterval(timer);
            window.removeEventListener('focus', load);
        };
    }, [
        role,
        version,
        mode
    ]);
    const filtered = items.filter((c)=>(filter === 'all' || c.status === filter) && `${c.title} ${c.supplier?.organization ?? ''} ${c.supplier?.name ?? ''}`.toLowerCase().includes(query.toLowerCase()));
    const bids = outcomes.filter((b)=>b.title.toLowerCase().includes(query.toLowerCase()));
    function exportCsv() {
        const rows = [
            [
                'Tender',
                'Title',
                'Status',
                'Award (lovelace)',
                'Paid (lovelace)',
                'Remaining (lovelace)'
            ],
            ...filtered.map((c)=>[
                    c.id,
                    c.title,
                    c.status,
                    c.winning_bid,
                    c.paid,
                    c.remaining
                ])
        ];
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveFile"])(new Blob([
            rows.map((r)=>r.map(csv).join(',')).join('\r\n')
        ], {
            type: 'text/csv;charset=utf-8'
        }), 'cleantender-contracts.csv');
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "contract-portfolio",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-top-actions",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        onClick: ()=>setVersion((v)=>v + 1),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "refresh"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ContractPortfolio.tsx",
                                lineNumber: 9,
                                columnNumber: 150
                            }, this),
                            " Refresh records"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ContractPortfolio.tsx",
                        lineNumber: 9,
                        columnNumber: 82
                    }, this),
                    mode !== 'outcomes' && mode !== 'notifications' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        onClick: exportCsv,
                        disabled: loading || !!error,
                        children: "Export CSV"
                    }, void 0, false, {
                        fileName: "[project]/app/components/ContractPortfolio.tsx",
                        lineNumber: 9,
                        columnNumber: 243
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ContractPortfolio.tsx",
                lineNumber: 9,
                columnNumber: 48
            }, this),
            error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "alert",
                className: "callout err",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/ContractPortfolio.tsx",
                lineNumber: 9,
                columnNumber: 359
            }, this) : loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-skeleton",
                "aria-label": "Loading contracts"
            }, void 0, false, {
                fileName: "[project]/app/components/ContractPortfolio.tsx",
                lineNumber: 9,
                columnNumber: 423
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: mode === 'outcomes' || mode === 'notifications' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "dash-stats",
                            children: [
                                'won',
                                'not selected',
                                'awaiting outcome'
                            ].map((s)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "dash-stat",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: s
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 647
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: outcomes.filter((b)=>b.state === s).length
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 663
                                        }, this)
                                    ]
                                }, s, true, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 612
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                            lineNumber: 9,
                            columnNumber: 534
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            "aria-label": "Search bid outcomes",
                            placeholder: "Search your bids",
                            value: query,
                            onChange: (e)=>setQuery(e.target.value)
                        }, void 0, false, {
                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                            lineNumber: 9,
                            columnNumber: 734
                        }, this),
                        bids.map((b, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                className: "contract-row",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `outcome-pill outcome-${b.state.replaceAll(' ', '-')}`,
                                                children: b.state
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                lineNumber: 9,
                                                columnNumber: 943
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                children: b.title
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                lineNumber: 9,
                                                columnNumber: 1031
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: [
                                                    "Reveal deadline: ",
                                                    new Date(b.reveal_end).toLocaleString()
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                lineNumber: 9,
                                                columnNumber: 1049
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/ContractPortfolio.tsx",
                                        lineNumber: 9,
                                        columnNumber: 938
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        className: "btn",
                                        href: b.state === 'won' ? `/contracts/${b.tender_id}` : `/tenders/${b.tender_id}`,
                                        children: [
                                            b.state === 'won' ? 'Open contract' : 'View tender',
                                            " →"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/ContractPortfolio.tsx",
                                        lineNumber: 9,
                                        columnNumber: 1128
                                    }, this)
                                ]
                            }, `${b.tender_id}-${i}`, true, {
                                fileName: "[project]/app/components/ContractPortfolio.tsx",
                                lineNumber: 9,
                                columnNumber: 876
                            }, this)),
                        !bids.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "dash-empty",
                            children: "No linked bids yet. Earlier anonymous receipts are still in My receipts."
                        }, void 0, false, {
                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                            lineNumber: 9,
                            columnNumber: 1310
                        }, this)
                    ]
                }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "dash-stats",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "dash-stat",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Contracts"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1474
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: items.length
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1496
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 1447
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "dash-stat",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Recorded contract value"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1560
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(items.reduce((s, c)=>s + (c.winning_bid ?? 0), 0))
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1596
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 1533
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "dash-stat",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Milestones paid"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1698
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(items.reduce((s, c)=>s + c.paid, 0))
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1726
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 1671
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "dash-stat",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Remaining"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1816
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(items.reduce((s, c)=>s + c.remaining, 0))
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 1838
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 1789
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                            lineNumber: 9,
                            columnNumber: 1419
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "browser-filters",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    "aria-label": "Search contracts",
                                    placeholder: "Search contracts or suppliers",
                                    value: query,
                                    onChange: (e)=>setQuery(e.target.value)
                                }, void 0, false, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 1945
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    "aria-label": "Contract status",
                                    value: filter,
                                    onChange: (e)=>setFilter(e.target.value),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "all",
                                            children: "All statuses"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2172
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "awarded",
                                            children: "In progress"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2213
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "completed",
                                            children: "Completed"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2257
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 2080
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                            lineNumber: 9,
                            columnNumber: 1912
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "contract-grid",
                            children: filtered.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                    className: "contract-card",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: `dash-status status-${c.status}`,
                                            children: c.status === 'awarded' ? 'In progress' : c.status
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2410
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            children: c.title
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2513
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            children: role === 'vendor' ? c.buyer?.organization || c.buyer?.name || 'Buyer unavailable' : c.supplier?.organization || c.supplier?.name || 'Supplier identity unresolved'
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2531
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "contract-metrics",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                            children: "Contract value"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                            lineNumber: 9,
                                                            columnNumber: 2727
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(c.winning_bid)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                            lineNumber: 9,
                                                            columnNumber: 2756
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                    lineNumber: 9,
                                                    columnNumber: 2722
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                            children: "Paid"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                            lineNumber: 9,
                                                            columnNumber: 2796
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(c.paid)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                            lineNumber: 9,
                                                            columnNumber: 2815
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                    lineNumber: 9,
                                                    columnNumber: 2791
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2688
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "contract-track",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                style: {
                                                    width: `${Math.min(100, c.winning_bid ? 100 * c.paid / c.winning_bid : 0)}%`
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                lineNumber: 9,
                                                columnNumber: 2881
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2849
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            className: "btn",
                                            href: `/contracts/${c.id}${mode === 'payments' ? '#payments' : ''}`,
                                            children: [
                                                mode === 'payments' ? 'View payments' : c.status === 'completed' ? 'Review completed contract' : 'Continue contract',
                                                " ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                    name: "arrow"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                                    lineNumber: 9,
                                                    columnNumber: 3163
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                                            lineNumber: 9,
                                            columnNumber: 2971
                                        }, this)
                                    ]
                                }, c.id, true, {
                                    fileName: "[project]/app/components/ContractPortfolio.tsx",
                                    lineNumber: 9,
                                    columnNumber: 2364
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                            lineNumber: 9,
                            columnNumber: 2316
                        }, this),
                        !filtered.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "dash-empty",
                            children: "No matching awarded contracts."
                        }, void 0, false, {
                            fileName: "[project]/app/components/ContractPortfolio.tsx",
                            lineNumber: 9,
                            columnNumber: 3229
                        }, this)
                    ]
                }, void 0, true)
            }, void 0, false)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/ContractPortfolio.tsx",
        lineNumber: 9,
        columnNumber: 8
    }, this);
}
}),
"[project]/app/components/AccountDirectory.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AccountDirectory
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
function AccountDirectory({ revision }) {
    const [q, setQ] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [role, setRole] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        setLoading(true);
        setError("");
        const timer = setTimeout(()=>{
            const params = new URLSearchParams({
                q,
                offset: String(page * 20),
                limit: "20"
            });
            if (role) params.set("role", role);
            if (state) params.set("state", state);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/admin/account-directory?${params}`).then((d)=>{
                if (live) setData(d);
            }).catch((e)=>{
                if (live) {
                    setData(null);
                    setError(e.message);
                }
            }).finally(()=>{
                if (live) setLoading(false);
            });
        }, 200);
        return ()=>{
            live = false;
            clearTimeout(timer);
        };
    }, [
        q,
        role,
        state,
        page,
        revision
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "account-directory",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "dash-stats",
                children: [
                    [
                        "Total accounts",
                        data?.all_count
                    ],
                    [
                        "Active",
                        data?.active
                    ],
                    [
                        "Suspended",
                        data?.suspended
                    ]
                ].map(([label, n])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-stat",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: label
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 220
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: n ?? "—"
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 240
                            }, this)
                        ]
                    }, label, true, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 181
                    }, this))
            }, void 0, false, {
                fileName: "[project]/app/components/AccountDirectory.tsx",
                lineNumber: 11,
                columnNumber: 44
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "browser-filters",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        "aria-label": "Search accounts",
                        placeholder: "Name, email or organization",
                        value: q,
                        onChange: (e)=>{
                            setQ(e.target.value);
                            setPage(0);
                        }
                    }, void 0, false, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 312
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        "aria-label": "Filter role",
                        value: role,
                        onChange: (e)=>{
                            setRole(e.target.value);
                            setPage(0);
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "",
                                children: "All roles"
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 548
                            }, this),
                            [
                                "buyer",
                                "vendor",
                                "auditor",
                                "admin"
                            ].map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    children: r
                                }, r, false, {
                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                    lineNumber: 11,
                                    columnNumber: 628
                                }, this))
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 450
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                        "aria-label": "Account status",
                        value: state,
                        onChange: (e)=>{
                            setState(e.target.value);
                            setPage(0);
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "",
                                children: "All statuses"
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 770
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "active",
                                children: "Active"
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 808
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                value: "suspended",
                                children: "Suspended"
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 846
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 667
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/AccountDirectory.tsx",
                lineNumber: 11,
                columnNumber: 279
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "dash-error",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/AccountDirectory.tsx",
                lineNumber: 11,
                columnNumber: 913
            }, this),
            loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "status",
                children: "Loading accounts…"
            }, void 0, false, {
                fileName: "[project]/app/components/AccountDirectory.tsx",
                lineNumber: 11,
                columnNumber: 973
            }, this) : data && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted",
                        children: [
                            data.total,
                            " matching accounts"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 1020
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-table-wrap",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                            className: "dash-table",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Account"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1149
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Role"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1165
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Status"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1178
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Last sign-in"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1193
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                children: "Manage"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                                lineNumber: 11,
                                                columnNumber: 1214
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/AccountDirectory.tsx",
                                        lineNumber: 11,
                                        columnNumber: 1145
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                    lineNumber: 11,
                                    columnNumber: 1138
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                    children: data.items.map((u)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            children: u.full_name
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/AccountDirectory.tsx",
                                                            lineNumber: 11,
                                                            columnNumber: 1287
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                            children: u.email
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/AccountDirectory.tsx",
                                                            lineNumber: 11,
                                                            columnNumber: 1307
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                            children: u.organization || "No organization"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/AccountDirectory.tsx",
                                                            lineNumber: 11,
                                                            columnNumber: 1331
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1283
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `dash-status status-${u.role}`,
                                                        children: u.role
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/AccountDirectory.tsx",
                                                        lineNumber: 11,
                                                        columnNumber: 1390
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1386
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `dash-status ${u.is_active ? "status-open" : "status-cancelled"}`,
                                                        children: u.is_active ? "Active" : "Suspended"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/AccountDirectory.tsx",
                                                        lineNumber: 11,
                                                        columnNumber: 1463
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1459
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: u.last_login_at ? new Date(u.last_login_at).toLocaleString() : "Not recorded"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1589
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        className: "dash-secondary",
                                                        href: `/admin/users/${u.id}`,
                                                        children: "Manage account →"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/AccountDirectory.tsx",
                                                        lineNumber: 11,
                                                        columnNumber: 1677
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                                    lineNumber: 11,
                                                    columnNumber: 1673
                                                }, this)
                                            ]
                                        }, u.id, true, {
                                            fileName: "[project]/app/components/AccountDirectory.tsx",
                                            lineNumber: 11,
                                            columnNumber: 1268
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/app/components/AccountDirectory.tsx",
                                    lineNumber: 11,
                                    columnNumber: 1242
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/AccountDirectory.tsx",
                            lineNumber: 11,
                            columnNumber: 1108
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 1075
                    }, this),
                    !data.items.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "dash-empty",
                        children: "No accounts match your filters."
                    }, void 0, false, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 1818
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-top-actions",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: page === 0,
                                onClick: ()=>setPage((p)=>p - 1),
                                children: "Previous"
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 1914
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "Page ",
                                    page + 1,
                                    " of ",
                                    Math.max(1, Math.ceil(data.total / 20))
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 2016
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: (page + 1) * 20 >= data.total,
                                onClick: ()=>setPage((p)=>p + 1),
                                children: "Next"
                            }, void 0, false, {
                                fileName: "[project]/app/components/AccountDirectory.tsx",
                                lineNumber: 11,
                                columnNumber: 2084
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/AccountDirectory.tsx",
                        lineNumber: 11,
                        columnNumber: 1880
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/AccountDirectory.tsx",
        lineNumber: 11,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/UserNav.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>UserNav
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
function UserNav() {
    const { user, logout } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const path = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    const reduced = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>setOpen(false), [
        path,
        user?.id
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const outside = (e)=>{
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        const key = (e)=>{
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", key);
        return ()=>{
            document.removeEventListener("pointerdown", outside);
            document.removeEventListener("keydown", key);
        };
    }, []);
    if (!user) return null;
    const label = user.organization || user.full_name;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "account-menu-wrap",
        ref: ref,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: "account-trigger",
                type: "button",
                "aria-expanded": open,
                "aria-label": "Account menu",
                onClick: ()=>setOpen((v)=>!v),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: `account-avatar role-${user.role}`,
                        children: user.full_name.slice(0, 1).toUpperCase()
                    }, void 0, false, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 180
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "account-name",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: label
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 312
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: user.role
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 326
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 281
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                        "aria-hidden": "true",
                        viewBox: "0 0 16 16",
                        width: "16",
                        height: "16",
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: "1.5",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            d: "m4 6 4 4 4-4"
                        }, void 0, false, {
                            fileName: "[project]/app/components/UserNav.tsx",
                            lineNumber: 13,
                            columnNumber: 478
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 359
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/UserNav.tsx",
                lineNumber: 13,
                columnNumber: 54
            }, this),
            open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].div, {
                className: "account-dropdown",
                initial: reduced ? false : {
                    opacity: 0,
                    y: -4
                },
                animate: {
                    opacity: 1,
                    y: 0
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "account-summary",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: [
                                    "SIGNED IN AS ",
                                    user.role.toUpperCase()
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 665
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: user.full_name
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 740
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: user.email
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 763
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 632
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        href: `/dashboard/${user.role}`,
                        onClick: ()=>setOpen(false),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "overview"
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 864
                            }, this),
                            "My workspace"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 796
                    }, this),
                    user.role === "buyer" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        href: "/tenders?view=mine",
                        onClick: ()=>setOpen(false),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "tenders"
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 991
                            }, this),
                            "My tenders"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 930
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        href: "/account",
                        onClick: ()=>setOpen(false),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "overview"
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 1084
                            }, this),
                            "My account"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 1033
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        href: "/help",
                        onClick: ()=>setOpen(false),
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "actions"
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 1174
                            }, this),
                            "Help centre"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 1126
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "signout-action",
                        type: "button",
                        onClick: logout,
                        children: [
                            "Sign out all sessions ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "arrow",
                                size: 17
                            }, void 0, false, {
                                fileName: "[project]/app/components/UserNav.tsx",
                                lineNumber: 13,
                                columnNumber: 1304
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/UserNav.tsx",
                        lineNumber: 13,
                        columnNumber: 1216
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/UserNav.tsx",
                lineNumber: 13,
                columnNumber: 524
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/UserNav.tsx",
        lineNumber: 13,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/WalletButton.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WalletButton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/walletContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
function WalletButton() {
    const { isConnected, shortAddress, address, walletName, balanceAda, network, openModal, disconnect } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWallet"])();
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [copy, setCopy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const out = (e)=>{
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        const key = (e)=>{
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", out);
        document.addEventListener("keydown", key);
        return ()=>{
            document.removeEventListener("pointerdown", out);
            document.removeEventListener("keydown", key);
        };
    }, []);
    if (!isConnected) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        className: "wallet-trigger",
        type: "button",
        "aria-label": "Connect payout wallet",
        onClick: openModal,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                name: "wallet"
            }, void 0, false, {
                fileName: "[project]/app/components/WalletButton.tsx",
                lineNumber: 7,
                columnNumber: 129
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                children: "Connect wallet"
            }, void 0, false, {
                fileName: "[project]/app/components/WalletButton.tsx",
                lineNumber: 7,
                columnNumber: 152
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/WalletButton.tsx",
        lineNumber: 7,
        columnNumber: 25
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "account-menu-wrap",
        ref: ref,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: "wallet-trigger connected",
                type: "button",
                onClick: ()=>setOpen((v)=>!v),
                "aria-expanded": open,
                "aria-label": "Connected wallet details",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "wallet"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WalletButton.tsx",
                        lineNumber: 8,
                        columnNumber: 201
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            balanceAda,
                            " ADA"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WalletButton.tsx",
                        lineNumber: 8,
                        columnNumber: 224
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WalletButton.tsx",
                lineNumber: 8,
                columnNumber: 54
            }, this),
            open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "account-dropdown wallet-dropdown",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "account-summary",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: "PAYOUT WALLET"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WalletButton.tsx",
                                lineNumber: 8,
                                columnNumber: 352
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: walletName
                            }, void 0, false, {
                                fileName: "[project]/app/components/WalletButton.tsx",
                                lineNumber: 8,
                                columnNumber: 402
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: network
                            }, void 0, false, {
                                fileName: "[project]/app/components/WalletButton.tsx",
                                lineNumber: 8,
                                columnNumber: 421
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                title: address ?? undefined,
                                children: shortAddress
                            }, void 0, false, {
                                fileName: "[project]/app/components/WalletButton.tsx",
                                lineNumber: 8,
                                columnNumber: 445
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WalletButton.tsx",
                        lineNumber: 8,
                        columnNumber: 319
                    }, this),
                    address && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: async ()=>{
                            try {
                                await navigator.clipboard.writeText(address);
                                setCopy("Address copied");
                            } catch  {
                                setCopy("Could not copy address");
                            }
                        },
                        children: [
                            "Copy address ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "receipts",
                                size: 17
                            }, void 0, false, {
                                fileName: "[project]/app/components/WalletButton.tsx",
                                lineNumber: 8,
                                columnNumber: 691
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/WalletButton.tsx",
                        lineNumber: 8,
                        columnNumber: 517
                    }, this),
                    copy && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "status",
                        className: "muted",
                        children: copy
                    }, void 0, false, {
                        fileName: "[project]/app/components/WalletButton.tsx",
                        lineNumber: 8,
                        columnNumber: 743
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "signout-action",
                        type: "button",
                        onClick: ()=>{
                            disconnect();
                            setOpen(false);
                            setCopy("");
                        },
                        children: "Disconnect wallet"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WalletButton.tsx",
                        lineNumber: 8,
                        columnNumber: 789
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WalletButton.tsx",
                lineNumber: 8,
                columnNumber: 269
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/WalletButton.tsx",
        lineNumber: 8,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/AccountControls.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AccountControls
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UserNav$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UserNav.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WalletButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/WalletButton.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
function AccountControls() {
    const { user, isLoading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    if (isLoading) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: "muted sm",
        children: "Checking session…"
    }, void 0, false, {
        fileName: "[project]/app/components/AccountControls.tsx",
        lineNumber: 15,
        columnNumber: 24
    }, this);
    if (!user) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "nav-actions",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                    href: "/login",
                    className: "nav-signin",
                    children: "Sign in"
                }, void 0, false, {
                    fileName: "[project]/app/components/AccountControls.tsx",
                    lineNumber: 19,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                    href: "/register",
                    className: "btn btn-sm",
                    children: "Join as vendor"
                }, void 0, false, {
                    fileName: "[project]/app/components/AccountControls.tsx",
                    lineNumber: 22,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/components/AccountControls.tsx",
            lineNumber: 18,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "nav-actions",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UserNav$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/app/components/AccountControls.tsx",
                lineNumber: 31,
                columnNumber: 7
            }, this),
            user.role === "vendor" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WalletButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/app/components/AccountControls.tsx",
                lineNumber: 32,
                columnNumber: 36
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/AccountControls.tsx",
        lineNumber: 30,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/components/WalletModal.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WalletModal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/walletContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
function WalletModal() {
    const { isModalOpen, closeModal, availableWallets, connect, isConnecting, error, openModal } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWallet"])();
    const reduced = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const dialog = ref.current;
        if (isModalOpen && !dialog?.open) dialog?.showModal();
        if (!isModalOpen && dialog?.open) dialog.close();
    }, [
        isModalOpen
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
        ref: ref,
        className: "wallet-dialog",
        "aria-labelledby": "wallet-heading",
        onCancel: (e)=>{
            e.preventDefault();
            closeModal();
        },
        onClick: (e)=>{
            if (e.target === e.currentTarget) closeModal();
        },
        children: isModalOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].div, {
            initial: reduced ? false : {
                opacity: 0,
                y: 8
            },
            animate: {
                opacity: 1,
                y: 0
            },
            className: "wallet-dialog-content",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "wallet-icon",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "wallet",
                                size: 26
                            }, void 0, false, {
                                fileName: "[project]/app/components/WalletModal.tsx",
                                lineNumber: 11,
                                columnNumber: 165
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/app/components/WalletModal.tsx",
                            lineNumber: 11,
                            columnNumber: 136
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            "aria-label": "Close wallet selection",
                            type: "button",
                            className: "icon-button",
                            onClick: closeModal,
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "close"
                            }, void 0, false, {
                                fileName: "[project]/app/components/WalletModal.tsx",
                                lineNumber: 11,
                                columnNumber: 307
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/app/components/WalletModal.tsx",
                            lineNumber: 11,
                            columnNumber: 204
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 11,
                    columnNumber: 128
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    id: "wallet-heading",
                    children: "Connect a payout wallet"
                }, void 0, false, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 11,
                    columnNumber: 347
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    children: "Use a Cardano Preprod wallet to receive testnet payments. CleanTender never asks for your recovery phrase."
                }, void 0, false, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 11,
                    columnNumber: 399
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "callout info",
                    children: "The MVP uses platform-managed escrow signing. Your browser wallet supplies your payout address."
                }, void 0, false, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 11,
                    columnNumber: 512
                }, this),
                error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    role: "alert",
                    className: "err",
                    children: error
                }, void 0, false, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 11,
                    columnNumber: 651
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "wallet-list-heading",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                            children: "Installed wallets"
                        }, void 0, false, {
                            fileName: "[project]/app/components/WalletModal.tsx",
                            lineNumber: 12,
                            columnNumber: 39
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            className: "dash-secondary",
                            type: "button",
                            onClick: openModal,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    name: "refresh",
                                    size: 16
                                }, void 0, false, {
                                    fileName: "[project]/app/components/WalletModal.tsx",
                                    lineNumber: 12,
                                    columnNumber: 132
                                }, this),
                                " Scan again"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/WalletModal.tsx",
                            lineNumber: 12,
                            columnNumber: 63
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 12,
                    columnNumber: 2
                }, this),
                !availableWallets.some((w)=>w.isInstalled) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "dash-empty",
                    children: "No compatible extension detected. Install a Cardano wallet, select Preprod, then refresh this page."
                }, void 0, false, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 13,
                    columnNumber: 45
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "wallet-options",
                    children: availableWallets.filter((w)=>w.isInstalled).map((w)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            className: "wallet-option",
                            type: "button",
                            disabled: isConnecting,
                            onClick: ()=>void connect(w.key).catch(()=>undefined),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    name: "wallet"
                                }, void 0, false, {
                                    fileName: "[project]/app/components/WalletModal.tsx",
                                    lineNumber: 14,
                                    columnNumber: 223
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                            children: w.name
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WalletModal.tsx",
                                            lineNumber: 14,
                                            columnNumber: 252
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                            children: "Detected in your browser"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WalletModal.tsx",
                                            lineNumber: 14,
                                            columnNumber: 267
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/WalletModal.tsx",
                                    lineNumber: 14,
                                    columnNumber: 246
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: isConnecting ? "Connecting…" : "Connect"
                                }, void 0, false, {
                                    fileName: "[project]/app/components/WalletModal.tsx",
                                    lineNumber: 14,
                                    columnNumber: 313
                                }, this)
                            ]
                        }, w.key, true, {
                            fileName: "[project]/app/components/WalletModal.tsx",
                            lineNumber: 14,
                            columnNumber: 84
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/app/components/WalletModal.tsx",
                    lineNumber: 14,
                    columnNumber: 2
                }, this),
                availableWallets.some((w)=>!w.isInstalled) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            className: "wallet-list-heading",
                            children: "Get a wallet"
                        }, void 0, false, {
                            fileName: "[project]/app/components/WalletModal.tsx",
                            lineNumber: 15,
                            columnNumber: 47
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "wallet-options",
                            children: availableWallets.filter((w)=>!w.isInstalled && w.storeUrl).map((w)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    className: "wallet-option",
                                    href: w.storeUrl,
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            name: "wallet"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WalletModal.tsx",
                                            lineNumber: 15,
                                            columnNumber: 296
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                    children: w.name
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/WalletModal.tsx",
                                                    lineNumber: 15,
                                                    columnNumber: 325
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                    children: "Not installed"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/WalletModal.tsx",
                                                    lineNumber: 15,
                                                    columnNumber: 340
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/WalletModal.tsx",
                                            lineNumber: 15,
                                            columnNumber: 319
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            name: "external"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/WalletModal.tsx",
                                            lineNumber: 15,
                                            columnNumber: 375
                                        }, this)
                                    ]
                                }, w.key, true, {
                                    fileName: "[project]/app/components/WalletModal.tsx",
                                    lineNumber: 15,
                                    columnNumber: 195
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/app/components/WalletModal.tsx",
                            lineNumber: 15,
                            columnNumber: 100
                        }, this)
                    ]
                }, void 0, true)
            ]
        }, void 0, true, {
            fileName: "[project]/app/components/WalletModal.tsx",
            lineNumber: 11,
            columnNumber: 16
        }, this)
    }, void 0, false, {
        fileName: "[project]/app/components/WalletModal.tsx",
        lineNumber: 10,
        columnNumber: 9
    }, this);
}
}),
"[project]/content/site.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Editable public website copy. No secrets, private operator instructions or fabricated activity. */ __turbopack_context__.s([
    "about",
    ()=>about,
    "brand",
    ()=>brand,
    "footerCopy",
    ()=>footerCopy,
    "footerGroups",
    ()=>footerGroups,
    "home",
    ()=>home,
    "navigation",
    ()=>navigation
]);
const brand = {
    name: 'CleanTender',
    company: 'Horosyx',
    team: 'Team Horous',
    tagline: 'Procurement, with a clearer way forward.',
    description: 'A testnet procurement platform for sealed bidding, documented awards and milestone-based payments.',
    projectStatus: 'Hackathon prototype · Testnet only',
    // TODO(owner): supply confirmed details. Empty values are deliberately not rendered.
    contactEmail: '',
    website: '',
    socialLinks: [],
    members: [
        {
            name: 'Achintha Sewmina Gamage',
            role: 'Project credit',
            initials: 'AS',
            photo: '',
            bio: '',
            github: 'Sewmina-as',
            profileUrl: 'https://github.com/Sewmina-as'
        }
    ]
};
const navigation = [
    [
        'Explore',
        '/tenders'
    ],
    [
        'Public records',
        '/transparency'
    ],
    [
        'How it works',
        '/guide'
    ],
    [
        'About',
        '/about'
    ],
    [
        'Help',
        '/help'
    ]
];
const footerCopy = {
    title: "Ready for a clearer process?",
    description: "Find an opportunity or learn how to participate.",
    action: "Get started",
    credits: "Project credits"
};
const footerGroups = [
    {
        title: 'Explore',
        links: [
            [
                'Tender marketplace',
                '/tenders'
            ],
            [
                'Public records',
                '/transparency'
            ],
            [
                'How it works',
                '/guide'
            ]
        ]
    },
    {
        title: 'Get started',
        links: [
            [
                'Buyer guide',
                '/guide/buyer'
            ],
            [
                'Vendor guide',
                '/guide/vendor'
            ],
            [
                'Visitor guide',
                '/guide/visitor'
            ],
            [
                'Help centre',
                '/help'
            ]
        ]
    },
    {
        title: 'Horosyx',
        links: [
            [
                'About & team',
                '/about'
            ],
            [
                'Privacy & safety',
                '/privacy'
            ],
            [
                'Accessibility',
                '/accessibility'
            ]
        ]
    }
];
const home = {
    eyebrow: 'A NEW APPROACH TO PROCUREMENT',
    headline: [
        'Fair competition.',
        'Clear decisions.'
    ],
    intro: 'Publish opportunities, compete with confidential bids and follow awarded contracts through delivery and payment. One place for buyers, suppliers and independent reviewers.',
    primary: 'Explore tenders',
    secondary: 'See how it works',
    signedIn: 'My workspace',
    artLabel: 'SEALED BIDS / VERIFIED AWARDS',
    artCaption: 'Illustration of the procurement lifecycle',
    manifesto: {
        eyebrow: 'THE IDEA',
        title: 'Trust should be built into the process.',
        text: 'A tender is more than a price. It is a series of decisions, obligations and payments. CleanTender brings those steps together, so participants can understand who does what and what has been recorded.'
    },
    features: [
        {
            number: '01',
            icon: 'lock',
            tag: 'CONFIDENTIAL BIDDING',
            title: 'Compete on your terms.',
            text: 'A sealed bid records a commitment rather than an amount. Suppliers reveal their original bid when the bidding window has closed.',
            link: 'Learn about sealed bids',
            href: '/guide/vendor',
            tone: 'violet'
        },
        {
            number: '02',
            icon: 'approvals',
            tag: 'ACCOUNTABLE CONTRACTS',
            title: 'Deliver with confidence.',
            text: 'After an award, authorized participants can identify the winning supplier, submit evidence and review milestones before payment.',
            link: 'Explore the buyer journey',
            href: '/guide/buyer',
            tone: 'aqua'
        },
        {
            number: '03',
            icon: 'activity',
            tag: 'PUBLIC RECORDS',
            title: 'Follow the outcome.',
            text: 'Explore published tender records and recorded awards. Inspect available transaction references instead of relying on a success message alone.',
            link: 'View public records',
            href: '/transparency',
            tone: 'blue'
        }
    ],
    stages: [
        {
            number: '01',
            title: 'Publish',
            label: 'Set the terms',
            text: 'The buyer sets the scope, budget, milestones and deadlines. The platform coordinates testnet escrow and the bidding contract.',
            detail: 'Published tender',
            icon: 'tenders'
        },
        {
            number: '02',
            title: 'Bid',
            label: 'Keep the price sealed',
            text: 'Suppliers send a commitment and save their private receipt. Bid amounts are not publicly shown during bidding.',
            detail: 'Commitment recorded',
            icon: 'lock'
        },
        {
            number: '03',
            title: 'Award',
            label: 'Reveal and verify',
            text: 'Suppliers reveal their original bids. Midnight verifies eligible bids; the platform records the winning result and identifies the linked supplier when available.',
            detail: 'Verified award record',
            icon: 'outcomes'
        },
        {
            number: '04',
            title: 'Deliver',
            label: 'Review the work',
            text: 'The winning supplier submits evidence. The buyer reviews it and the assigned auditor independently authorizes eligible milestones.',
            detail: 'Independent review',
            icon: 'approvals'
        },
        {
            number: '05',
            title: 'Settle',
            label: 'Follow the payment',
            text: 'Authorized payments are processed using Cardano testnet escrow. Recorded transactions and eligible refunds can be inspected.',
            detail: 'Recorded settlement',
            icon: 'payments'
        }
    ],
    roles: [
        {
            role: 'buyer',
            title: 'I need to procure',
            text: 'Create tenders, manage awarded suppliers and review delivery.',
            href: '/guide/buyer',
            icon: 'tenders'
        },
        {
            role: 'vendor',
            title: 'I want to supply',
            text: 'Find opportunities, submit sealed bids and manage contracts.',
            href: '/guide/vendor',
            icon: 'wallet'
        },
        {
            role: 'visitor',
            title: 'I want to understand',
            text: 'Browse published opportunities and inspect recorded outcomes.',
            href: '/guide/visitor',
            icon: 'search'
        }
    ],
    networks: [
        {
            name: 'Midnight',
            description: 'Bid commitments and eligible winner selection',
            href: 'https://midnight.network/'
        },
        {
            name: 'Cardano',
            description: 'Testnet escrow and milestone payments',
            href: 'https://cardano.org/'
        }
    ],
    limits: 'CleanTender is a testnet prototype. It uses platform-managed signing wallets and a trusted relay; the database operator can access the private bid-account association. It does not provide independent cross-chain proofs or real-money procurement.',
    sections: {
        process: {
            eyebrow: 'THE PROCESS',
            title: [
                'From opportunity',
                'to outcome.'
            ],
            description: 'Five steps, distinct responsibilities. Explore each stage without needing to understand the underlying networks.'
        },
        market: {
            eyebrow: 'LIVE MARKETPLACE',
            title: [
                'Find your next',
                'opportunity.'
            ],
            description: 'Explore published tenders directly from the installation.',
            action: 'Browse all tenders'
        },
        technology: {
            eyebrow: 'THE TECHNOLOGY',
            title: [
                'Two networks.',
                'One workflow.'
            ],
            action: 'Understand privacy & safety'
        },
        help: {
            eyebrow: 'GET STARTED',
            primary: 'Read the guides',
            secondary: 'Visit help centre'
        }
    },
    help: {
        title: 'Your first step starts here.',
        text: 'Choose a role guide for step-by-step instructions, or find answers to wallet, bid receipt and transaction questions.'
    }
};
const about = {
    eyebrow: 'ABOUT HOROSYX',
    title: 'Make trust verifiable.',
    intro: 'CleanTender is a procurement technology project by Team Horous, under the Horosyx brand. We are exploring how confidential bidding and documented decisions can support a clearer procurement process.',
    vision: {
        title: 'A fairer way to compete.',
        text: 'We envision a process in which suppliers can compete on their offers, procurement teams can explain decisions and the public can follow published outcomes.'
    },
    mission: {
        title: 'Make the complex understandable.',
        text: 'Bring sealed bids, documented awards, evidence review and milestone settlement into one accessible service, without requiring users to understand blockchain internals.'
    },
    principles: [
        {
            title: 'Fair competition',
            text: 'Separate bid submission from price disclosure.',
            icon: 'lock'
        },
        {
            title: 'Accountability',
            text: 'Separate delivery review, independent authorization and recorded payment.',
            icon: 'approvals'
        },
        {
            title: 'Clarity',
            text: 'Show the next action, responsible role and recorded status in plain language.',
            icon: 'tenders'
        }
    ],
    status: 'A hackathon prototype using Midnight and Cardano Preprod. Not a production procurement service. Legal compliance, independent cross-chain verification and real-money operation are not established.',
    // TODO(owner): replace with confirmed project history, member roles, photo URLs and support details.
    history: ''
};
}),
"[project]/app/components/NotificationBell.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>NotificationBell
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
function NotificationBell() {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!user) return;
        let alive = true;
        const uid = user.id;
        const load = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])('/my/notifications?limit=1').then((v)=>{
                if (alive) setState({
                    uid,
                    count: v.unread
                });
            }).catch(()=>{});
        void load();
        const t = setInterval(load, 30000);
        window.addEventListener('ct-notifications', load);
        return ()=>{
            alive = false;
            clearInterval(t);
            window.removeEventListener('ct-notifications', load);
        };
    }, [
        user?.id
    ]);
    if (!user) return null;
    const count = state?.uid === user.id ? state.count : 0;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
        className: "icon-button nexus-bell",
        href: `/dashboard/${user.role}#notifications`,
        "aria-label": `Notifications (${count} unread)`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                name: "notifications"
            }, void 0, false, {
                fileName: "[project]/app/components/NotificationBell.tsx",
                lineNumber: 3,
                columnNumber: 741
            }, this),
            count > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                children: count > 99 ? '99+' : count
            }, void 0, false, {
                fileName: "[project]/app/components/NotificationBell.tsx",
                lineNumber: 3,
                columnNumber: 781
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/NotificationBell.tsx",
        lineNumber: 3,
        columnNumber: 609
    }, this);
}
}),
"[project]/app/components/ThemeControl.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ThemeControl,
    "themeKey",
    ()=>themeKey
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
'use client';
;
;
const themeKey = 'cleantender_appearance';
function ThemeControl() {
    const [value, setValue] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('system');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const apply = ()=>{
            let pref = 'system';
            try {
                const v = localStorage.getItem(themeKey);
                if (v === 'light' || v === 'dark') pref = v;
            } catch  {}
            setValue(pref);
            document.documentElement.dataset.theme = pref === 'system' ? mq.matches ? 'dark' : 'light' : pref;
        };
        apply();
        mq.addEventListener('change', apply);
        window.addEventListener('storage', apply);
        return ()=>{
            mq.removeEventListener('change', apply);
            window.removeEventListener('storage', apply);
        };
    }, []);
    function change(pref) {
        setValue(pref);
        try {
            localStorage.setItem(themeKey, pref);
        } catch  {}
        document.documentElement.dataset.theme = pref === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light' : pref;
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
        className: "appearance-control",
        title: "Appearance",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                "aria-hidden": "true",
                children: value === 'dark' ? '◐' : value === 'light' ? '☀' : '◑'
            }, void 0, false, {
                fileName: "[project]/app/components/ThemeControl.tsx",
                lineNumber: 9,
                columnNumber: 66
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                value: value,
                "aria-label": "Appearance",
                onChange: (e)=>change(e.target.value),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                        value: "system",
                        children: "System"
                    }, void 0, false, {
                        fileName: "[project]/app/components/ThemeControl.tsx",
                        lineNumber: 9,
                        columnNumber: 239
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                        value: "light",
                        children: "Light"
                    }, void 0, false, {
                        fileName: "[project]/app/components/ThemeControl.tsx",
                        lineNumber: 9,
                        columnNumber: 277
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                        value: "dark",
                        children: "Dark"
                    }, void 0, false, {
                        fileName: "[project]/app/components/ThemeControl.tsx",
                        lineNumber: 9,
                        columnNumber: 313
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ThemeControl.tsx",
                lineNumber: 9,
                columnNumber: 142
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/ThemeControl.tsx",
        lineNumber: 9,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/SiteHeader.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SiteHeader
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$AccountControls$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/AccountControls.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WalletModal$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/WalletModal.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$site$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/content/site.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$NotificationBell$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/NotificationBell.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ThemeControl$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/ThemeControl.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
;
function SiteHeader(_props) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const path = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])() ?? "/";
    const reduced = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>setOpen(false), [
        path,
        user?.id
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const close = (e)=>{
            if (e.key === "Escape") setOpen(false);
        };
        const outside = (e)=>{
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("keydown", close);
        document.addEventListener("pointerdown", outside);
        return ()=>{
            document.removeEventListener("keydown", close);
            document.removeEventListener("pointerdown", outside);
        };
    }, []);
    const [profile, setProfile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/config/chain`, {
            cache: "no-store",
            signal: AbortSignal.timeout(10000)
        }).then((r)=>r.ok ? r.json() : null).then((v)=>{
            if (live && v) setProfile(v.profile ?? "");
        }).catch(()=>{});
        return ()=>{
            live = false;
        };
    }, []);
    const links = user ? [
        [
            "Workspace",
            `/dashboard/${user.role}`
        ],
        ...__TURBOPACK__imported__module__$5b$project$5d2f$content$2f$site$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["navigation"]
    ] : [
        ...__TURBOPACK__imported__module__$5b$project$5d2f$content$2f$site$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["navigation"],
        [
            "Join as vendor",
            "/register"
        ]
    ];
    const active = (href)=>path === href || path.startsWith(`${href}/`);
    const skipToMain = (e)=>{
        const main = document.querySelector("main");
        if (!main) return;
        e.preventDefault();
        main.tabIndex = -1;
        main.focus({
            preventScroll: true
        });
        main.scrollIntoView({
            block: "start",
            behavior: "instant"
        });
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                href: "#main-content",
                onClick: skipToMain,
                className: "ct-skip-link",
                children: "Skip to main content"
            }, void 0, false, {
                fileName: "[project]/app/components/SiteHeader.tsx",
                lineNumber: 26,
                columnNumber: 11
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: `product-nav ${path === "/" ? "editorial-nav" : ""}`,
                ref: ref,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        className: "product-nav-inner",
                        "aria-label": "Main navigation",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: "/",
                                className: "logo",
                                "aria-label": "CleanTender home",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "logo-mark",
                                        "aria-hidden": "true"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 308
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "brand-wordmark",
                                        children: [
                                            __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$site$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brand"].name,
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: [
                                                    "BY ",
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$site$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["brand"].company.toUpperCase()
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/SiteHeader.tsx",
                                                lineNumber: 26,
                                                columnNumber: 401
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 356
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/SiteHeader.tsx",
                                lineNumber: 26,
                                columnNumber: 246
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "product-nav-links",
                                id: "desktop-nav",
                                children: links.filter(([, href])=>href !== "/register").map(([label, href])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        href: href,
                                        "aria-current": active(href) ? "page" : undefined,
                                        className: active(href) ? "selected" : "",
                                        children: [
                                            label,
                                            active(href) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].span, {
                                                layoutId: "main-nav-active",
                                                className: "nav-active-marker",
                                                transition: reduced ? {
                                                    duration: 0
                                                } : {
                                                    type: "spring",
                                                    stiffness: 440,
                                                    damping: 38
                                                }
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/SiteHeader.tsx",
                                                lineNumber: 26,
                                                columnNumber: 714
                                            }, this)
                                        ]
                                    }, href, true, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 579
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/app/components/SiteHeader.tsx",
                                lineNumber: 26,
                                columnNumber: 462
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "product-nav-actions",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ThemeControl$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 913
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$NotificationBell$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 928
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$AccountControls$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 947
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "icon-button mobile-nav-button",
                                        "aria-label": open ? "Close navigation" : "Open navigation",
                                        "aria-controls": "mobile-nav",
                                        "aria-expanded": open,
                                        onClick: ()=>setOpen((v)=>!v),
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            name: open ? "close" : "menu"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/SiteHeader.tsx",
                                            lineNumber: 26,
                                            columnNumber: 1161
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 965
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/SiteHeader.tsx",
                                lineNumber: 26,
                                columnNumber: 876
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/SiteHeader.tsx",
                        lineNumber: 26,
                        columnNumber: 182
                    }, this),
                    open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].nav, {
                        id: "mobile-nav",
                        className: "mobile-nav-panel",
                        "aria-label": "Mobile navigation",
                        initial: reduced ? false : {
                            opacity: 0,
                            y: -6
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        children: (user ? links : [
                            ...links,
                            [
                                "Sign in",
                                "/login"
                            ]
                        ]).map(([label, href])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: href,
                                "aria-current": active(href) ? "page" : undefined,
                                onClick: ()=>setOpen(false),
                                children: [
                                    label,
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        name: "arrow",
                                        size: 18
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/SiteHeader.tsx",
                                        lineNumber: 26,
                                        columnNumber: 1556
                                    }, this)
                                ]
                            }, href, true, {
                                fileName: "[project]/app/components/SiteHeader.tsx",
                                lineNumber: 26,
                                columnNumber: 1446
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/components/SiteHeader.tsx",
                        lineNumber: 26,
                        columnNumber: 1225
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/SiteHeader.tsx",
                lineNumber: 26,
                columnNumber: 105
            }, this),
            [
                "demo",
                "test",
                "production"
            ].includes(profile) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "environment-strip",
                children: profile === "test" ? "TEST · Simulated procurement · No blockchain transactions" : profile === "demo" ? "DEMO · Cardano testnet · Shared demo accounts enabled" : "PRODUCTION PROFILE · Testnet only · Individual accounts"
            }, void 0, false, {
                fileName: "[project]/app/components/SiteHeader.tsx",
                lineNumber: 26,
                columnNumber: 1669
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WalletModal$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/app/components/SiteHeader.tsx",
                lineNumber: 26,
                columnNumber: 1920
            }, this)
        ]
    }, void 0, true);
}
}),
"[project]/content/workspaces.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sections",
    ()=>sections,
    "workspaceCopy",
    ()=>workspaceCopy
]);
const workspaceCopy = {
    buyer: {
        title: "Procurement workspace",
        text: "Create, publish and manage your procurement portfolio.",
        icon: "◈"
    },
    vendor: {
        title: "Supplier workspace",
        text: "Find opportunities, track your participation and manage awarded contracts.",
        icon: "◇"
    },
    auditor: {
        title: "Independent assurance",
        text: "Review payment authorizations and recorded chain activity.",
        icon: "◎"
    },
    admin: {
        title: "Platform administration",
        text: "Monitor automation and provision verified accounts.",
        icon: "▦"
    }
};
const sections = {
    buyer: [
        [
            "overview",
            "Overview"
        ],
        [
            "actions",
            "Action centre"
        ],
        [
            "notifications",
            "Notifications"
        ],
        [
            "tenders",
            "My tenders"
        ],
        [
            "clarifications",
            "Supplier questions"
        ],
        [
            "contracts",
            "Contracts"
        ],
        [
            "payments",
            "Payments & reports"
        ]
    ],
    vendor: [
        [
            "overview",
            "Overview"
        ],
        [
            "actions",
            "Action centre"
        ],
        [
            "notifications",
            "Notifications"
        ],
        [
            "participation",
            "My tenders"
        ],
        [
            "clarifications",
            "My clarifications"
        ],
        [
            "receipts",
            "Private bid receipts"
        ],
        [
            "contracts",
            "My contracts"
        ],
        [
            "payments",
            "Payments & reports"
        ],
        [
            "tenders",
            "Opportunities"
        ]
    ],
    auditor: [
        [
            "overview",
            "Overview"
        ],
        [
            "actions",
            "Action centre"
        ],
        [
            "notifications",
            "Notifications"
        ],
        [
            "approvals",
            "Approval queue"
        ],
        [
            "tenders",
            "Assigned tenders"
        ],
        [
            "contracts",
            "Assigned contracts"
        ],
        [
            "activity",
            "Chain activity"
        ]
    ],
    admin: [
        [
            "overview",
            "Overview"
        ],
        [
            "actions",
            "Action centre"
        ],
        [
            "notifications",
            "Notifications"
        ],
        [
            "accounts",
            "Accounts"
        ],
        [
            "contracts",
            "Contract monitoring"
        ],
        [
            "automation",
            "Automation"
        ],
        [
            "tenders",
            "Tender directory"
        ],
        [
            "activity",
            "Chain activity"
        ]
    ]
};
}),
"[project]/app/components/WorkspaceNav.tsx [app-ssr] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WorkspaceNav
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/content/workspaces.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
function WorkspaceNav({ role, active, onSelect, taskCount }) {
    const reduce = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    const [search, setSearch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        className: "workspace-menu",
        "aria-label": "Workspace navigation",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                className: "apex-nav-search",
                "aria-label": "Find workspace section",
                placeholder: "Find a section",
                value: search,
                onChange: (e)=>setSearch(e.target.value)
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceNav.tsx",
                lineNumber: 14,
                columnNumber: 4
            }, this),
            __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sections"][role].filter(([, label])=>label.toLowerCase().includes(search.toLowerCase())).map(([id, label])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    "aria-current": active === id ? "page" : undefined,
                    className: active === id ? "selected" : "",
                    onClick: ()=>onSelect(id),
                    children: [
                        active === id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].span, {
                            className: "workspace-nav-indicator",
                            layoutId: "workspace-selection",
                            transition: reduce ? {
                                duration: 0
                            } : {
                                type: "spring",
                                stiffness: 400,
                                damping: 36
                            }
                        }, void 0, false, {
                            fileName: "[project]/app/components/WorkspaceNav.tsx",
                            lineNumber: 16,
                            columnNumber: 20
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                            name: id
                        }, void 0, false, {
                            fileName: "[project]/app/components/WorkspaceNav.tsx",
                            lineNumber: 17,
                            columnNumber: 6
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "workspace-menu-label",
                            children: label
                        }, void 0, false, {
                            fileName: "[project]/app/components/WorkspaceNav.tsx",
                            lineNumber: 17,
                            columnNumber: 25
                        }, this),
                        id === "actions" && taskCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "workspace-count",
                            children: taskCount
                        }, void 0, false, {
                            fileName: "[project]/app/components/WorkspaceNav.tsx",
                            lineNumber: 17,
                            columnNumber: 108
                        }, this)
                    ]
                }, id, true, {
                    fileName: "[project]/app/components/WorkspaceNav.tsx",
                    lineNumber: 15,
                    columnNumber: 109
                }, this)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "workspace-nav-divider"
            }, void 0, false, {
                fileName: "[project]/app/components/WorkspaceNav.tsx",
                lineNumber: 19,
                columnNumber: 4
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: "/tenders",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "external"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceNav.tsx",
                        lineNumber: 19,
                        columnNumber: 66
                    }, this),
                    "Browse marketplace"
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceNav.tsx",
                lineNumber: 19,
                columnNumber: 44
            }, this),
            role === "buyer" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: "/tenders/new",
                className: "workspace-create",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "plus"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceNav.tsx",
                        lineNumber: 20,
                        columnNumber: 76
                    }, this),
                    "Create tender"
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceNav.tsx",
                lineNumber: 20,
                columnNumber: 21
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: "/saved",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "bookmark"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceNav.tsx",
                        lineNumber: 21,
                        columnNumber: 24
                    }, this),
                    "Saved opportunities"
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceNav.tsx",
                lineNumber: 21,
                columnNumber: 4
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: "/transparency",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "approvals"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceNav.tsx",
                        lineNumber: 22,
                        columnNumber: 31
                    }, this),
                    "Transparency"
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceNav.tsx",
                lineNumber: 22,
                columnNumber: 4
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: `/guide/${role}`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "receipts"
                    }, void 0, false, {
                        fileName: "[project]/app/components/WorkspaceNav.tsx",
                        lineNumber: 23,
                        columnNumber: 34
                    }, this),
                    "My user guide"
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/WorkspaceNav.tsx",
                lineNumber: 23,
                columnNumber: 4
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/WorkspaceNav.tsx",
        lineNumber: 13,
        columnNumber: 9
    }, this);
}
}),
"[project]/lib/userGuides.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Shared, reviewed copy for the public guide, contextual help and role onboarding.
// These are instructions, not a record of completed tasks or verified transactions.
__turbopack_context__.s([
    "glossary",
    ()=>glossary,
    "guides",
    ()=>guides,
    "isGuideRole",
    ()=>isGuideRole,
    "publicRoles",
    ()=>publicRoles,
    "roleOrder",
    ()=>roleOrder
]);
const guides = {
    buyer: {
        title: 'Buyer',
        intro: 'Publish a procurement opportunity, review its outcome and approve completed work.',
        icon: 'tenders',
        color: 'jade',
        requires: [
            'An account provided by your administrator.',
            'A clear scope of work, budget and payment milestones.',
            'Two future deadlines, with enough time for bidding, revealing and network confirmation.'
        ],
        steps: [
            {
                title: 'Open your workspace',
                text: 'Sign in as a buyer. My tenders contains your own procurement records; Action centre highlights tasks needing attention.',
                href: '/dashboard/buyer',
                link: 'Buyer workspace'
            },
            {
                title: 'Create a tender',
                text: 'Enter a title, description, category, budget and deadlines. Set milestone amounts that add up exactly to the budget. Leave automatic publication off if you want to review a draft first.',
                href: '/tenders/new',
                link: 'Create tender',
                note: 'Use testnet ADA only. The platform wallet funds escrow; connecting your personal wallet is not required.'
            },
            {
                title: 'Review and publish',
                text: 'Open your draft, check its details and add supporting documents where needed. Remove incorrect draft documents from Documents before opening. In Manage tender, start opening. Wait for both networks to finish. An independent auditor is assigned automatically.',
                note: 'If the outcome is uncertain, ask your administrator to reconcile it rather than submitting repeatedly.'
            },
            {
                title: 'Monitor bids and award',
                text: 'Use Bids to see recorded commitments. Bid prices stay sealed before valid reveal. After the reveal window the system selects and relays the eligible winning bid; you do not reveal bids for vendors.'
            },
            {
                title: 'Approve completed milestones',
                text: 'Open Active contracts and review the winning supplier and submitted evidence. Accept the delivery only if the work meets the milestone. If an auditor returns a milestone, coordinate the requested corrections with the supplier, review the new evidence and approve again. Approve only work that meets the agreed scope. The assigned auditor must independently approve before payment.'
            },
            {
                title: 'Check settlement',
                text: 'Review Activity for transaction references, paid milestones and completion. Use the Cardano explorer to verify recorded payments and any final refund.',
                href: '/transparency',
                link: 'Public records'
            }
        ],
        finish: 'A completed tender has its required milestones settled. A cancelled tender is not automatically proof of a successful refund; check the transaction record.',
        boundaries: 'Buyers manage their own tenders. They cannot submit or reveal supplier bids, or replace independent audit approval.',
        start: '/dashboard/buyer',
        action: 'Open buyer workspace'
    },
    vendor: {
        title: 'Vendor',
        intro: 'Find work, submit a confidential bid and follow the result until payment.',
        icon: 'wallet',
        color: 'blue',
        requires: [
            'A vendor account (public registration is available).',
            'A valid Cardano Preprod payout address or payment key; a compatible browser wallet is convenient.',
            'A private place to save your bid receipt.'
        ],
        steps: [
            {
                title: 'Create your account or sign in',
                text: 'Register as a vendor and sign in. My tenders in your workspace shows your account-linked bids, clarifications, saved opportunities and recent visits across devices. Private receipts stay on your device.',
                href: '/register',
                link: 'Vendor registration'
            },
            {
                title: 'Find suitable work',
                text: 'Browse the tender directory. Open a tender and read its Overview, Documents, Milestones and deadlines before entering a price.',
                href: '/tenders',
                link: 'Browse tenders'
            },
            {
                title: 'Connect a payout wallet',
                text: 'Unlock a compatible Cardano browser extension, switch to Preprod, then connect it from the header or bid form. Confirm the payout key belongs to the wallet you control.',
                note: 'Never share recovery phrases. A wallet connected for payout does not fund the platform escrow.'
            },
            {
                title: 'Submit and save a sealed bid',
                text: 'Open Bid actions during bidding. Enter an eligible price and payout key, submit, and download the JSON receipt. Check the recorded status; if unconfirmed, use the same receipt to retry only when safe.',
                note: 'The receipt contains your secret and amount. Keep it private and back it up; you need it to reveal.'
            },
            {
                title: 'Reveal within the window',
                text: 'Return to the same tender when reveal opens. Load your saved receipt or restore its JSON file in Private bid receipts or the reveal form, verify the details and submit the reveal. Check confirmation before the cutoff.',
                note: 'Online submission can close before the published deadline to allow proof generation. A bid without a valid reveal cannot win.'
            },
            {
                title: 'Follow the award and payments',
                text: 'Open My tenders to follow your outcome, including before the reveal deadline. If you won, open My contracts, review the buyer contact and submit milestone evidence in Deliverables. If changes are requested, correct the work and resubmit. Payments go to the committed payout identity. Older anonymous awards may have unresolved identity.'
            }
        ],
        finish: 'Keep the bid receipt until the reveal is confirmed and retain the public transaction references for your records.',
        boundaries: 'Vendors submit and reveal their own bids. They cannot publish tenders or authorize their own milestone payments.',
        start: '/dashboard/vendor',
        action: 'Open vendor workspace'
    },
    auditor: {
        title: 'Auditor',
        intro: 'Internal instructions for assigned reviewers.',
        icon: 'approvals',
        color: 'violet',
        requires: [],
        steps: [],
        finish: '',
        boundaries: '',
        start: '/dashboard/auditor',
        action: 'Open auditor workspace'
    },
    admin: {
        title: 'Administrator',
        intro: 'Internal operating instructions.',
        icon: 'automation',
        color: 'slate',
        requires: [],
        steps: [],
        finish: '',
        boundaries: '',
        start: '/dashboard/admin',
        action: 'Open administrator workspace'
    },
    visitor: {
        title: 'Public visitor',
        intro: 'Explore procurement opportunities and inspect published outcomes without an account.',
        icon: 'search',
        color: 'slate',
        requires: [
            'No account is required to browse public records.'
        ],
        steps: [
            {
                title: 'Browse opportunities',
                text: 'Use search, phase and sorting controls to find a published tender.',
                href: '/tenders',
                link: 'Find tenders'
            },
            {
                title: 'Understand the process',
                text: 'Open a tender and review its phase, deadlines, scope and public bids. Drafts and private bid receipts are not public.',
                href: '/guide',
                link: 'Lifecycle guide'
            },
            {
                title: 'Inspect outcomes',
                text: 'Use Transparency and Activity to see recorded awards and transaction references. Follow Cardano explorer links for independent inspection of recorded transactions.',
                href: '/transparency',
                link: 'Public records'
            }
        ],
        finish: 'Public browsing does not authorize participation or payments.',
        boundaries: 'Sign in with the appropriate role to participate; visitors cannot submit bids or approve payments.',
        start: '/tenders',
        action: 'Explore tenders'
    }
};
const publicRoles = [
    'buyer',
    'vendor',
    'visitor'
];
const roleOrder = [
    'buyer',
    'vendor',
    'auditor',
    'admin',
    'visitor'
];
function isGuideRole(value) {
    return Object.prototype.hasOwnProperty.call(guides, value);
}
const glossary = [
    [
        'Tender',
        'A published invitation to suppliers to offer a price for specified work.'
    ],
    [
        'Sealed bid',
        'A bid represented by a commitment rather than a public price during bidding.'
    ],
    [
        'Bid receipt',
        'A private file holding the original price, secret and associated bid information.'
    ],
    [
        'Reveal',
        'The vendor discloses the original bid so the contract can verify the commitment.'
    ],
    [
        'Escrow',
        'Funds held under smart contract rules until authorized settlement.'
    ],
    [
        'Milestone',
        'A defined stage of work associated with a payment.'
    ],
    [
        'Relayer',
        'The platform service that coordinates operations between Midnight and Cardano.'
    ],
    [
        'Preprod',
        'A Cardano test network using test ADA, not real funds.'
    ],
    [
        'Confirmation',
        'A recorded network outcome; an interface submission alone does not prove completion.'
    ]
];
}),
"[project]/app/components/RoleHelp.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RoleHelp
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$userGuides$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/userGuides.ts [app-ssr] (ecmascript)");
;
;
;
;
function RoleHelp({ role, compact = false }) {
    const guide = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$userGuides$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["guides"][role];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
        className: `role-help ${compact ? 'compact' : ''}`,
        "aria-label": `${guide.title} instructions`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: `guide-role-icon tone-${guide.color}`,
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                    name: guide.icon,
                    size: 24
                }, void 0, false, {
                    fileName: "[project]/app/components/RoleHelp.tsx",
                    lineNumber: 5,
                    columnNumber: 276
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/components/RoleHelp.tsx",
                lineNumber: 5,
                columnNumber: 220
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: compact ? 'Need help with this task?' : `New to the ${guide.title.toLowerCase()} workspace?`
                    }, void 0, false, {
                        fileName: "[project]/app/components/RoleHelp.tsx",
                        lineNumber: 5,
                        columnNumber: 325
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: compact ? 'Check the instructions, prerequisites and recovery advice.' : guide.intro
                    }, void 0, false, {
                        fileName: "[project]/app/components/RoleHelp.tsx",
                        lineNumber: 5,
                        columnNumber: 432
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/RoleHelp.tsx",
                lineNumber: 5,
                columnNumber: 320
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                className: "dash-secondary",
                href: `/guide/${role}`,
                children: [
                    "Read ",
                    guide.title.toLowerCase(),
                    " guide ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "arrow",
                        size: 17
                    }, void 0, false, {
                        fileName: "[project]/app/components/RoleHelp.tsx",
                        lineNumber: 5,
                        columnNumber: 623
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/RoleHelp.tsx",
                lineNumber: 5,
                columnNumber: 527
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/RoleHelp.tsx",
        lineNumber: 5,
        columnNumber: 122
    }, this);
}
}),
"[project]/app/dashboard/[role]/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Dashboard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$QualificationQueue$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/QualificationQueue.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ParticipationPortfolio$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/ParticipationPortfolio.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ClarificationPortfolio$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/ClarificationPortfolio.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/participation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceDirectory$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/WorkspaceDirectory.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceAnalytics$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/WorkspaceAnalytics.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$OperationsDirectory$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/OperationsDirectory.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SystemHealth$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/SystemHealth.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceAlerts$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/WorkspaceAlerts.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ContractPortfolio$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/ContractPortfolio.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$AccountDirectory$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/AccountDirectory.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SiteHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/SiteHeader.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceNav$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/app/components/WorkspaceNav.tsx [app-ssr] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/content/workspaces.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$RoleHelp$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/RoleHelp.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
const money = (n)=>`${(n / 1e6).toLocaleString(undefined, {
        maximumFractionDigits: 2
    })} ADA`;
const date = (s)=>new Date(s).toLocaleDateString(undefined, {
        dateStyle: "medium"
    });
function Panel({ title, sub, children, id }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel",
        id: id,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            children: title
                        }, void 0, false, {
                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                            lineNumber: 30,
                            columnNumber: 158
                        }, this),
                        sub && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: sub
                        }, void 0, false, {
                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                            lineNumber: 30,
                            columnNumber: 180
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                    lineNumber: 30,
                    columnNumber: 153
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/dashboard/[role]/page.tsx",
                lineNumber: 30,
                columnNumber: 145
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/app/dashboard/[role]/page.tsx",
        lineNumber: 30,
        columnNumber: 105
    }, this);
}
function Stat({ label, value, detail }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "dash-stat",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                children: label
            }, void 0, false, {
                fileName: "[project]/app/dashboard/[role]/page.tsx",
                lineNumber: 31,
                columnNumber: 120
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                children: value
            }, void 0, false, {
                fileName: "[project]/app/dashboard/[role]/page.tsx",
                lineNumber: 31,
                columnNumber: 140
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                children: detail
            }, void 0, false, {
                fileName: "[project]/app/dashboard/[role]/page.tsx",
                lineNumber: 31,
                columnNumber: 164
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/dashboard/[role]/page.tsx",
        lineNumber: 31,
        columnNumber: 93
    }, this);
}
function Empty({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "dash-empty",
        children: children
    }, void 0, false, {
        fileName: "[project]/app/dashboard/[role]/page.tsx",
        lineNumber: 32,
        columnNumber: 56
    }, this);
}
function Status({ value }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: `dash-status status-${value.toLowerCase().replaceAll(" ", "-")}`,
        children: value
    }, void 0, false, {
        fileName: "[project]/app/dashboard/[role]/page.tsx",
        lineNumber: 33,
        columnNumber: 48
    }, this);
}
function Dashboard() {
    const { role } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useParams"])();
    const { user, isLoading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!isLoading) {
            if (!user) router.replace("/login");
            else if (role !== user.role) router.replace(`/dashboard/${user.role}`);
        }
    }, [
        isLoading,
        user,
        role,
        router
    ]);
    if (isLoading || !user || role !== user.role) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "container page",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            children: "Checking workspace access…"
        }, void 0, false, {
            fileName: "[project]/app/dashboard/[role]/page.tsx",
            lineNumber: 34,
            columnNumber: 377
        }, this)
    }, void 0, false, {
        fileName: "[project]/app/dashboard/[role]/page.tsx",
        lineNumber: 34,
        columnNumber: 344
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Workspace, {
        user: user
    }, `${user.id}:${user.role}`, false, {
        fileName: "[project]/app/dashboard/[role]/page.tsx",
        lineNumber: 34,
        columnNumber: 425
    }, this);
}
function Workspace({ user }) {
    const [navExpanded, setNavExpanded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [tasks, setTasks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]), [taskError, setTaskError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(""), [taskLoading, setTaskLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true), [taskPage, setTaskPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const role = user.role;
    const reduce = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    const [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [version, setVersion] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [updated, setUpdated] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [notice, setNotice] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [active, setActive] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("overview");
    const [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    // Preserve the selected view in the URL fragment, including browser back/forward.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const sync = ()=>{
            const raw = location.hash.slice(1);
            const key = role === "vendor" && raw === "outcomes" ? "participation" : raw;
            setActive(__TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sections"][role].some(([id])=>id === key) ? key : "overview");
        };
        sync();
        window.addEventListener("hashchange", sync);
        return ()=>window.removeEventListener("hashchange", sync);
    }, [
        role
    ]);
    function selectView(id) {
        setActive(id);
        setPage(0);
        location.hash = id;
        window.scrollTo({
            top: 0,
            behavior: "auto"
        });
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true, running = false;
        async function load() {
            if (running) return;
            running = true;
            try {
                const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["actionCentre"])();
                if (live) {
                    setTasks(result.items);
                    setTaskError("");
                    setTaskPage((p)=>Math.min(p, Math.max(0, Math.ceil(result.total / 12) - 1)));
                }
            } catch (e) {
                if (live) setTaskError(e instanceof Error ? e.message : "Could not load actions");
            } finally{
                running = false;
                if (live) setTaskLoading(false);
            }
        }
        void load();
        const timer = setInterval(load, 15000);
        window.addEventListener("focus", load);
        return ()=>{
            live = false;
            clearInterval(timer);
            window.removeEventListener("focus", load);
        };
    }, [
        user.id,
        role,
        version
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let alive = true, running = false;
        setData(null);
        setError("");
        setLoading(true);
        async function load() {
            if (running) return;
            running = true;
            try {
                const tenders = [];
                const result = {
                    tenders
                };
                if (role === "admin" && active === "automation") result.overview = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getAdminOverview"])();
                if (role === "auditor" && active === "approvals") result.queue = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/admin/audit-queue?offset=${page * 20}&limit=21`);
                if (role === "vendor" && active === "receipts") result.receipts = await Promise.all((0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listReceiptIds"])().map(async (id)=>{
                    const r = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadReceipt"])(id);
                    if (!r) return {
                        id,
                        title: `Tender #${id}`,
                        state: "receipt unavailable"
                    };
                    let t;
                    try {
                        t = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getTender"])(id);
                    } catch  {
                        return {
                            id,
                            title: `Tender #${id}`,
                            state: "tender unavailable"
                        };
                    }
                    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/tenders/${t.id}/bids/${r.bidderKey}/status`).then((s)=>({
                            id: t.id,
                            title: t.title,
                            state: s.revealed ? "revealed" : s.reveal?.state === "failed" ? "reveal failed" : s.reveal?.state === "pending" || s.reveal?.state === "running" ? "reveal queued" : s.bid?.state === "pending" || s.bid?.state === "running" ? "queued" : s.bid?.state === "failed" ? "failed" : s.exists && (s.bid?.state === "done" || s.bid?.state === "none") ? "recorded" : "unconfirmed"
                        })).catch(()=>({
                            id: t.id,
                            title: t.title,
                            state: "status unavailable"
                        }));
                }));
                if (alive) {
                    setData(result);
                    setError("");
                    setUpdated(new Date().toLocaleTimeString());
                }
            } catch (e) {
                if (alive) setError(e instanceof Error ? e.message : "Unable to load workspace");
            } finally{
                running = false;
                if (alive) setLoading(false);
            }
        }
        void load();
        const timer = setInterval(load, 20000);
        window.addEventListener("focus", load);
        return ()=>{
            alive = false;
            clearInterval(timer);
            window.removeEventListener("focus", load);
        };
    }, [
        role,
        user.id,
        version,
        active,
        page
    ]);
    async function provision(e) {
        e.preventDefault();
        const form = e.currentTarget;
        const body = Object.fromEntries(new FormData(form));
        setBusy(true);
        setNotice("");
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])("/admin/users", {
                method: "POST",
                body: JSON.stringify(body)
            });
            form.reset();
            setNotice("Account created successfully. Share credentials securely outside the application.");
            setVersion((v)=>v + 1);
        } catch (e) {
            setNotice(e instanceof Error ? e.message : "Account creation failed");
        } finally{
            setBusy(false);
        }
    }
    async function operation(id, action) {
        if (action === "relay" && !window.confirm("Confirm you have inspected Cardano and ruled out an already submitted or pending award transaction. The backend will also check the original escrow is unspent. Queue a new attempt?")) return;
        setBusy(true);
        setNotice("");
        try {
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/admin/tenders/${id}/${action}${action === "relay" ? "?reconciled=true" : ""}`, {
                method: "POST"
            });
            setNotice(result.actions?.join(" · ") || `Request returned ${result.status ?? "success"}`);
            setVersion((v)=>v + 1);
        } catch (e) {
            setNotice(e instanceof Error ? e.message : "Operation failed");
        } finally{
            setBusy(false);
        }
    }
    const overview = data?.overview;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SiteHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/app/dashboard/[role]/page.tsx",
                lineNumber: 48,
                columnNumber: 11
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: `workspace ${navExpanded ? "" : "apex-nav-closed"}`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
                        className: "workspace-sidebar",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: "dash-secondary apex-sidebar-toggle",
                                "aria-expanded": navExpanded,
                                onClick: ()=>setNavExpanded((v)=>!v),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        name: "menu"
                                    }, void 0, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 259
                                    }, this),
                                    navExpanded ? "Collapse menu" : "Expand menu"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 48,
                                columnNumber: 126
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "apex-nav-body",
                                hidden: !navExpanded,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "workspace-mark",
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspaceCopy"][role].icon
                                    }, void 0, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 385
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "sidebar-name",
                                        children: [
                                            "CleanTender",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: [
                                                    "Horosyx · ",
                                                    role,
                                                    " workspace"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 481
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 440
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "sidebar-label",
                                        children: "WORKSPACE"
                                    }, void 0, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 528
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceNav$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$locals$3e$__["default"], {
                                        role: role,
                                        active: active,
                                        onSelect: selectView,
                                        taskCount: tasks.length
                                    }, void 0, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 576
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "sidebar-foot",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "dash-avatar",
                                                children: user.full_name.slice(0, 1).toUpperCase()
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 696
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: user.full_name
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                        lineNumber: 48,
                                                        columnNumber: 779
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                        children: user.organization || user.role
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                        lineNumber: 48,
                                                        columnNumber: 802
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 774
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 666
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 48,
                                columnNumber: 332
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                        lineNumber: 48,
                        columnNumber: 89
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].main, {
                        className: "workspace-main",
                        initial: reduce ? false : {
                            opacity: 0,
                            y: 8
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        transition: {
                            duration: .25
                        },
                        id: "workspace-content",
                        "data-view": active,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "dash-top",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "dash-kicker",
                                                children: [
                                                    "OPERATIONS / ",
                                                    role.toUpperCase()
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1079
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                                children: active === "overview" ? __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspaceCopy"][role].title : __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sections"][role].find(([id])=>id === active)?.[1]
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1149
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$workspaces$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["workspaceCopy"][role].text
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1242
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 1074
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-top-actions",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "dash-secondary",
                                                onClick: ()=>setVersion((v)=>v + 1),
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        name: "refresh",
                                                        size: 17
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                        lineNumber: 48,
                                                        columnNumber: 1374
                                                    }, this),
                                                    " Refresh"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1306
                                            }, this),
                                            role === "buyer" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "btn",
                                                href: "/tenders/new",
                                                children: "+ Create tender"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1442
                                            }, this),
                                            role === "vendor" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "btn",
                                                href: "/tenders",
                                                children: "Browse tenders"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1525
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 1272
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 48,
                                columnNumber: 1048
                            }, this),
                            active === "overview" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "dash-banner",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "PROCUREMENT NETWORK"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1653
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                children: [
                                                    "Welcome, ",
                                                    user.full_name.split(" ")[0]
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1685
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: "Midnight sealed bids · Cardano escrow · Account-based access"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1733
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 1648
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-banner-note",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "WORKSPACE DATA"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1840
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                children: updated ? `Updated ${updated}` : loading ? "Loading…" : "Unavailable"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1867
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: "Refreshes every 20 seconds"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 48,
                                                columnNumber: 1937
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 48,
                                        columnNumber: 1806
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 48,
                                columnNumber: 1619
                            }, this),
                            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "dash-error",
                                role: "alert",
                                children: [
                                    error,
                                    " ",
                                    data && "Displayed data may be stale."
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 48,
                                columnNumber: 1999
                            }, this),
                            !data && loading && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "dash-skeleton",
                                "aria-label": "Loading workspace"
                            }, void 0, false, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 48,
                                columnNumber: 2110
                            }, this),
                            active === "participation" && role === "vendor" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ParticipationPortfolio$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                revision: version,
                                onReceipts: ()=>selectView("receipts")
                            }, void 0, false, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 48,
                                columnNumber: 2218
                            }, this),
                            active === "clarifications" && (role === "buyer" || role === "vendor") && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ClarificationPortfolio$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                role: role,
                                revision: version
                            }, void 0, false, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 49,
                                columnNumber: 65
                            }, this),
                            active === "overview" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$RoleHelp$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        role: role
                                    }, void 0, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 50,
                                        columnNumber: 26
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceAnalytics$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        role: role
                                    }, `${user.id}:${version}`, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 50,
                                        columnNumber: 49
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "workspace-quick-links",
                                        children: [
                                            role === "vendor" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "btn",
                                                onClick: ()=>selectView("participation"),
                                                children: "My tenders →"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 50,
                                                columnNumber: 169
                                            }, this),
                                            (role === "buyer" || role === "vendor") && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "dash-secondary",
                                                onClick: ()=>selectView("clarifications"),
                                                children: "Clarifications →"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 50,
                                                columnNumber: 293
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "dash-secondary",
                                                onClick: ()=>selectView("actions"),
                                                children: "Action centre →"
                                            }, void 0, false, {
                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                lineNumber: 50,
                                                columnNumber: 397
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 50,
                                        columnNumber: 112
                                    }, this)
                                ]
                            }, void 0, true),
                            active === "automation" && role === "admin" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SystemHealth$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, `${user.id}:${version}`, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 51,
                                        columnNumber: 44
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$OperationsDirectory$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        mode: "jobs",
                                        revision: version
                                    }, void 0, false, {
                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                        lineNumber: 51,
                                        columnNumber: 89
                                    }, this)
                                ]
                            }, void 0, true),
                            active === "notifications" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceAlerts$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, user.id, false, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 52,
                                columnNumber: 29
                            }, this),
                            (active === "contracts" || active === "payments") && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ContractPortfolio$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                role: role,
                                mode: active
                            }, `${user.id}:${active}:${version}`, false, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 53,
                                columnNumber: 47
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "workspace-panels",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].div, {
                                    initial: reduce ? false : {
                                        opacity: 0,
                                        y: 5
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    transition: {
                                        duration: reduce ? 0 : .18
                                    },
                                    children: [
                                        (active === "overview" || active === "actions") && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Panel, {
                                            id: "actions",
                                            title: "Action centre",
                                            sub: "Tasks from your complete permitted portfolio, including older records.",
                                            children: [
                                                taskError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    role: "alert",
                                                    className: "dash-error",
                                                    children: [
                                                        taskError,
                                                        tasks.length ? " · Showing previous tasks." : ""
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 53,
                                                    columnNumber: 470
                                                }, this),
                                                taskLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    role: "status",
                                                    children: "Checking outstanding actions…"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 53,
                                                    columnNumber: 584
                                                }, this) : tasks.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                                            className: "ct-timeline workspace-task-list",
                                                            children: tasks.slice(taskPage * 12, taskPage * 12 + 12).map((task, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            children: [
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                                    children: task.title
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                    lineNumber: 53,
                                                                                    columnNumber: 815
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                                    children: task.text
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                    lineNumber: 53,
                                                                                    columnNumber: 834
                                                                                }, this),
                                                                                task.deadline && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                                    children: [
                                                                                        "Action deadline: ",
                                                                                        new Date(task.deadline).toLocaleString()
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                    lineNumber: 53,
                                                                                    columnNumber: 876
                                                                                }, this)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 53,
                                                                            columnNumber: 810
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                                            className: "dash-link",
                                                                            href: task.href,
                                                                            children: "Review →"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 53,
                                                                            columnNumber: 957
                                                                        }, this)
                                                                    ]
                                                                }, `${task.tender_id}-${task.title}-${index}`, true, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 53,
                                                                    columnNumber: 757
                                                                }, this))
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 53,
                                                            columnNumber: 650
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "market-pagination",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    className: "dash-secondary",
                                                                    disabled: !taskPage,
                                                                    onClick: ()=>setTaskPage((p)=>p - 1),
                                                                    children: "Previous"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 53,
                                                                    columnNumber: 1058
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: [
                                                                        tasks.length,
                                                                        " tasks · Page ",
                                                                        taskPage + 1
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 53,
                                                                    columnNumber: 1165
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    className: "dash-secondary",
                                                                    disabled: (taskPage + 1) * 12 >= tasks.length,
                                                                    onClick: ()=>setTaskPage((p)=>p + 1),
                                                                    children: "Next"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 53,
                                                                    columnNumber: 1218
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 53,
                                                            columnNumber: 1023
                                                        }, this)
                                                    ]
                                                }, void 0, true) : !taskError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Empty, {
                                                    children: "No current actions."
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 53,
                                                    columnNumber: 1363
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 53,
                                            columnNumber: 339
                                        }, this),
                                        role === "vendor" && active === "receipts" && data && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Panel, {
                                            id: "receipts",
                                            title: "My bid receipts",
                                            sub: "Receipts are saved on this browser for your account. Keep a downloaded backup to reveal on another device.",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "callout info",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                        className: "field",
                                                        children: [
                                                            "Restore a downloaded bid receipt (JSON)",
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                type: "file",
                                                                accept: ".json,application/json",
                                                                onChange: async (e)=>{
                                                                    const input = e.currentTarget;
                                                                    const file = input.files?.[0];
                                                                    if (!file) return;
                                                                    setNotice("");
                                                                    try {
                                                                        if (file.size > 64000) throw new Error("Receipt file is too large.");
                                                                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["importReceipt"])(await file.text());
                                                                        setNotice("Receipt verified locally and restored.");
                                                                        setVersion((v)=>v + 1);
                                                                    } catch (err) {
                                                                        setNotice(err instanceof Error ? err.message : "Invalid receipt");
                                                                    } finally{
                                                                        input.value = "";
                                                                    }
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                lineNumber: 54,
                                                                columnNumber: 299
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                        lineNumber: 54,
                                                        columnNumber: 235
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 54,
                                                    columnNumber: 205
                                                }, this),
                                                notice && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    role: "status",
                                                    children: notice
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 54,
                                                    columnNumber: 761
                                                }, this),
                                                data.receipts?.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "dash-table-wrap",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                                        className: "dash-table",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Tender"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 54,
                                                                            columnNumber: 888
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Indexed status"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 54,
                                                                            columnNumber: 903
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {}, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 54,
                                                                            columnNumber: 926
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 54,
                                                                    columnNumber: 884
                                                                }, this)
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                lineNumber: 54,
                                                                columnNumber: 877
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                                children: data.receipts.map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: r.title
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 54,
                                                                                columnNumber: 988
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Status, {
                                                                                    value: r.state
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                    lineNumber: 54,
                                                                                    columnNumber: 1010
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 54,
                                                                                columnNumber: 1006
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                                                        className: "dash-link",
                                                                                        href: `/tenders/${r.id}#tender-actions`,
                                                                                        children: "Open tender →"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                        lineNumber: 54,
                                                                                        columnNumber: 1044
                                                                                    }, this),
                                                                                    " ",
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                        className: "dash-secondary",
                                                                                        onClick: ()=>{
                                                                                            const receipt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadReceipt"])(r.id);
                                                                                            if (receipt) (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["downloadReceipt"])(receipt);
                                                                                        },
                                                                                        children: "Download receipt"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                        lineNumber: 54,
                                                                                        columnNumber: 1134
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 54,
                                                                                columnNumber: 1040
                                                                            }, this)
                                                                        ]
                                                                    }, r.id, true, {
                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                        lineNumber: 54,
                                                                        columnNumber: 973
                                                                    }, this))
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                lineNumber: 54,
                                                                columnNumber: 944
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                        lineNumber: 54,
                                                        columnNumber: 847
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 54,
                                                    columnNumber: 814
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Empty, {
                                                    children: "No receipts associated with this account on this browser."
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 54,
                                                    columnNumber: 1314
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 54,
                                            columnNumber: 47
                                        }, this),
                                        role === "auditor" && active === "approvals" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$QualificationQueue$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 55,
                                            columnNumber: 43
                                        }, this),
                                        role === "auditor" && active === "approvals" && data && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Panel, {
                                            id: "approvals",
                                            title: "Payment approval queue",
                                            sub: data.queue?.authorized ? "Review your assigned tenders and supporting evidence before authorizing." : "Only the auditor assigned to a tender may authorize its payments.",
                                            children: [
                                                data.queue?.items.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "dash-table-wrap",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                                        className: "dash-table",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Tender"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 56,
                                                                            columnNumber: 374
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Milestone"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 56,
                                                                            columnNumber: 389
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Amount"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 56,
                                                                            columnNumber: 407
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {}, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 56,
                                                                            columnNumber: 422
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 56,
                                                                    columnNumber: 370
                                                                }, this)
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                lineNumber: 56,
                                                                columnNumber: 363
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                                children: data.queue.items.slice(0, 20).map((m)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: m.title
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 56,
                                                                                columnNumber: 518
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: m.position + 1
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 56,
                                                                                columnNumber: 536
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: money(m.amount_lovelace)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 56,
                                                                                columnNumber: 559
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                                                    className: "dash-link",
                                                                                    href: m.contract_access ? `/contracts/${m.id}#milestone-${m.position}` : `/tenders/${m.id}#milestones`,
                                                                                    children: "Review →"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                    lineNumber: 56,
                                                                                    columnNumber: 598
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 56,
                                                                                columnNumber: 594
                                                                            }, this)
                                                                        ]
                                                                    }, `${m.id}-${m.position}`, true, {
                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                        lineNumber: 56,
                                                                        columnNumber: 484
                                                                    }, this))
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                lineNumber: 56,
                                                                columnNumber: 440
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                        lineNumber: 56,
                                                        columnNumber: 333
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 56,
                                                    columnNumber: 300
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Empty, {
                                                    children: "No buyer-approved milestones awaiting audit."
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 56,
                                                    columnNumber: 776
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "market-pagination",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            className: "dash-secondary",
                                                            disabled: !page || loading,
                                                            onClick: ()=>setPage((p)=>p - 1),
                                                            children: "Previous"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 56,
                                                            columnNumber: 871
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: [
                                                                "Page ",
                                                                page + 1
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 56,
                                                            columnNumber: 979
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            className: "dash-secondary",
                                                            disabled: (data.queue?.items.length ?? 0) < 21 || loading,
                                                            onClick: ()=>setPage((p)=>p + 1),
                                                            children: "Next"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 56,
                                                            columnNumber: 1005
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 56,
                                                    columnNumber: 836
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 56,
                                            columnNumber: 49
                                        }, this),
                                        role === "admin" && active === "accounts" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Panel, {
                                            id: "accounts",
                                            title: "Account administration",
                                            sub: "Provision buyer, vendor, auditor or administrator accounts. Auditor signing identity is configured separately.",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                                    className: "dash-form",
                                                    onSubmit: provision,
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            children: [
                                                                "Full name",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    name: "full_name",
                                                                    required: true,
                                                                    minLength: 2
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 57,
                                                                    columnNumber: 274
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 57,
                                                            columnNumber: 258
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            children: [
                                                                "Email",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    name: "email",
                                                                    type: "email",
                                                                    required: true
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 57,
                                                                    columnNumber: 342
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 57,
                                                            columnNumber: 330
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            children: [
                                                                "Role",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                                    name: "role",
                                                                    children: [
                                                                        "buyer",
                                                                        "vendor",
                                                                        "auditor",
                                                                        "admin"
                                                                    ].map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                            children: r
                                                                        }, r, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 57,
                                                                            columnNumber: 469
                                                                        }, this))
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 57,
                                                                    columnNumber: 404
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 57,
                                                            columnNumber: 393
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            children: [
                                                                "Organization",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    name: "organization"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 57,
                                                                    columnNumber: 535
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 57,
                                                            columnNumber: 516
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            children: [
                                                                "Initial password",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    name: "password",
                                                                    type: "password",
                                                                    minLength: 12,
                                                                    required: true,
                                                                    autoComplete: "new-password"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 57,
                                                                    columnNumber: 594
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 57,
                                                            columnNumber: 571
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            className: "btn",
                                                            disabled: busy,
                                                            children: "Create account"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 57,
                                                            columnNumber: 694
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 57,
                                                    columnNumber: 209
                                                }, this),
                                                notice && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    role: "status",
                                                    className: "dash-notice",
                                                    children: notice
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 57,
                                                    columnNumber: 773
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$AccountDirectory$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                    revision: version
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 57,
                                                    columnNumber: 827
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 57,
                                            columnNumber: 40
                                        }, this),
                                        overview && role === "admin" && active === "automation" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Panel, {
                                            id: "automation",
                                            title: "Automation & network configuration",
                                            sub: "Configuration and recorded jobs. Run the preflight checks to verify live network connectivity.",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "dash-health",
                                                    children: Object.entries(overview.health).map(([k, v])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                    children: k.replaceAll("_", " ")
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 58,
                                                                    columnNumber: 307
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                    children: String(v)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 58,
                                                                    columnNumber: 345
                                                                }, this)
                                                            ]
                                                        }, k, true, {
                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                            lineNumber: 58,
                                                            columnNumber: 294
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 58,
                                                    columnNumber: 219
                                                }, this),
                                                overview.relay_jobs.length ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "dash-table-wrap",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                                        className: "dash-table",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Job / tender"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 58,
                                                                            columnNumber: 479
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Status"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 58,
                                                                            columnNumber: 500
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Attempts"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 58,
                                                                            columnNumber: 515
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Last error"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 58,
                                                                            columnNumber: 532
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Actions"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                            lineNumber: 58,
                                                                            columnNumber: 551
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                    lineNumber: 58,
                                                                    columnNumber: 475
                                                                }, this)
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                lineNumber: 58,
                                                                columnNumber: 468
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                                children: overview.relay_jobs.map((j)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                                                    href: `/tenders/${j.tender_id}`,
                                                                                    children: [
                                                                                        "#",
                                                                                        j.id,
                                                                                        " / #",
                                                                                        j.tender_id
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                    lineNumber: 58,
                                                                                    columnNumber: 634
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 58,
                                                                                columnNumber: 630
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Status, {
                                                                                    value: j.status
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                    lineNumber: 58,
                                                                                    columnNumber: 713
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 58,
                                                                                columnNumber: 709
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: j.attempts
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 58,
                                                                                columnNumber: 744
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                className: "dash-error-cell",
                                                                                children: j.last_error || "—"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 58,
                                                                                columnNumber: 765
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                        className: "dash-secondary",
                                                                                        disabled: busy,
                                                                                        onClick: ()=>operation(j.tender_id, "sync"),
                                                                                        children: "Cardano sync"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                        lineNumber: 58,
                                                                                        columnNumber: 825
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                        className: "dash-secondary",
                                                                                        disabled: busy,
                                                                                        onClick: ()=>operation(j.tender_id, "midnight-sync"),
                                                                                        children: "Midnight sync"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                        lineNumber: 58,
                                                                                        columnNumber: 941
                                                                                    }, this),
                                                                                    j.status === "failed" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                        className: "dash-secondary",
                                                                                        disabled: busy,
                                                                                        onClick: ()=>operation(j.tender_id, "relay"),
                                                                                        children: "Reconcile & queue relay"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                        lineNumber: 58,
                                                                                        columnNumber: 1089
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                                lineNumber: 58,
                                                                                columnNumber: 821
                                                                            }, this)
                                                                        ]
                                                                    }, j.id, true, {
                                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                        lineNumber: 58,
                                                                        columnNumber: 615
                                                                    }, this))
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                                lineNumber: 58,
                                                                columnNumber: 580
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                        lineNumber: 58,
                                                        columnNumber: 438
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 58,
                                                    columnNumber: 405
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Empty, {
                                                    children: "No relay jobs recorded."
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 58,
                                                    columnNumber: 1257
                                                }, this),
                                                notice && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    role: "status",
                                                    className: "dash-notice",
                                                    children: notice
                                                }, void 0, false, {
                                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                                    lineNumber: 58,
                                                    columnNumber: 1305
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 58,
                                            columnNumber: 52
                                        }, this),
                                        active === "tenders" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$WorkspaceDirectory$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            user: user
                                        }, `${user.id}:${version}`, false, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 59,
                                            columnNumber: 23
                                        }, this),
                                        active === "activity" && (role === "admin" || role === "auditor") && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$OperationsDirectory$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            mode: "activity",
                                            revision: version
                                        }, void 0, false, {
                                            fileName: "[project]/app/dashboard/[role]/page.tsx",
                                            lineNumber: 60,
                                            columnNumber: 60
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/dashboard/[role]/page.tsx",
                                    lineNumber: 53,
                                    columnNumber: 181
                                }, this)
                            }, active, false, {
                                fileName: "[project]/app/dashboard/[role]/page.tsx",
                                lineNumber: 53,
                                columnNumber: 134
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/dashboard/[role]/page.tsx",
                        lineNumber: 48,
                        columnNumber: 873
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/dashboard/[role]/page.tsx",
                lineNumber: 48,
                columnNumber: 24
            }, this)
        ]
    }, void 0, true);
}
}),
];

//# sourceMappingURL=_6adc4f8c._.js.map