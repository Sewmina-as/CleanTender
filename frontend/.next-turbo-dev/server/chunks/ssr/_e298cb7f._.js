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
"[project]/app/components/QualificationPanel.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>QualificationPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
function QualificationPanel({ tenderId, role, open }) {
    const base = `/tenders/${tenderId}/qualifications`;
    const [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [rev, setRev] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        const load = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`${base}?offset=${page * 20}&limit=21`).then((d)=>{
                if (live) {
                    setData(d);
                    setError('');
                }
            }).catch((e)=>{
                if (live) setError(e instanceof Error ? e.message : 'Qualification unavailable');
            });
        void load();
        const timer = setInterval(load, 15000);
        return ()=>{
            live = false;
            clearInterval(timer);
        };
    }, [
        base,
        page,
        rev
    ]);
    async function send(path, body) {
        setBusy(true);
        setError('');
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(path, {
                method: 'POST',
                body: JSON.stringify(body)
            });
            setRev((v)=>v + 1);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Request failed');
        } finally{
            setBusy(false);
        }
    }
    function declare(e) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void send(base, {
            declaration: f.get('declaration'),
            conflict_declaration: f.get('conflict_declaration')
        });
    }
    function decide(e, id) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void send(`${base}/${id}/review`, {
            approved: f.get('decision') === 'approve',
            reason: f.get('reason'),
            independent: f.get('independent') === 'on'
        });
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel",
        id: "qualifications",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                children: "Supplier eligibility"
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationPanel.tsx",
                lineNumber: 12,
                columnNumber: 61
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Required before a new bid. The assigned auditor reviews self-reported declarations separately from sealed prices. A recorded decision is not legal identity verification."
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationPanel.tsx",
                lineNumber: 12,
                columnNumber: 90
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout err",
                role: "alert",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationPanel.tsx",
                lineNumber: 12,
                columnNumber: 274
            }, this),
            !data ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Loading eligibility…"
            }, void 0, false, {
                fileName: "[project]/app/components/QualificationPanel.tsx",
                lineNumber: 12,
                columnNumber: 337
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    role === 'vendor' && data.items.length === 0 && (open ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        className: "delivery-form",
                        onSubmit: declare,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                children: [
                                    "How you meet the published requirements",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                        required: true,
                                        minLength: 10,
                                        maxLength: 4000,
                                        name: "declaration"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/QualificationPanel.tsx",
                                        lineNumber: 12,
                                        columnNumber: 511
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/QualificationPanel.tsx",
                                lineNumber: 12,
                                columnNumber: 465
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                children: [
                                    "Conflict-of-interest declaration (describe any conflict or state none)",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                        required: true,
                                        minLength: 5,
                                        maxLength: 2000,
                                        name: "conflict_declaration"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/QualificationPanel.tsx",
                                        lineNumber: 12,
                                        columnNumber: 667
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/QualificationPanel.tsx",
                                lineNumber: 12,
                                columnNumber: 590
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "btn",
                                disabled: busy,
                                children: "Submit declaration"
                            }, void 0, false, {
                                fileName: "[project]/app/components/QualificationPanel.tsx",
                                lineNumber: 12,
                                columnNumber: 754
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/QualificationPanel.tsx",
                        lineNumber: 12,
                        columnNumber: 414
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Qualification window closed."
                    }, void 0, false, {
                        fileName: "[project]/app/components/QualificationPanel.tsx",
                        lineNumber: 12,
                        columnNumber: 829
                    }, this)),
                    data.items.slice(0, 20).map((q)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                            className: "delivery-item",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "dash-status",
                                    children: q.status
                                }, void 0, false, {
                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                    lineNumber: 12,
                                    columnNumber: 943
                                }, this),
                                role !== 'vendor' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    children: [
                                        "Supplier account #",
                                        q.vendor_id
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1008
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: q.declaration
                                }, void 0, false, {
                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1049
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "Declared conflicts: ",
                                        q.conflict_declaration
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1071
                                }, this),
                                q.review_note && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: [
                                        "Decision note: ",
                                        q.review_note
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1138
                                }, this),
                                data.can_review && open && q.status === 'pending' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                    className: "delivery-form",
                                    onSubmit: (e)=>decide(e, q.id),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            children: [
                                                "Decision",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    name: "decision",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "approve",
                                                            children: "Approve eligibility"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/QualificationPanel.tsx",
                                                            lineNumber: 12,
                                                            columnNumber: 1322
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "reject",
                                                            children: "Reject eligibility"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/QualificationPanel.tsx",
                                                            lineNumber: 12,
                                                            columnNumber: 1374
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                                    lineNumber: 12,
                                                    columnNumber: 1298
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/QualificationPanel.tsx",
                                            lineNumber: 12,
                                            columnNumber: 1283
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            children: [
                                                "Reason",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                                    name: "reason",
                                                    minLength: 5,
                                                    maxLength: 2000,
                                                    required: true
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                                    lineNumber: 12,
                                                    columnNumber: 1454
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/QualificationPanel.tsx",
                                            lineNumber: 12,
                                            columnNumber: 1441
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "checkbox",
                                                    name: "independent",
                                                    required: true
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                                    lineNumber: 12,
                                                    columnNumber: 1534
                                                }, this),
                                                " I confirm independent review without a conflict of interest."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/QualificationPanel.tsx",
                                            lineNumber: 12,
                                            columnNumber: 1527
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            className: "btn",
                                            disabled: busy,
                                            children: "Record final decision"
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/QualificationPanel.tsx",
                                            lineNumber: 12,
                                            columnNumber: 1655
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/QualificationPanel.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1222
                                }, this)
                            ]
                        }, q.id, true, {
                            fileName: "[project]/app/components/QualificationPanel.tsx",
                            lineNumber: 12,
                            columnNumber: 897
                        }, this)),
                    role === 'vendor' && data.items[0]?.status === 'approved' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "callout info",
                        children: "Eligibility approved. You may submit one bid before the online cutoff."
                    }, void 0, false, {
                        fileName: "[project]/app/components/QualificationPanel.tsx",
                        lineNumber: 12,
                        columnNumber: 1799
                    }, this),
                    role !== 'vendor' && !data.items.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "No declarations on this page."
                    }, void 0, false, {
                        fileName: "[project]/app/components/QualificationPanel.tsx",
                        lineNumber: 12,
                        columnNumber: 1940
                    }, this),
                    role !== 'vendor' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "contract-row",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: !page,
                                onClick: ()=>setPage((p)=>p - 1),
                                children: "Previous"
                            }, void 0, false, {
                                fileName: "[project]/app/components/QualificationPanel.tsx",
                                lineNumber: 12,
                                columnNumber: 2025
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "dash-secondary",
                                disabled: data.items.length <= 20,
                                onClick: ()=>setPage((p)=>p + 1),
                                children: "Next"
                            }, void 0, false, {
                                fileName: "[project]/app/components/QualificationPanel.tsx",
                                lineNumber: 12,
                                columnNumber: 2124
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/QualificationPanel.tsx",
                        lineNumber: 12,
                        columnNumber: 1995
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/QualificationPanel.tsx",
        lineNumber: 12,
        columnNumber: 9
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
"[project]/app/components/ParticipationStatus.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ParticipationStatus
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/participation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tenderOutcome.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
;
function ParticipationStatus({ id, role }) {
    const [record, setRecord] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (role !== 'vendor') return;
        let live = true;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/my/tender-visits/${id}`, {
            method: 'PUT'
        }).catch(()=>{
            if (live) setError('Viewing history could not be saved.');
        });
        return ()=>{
            live = false;
        };
    }, [
        id,
        role
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (role !== 'vendor') return;
        let live = true, running = false;
        async function load() {
            if (running) return;
            running = true;
            try {
                const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["participationFor"])(id);
                if (live) {
                    setRecord(r);
                    setError('');
                }
            } catch  {
                if (live) setError('Your participation status is temporarily unavailable.');
            } finally{
                running = false;
            }
        }
        void load();
        const timer = setInterval(load, 10000);
        window.addEventListener('cleantender:refresh-tender', load);
        window.addEventListener('focus', load);
        return ()=>{
            live = false;
            clearInterval(timer);
            window.removeEventListener('cleantender:refresh-tender', load);
            window.removeEventListener('focus', load);
        };
    }, [
        id,
        role
    ]);
    if (role !== 'vendor') return error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        className: "muted",
        role: "status",
        children: error
    }, void 0, false, {
        fileName: "[project]/app/components/ParticipationStatus.tsx",
        lineNumber: 12,
        columnNumber: 34
    }, this) : null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
        className: "participation-status",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "dash-kicker",
                        children: "YOUR PARTICIPATION"
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationStatus.tsx",
                        lineNumber: 13,
                        columnNumber: 54
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        children: record?.won ? 'You won this tender' : record?.bid_states.length ? record.bid_states.join(' · ') : record ? 'No account-linked bid recorded' : 'Checking your participation…'
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationStatus.tsx",
                        lineNumber: 13,
                        columnNumber: 109
                    }, this),
                    record?.phase === 'cancelled' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: [
                            __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"][record.outcome?.reason || 'unknown'] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"].unknown,
                            ". No further bidding action is required."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ParticipationStatus.tsx",
                        lineNumber: 13,
                        columnNumber: 310
                    }, this),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "status",
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationStatus.tsx",
                        lineNumber: 13,
                        columnNumber: 437
                    }, this),
                    record?.bid_states.some((s)=>s === 'reveal required' || s === 'reveal failed') && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadReceipt"])(id) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Restore your original bid receipt to reveal on this device."
                    }, void 0, false, {
                        fileName: "[project]/app/components/ParticipationStatus.tsx",
                        lineNumber: 13,
                        columnNumber: 557
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ParticipationStatus.tsx",
                lineNumber: 13,
                columnNumber: 49
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                className: "dash-secondary",
                href: record?.won ? `/contracts/${id}` : '/dashboard/vendor#participation',
                children: [
                    record?.won ? 'Open contract' : 'My tenders',
                    " →"
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ParticipationStatus.tsx",
                lineNumber: 13,
                columnNumber: 630
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/ParticipationStatus.tsx",
        lineNumber: 13,
        columnNumber: 9
    }, this);
}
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
"[project]/app/components/Clarifications.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Clarifications
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
function Clarifications({ id, open, ownBuyer, focusId }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [rows, setRows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]), [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [rev, setRev] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0), [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(''), [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const base = `/tenders/${id}/clarifications`;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        setLoading(true);
        setError('');
        (focusId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`${base}/${focusId}`).then((q)=>[
                q
            ]) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`${base}?offset=${page * 20}&limit=21`)).then((v)=>{
            if (live) setRows(v);
        }).catch((e)=>{
            if (live) setError(e.message);
        }).finally(()=>{
            if (live) setLoading(false);
        });
        return ()=>{
            live = false;
        };
    }, [
        base,
        page,
        rev,
        user?.id,
        focusId
    ]);
    async function send(e, path) {
        e.preventDefault();
        const form = e.currentTarget;
        const text = String(new FormData(form).get('text') ?? '');
        setBusy(true);
        setError('');
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(path, {
                method: 'POST',
                body: JSON.stringify({
                    text
                })
            });
            form.reset();
            if (path === base && focusId) window.location.hash = "clarifications";
            setPage(0);
            setRev((v)=>v + 1);
            window.dispatchEvent(new Event("ct-notifications"));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unable to save.');
        } finally{
            setBusy(false);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "apex-clarifications",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "apex-feature-head",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "apex-feature-icon",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                            name: "clarifications",
                            size: 30
                        }, void 0, false, {
                            fileName: "[project]/app/components/Clarifications.tsx",
                            lineNumber: 12,
                            columnNumber: 121
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 85
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "Clarify before you commit."
                            }, void 0, false, {
                                fileName: "[project]/app/components/Clarifications.tsx",
                                lineNumber: 12,
                                columnNumber: 174
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: "Questions and answers are visible to everyone. Supplier account identities are not shown. Do not include prices, personal details or confidential information."
                            }, void 0, false, {
                                fileName: "[project]/app/components/Clarifications.tsx",
                                lineNumber: 12,
                                columnNumber: 209
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 169
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 50
            }, this),
            open && user?.role === 'vendor' && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                className: "dash-panel delivery-form",
                onSubmit: (e)=>void send(e, base),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        children: [
                            "Ask about the tender requirements",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                name: "text",
                                required: true,
                                minLength: 5,
                                maxLength: 3000,
                                placeholder: "What would you like the buyer to clarify?"
                            }, void 0, false, {
                                fileName: "[project]/app/components/Clarifications.tsx",
                                lineNumber: 12,
                                columnNumber: 531
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 491
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "btn",
                        disabled: busy,
                        children: "Publish question"
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 658
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 416
            }, this),
            !open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "callout info",
                children: "The clarification period has closed. Published questions and answers remain available."
            }, void 0, false, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 739
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "callout err",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 866
            }, this),
            loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "status",
                children: "Loading questions…"
            }, void 0, false, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 927
            }, this) : rows.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "ed-empty",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "clarifications",
                        size: 32
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 1009
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        children: "No questions yet"
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 1050
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Published clarifications appear here."
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 1075
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 983
            }, this) : rows.slice(0, 20).map((q)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                    className: "dash-panel apex-question",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "dash-kicker",
                            children: [
                                "PUBLIC QUESTION · ",
                                new Date(q.created_at).toLocaleString()
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/Clarifications.tsx",
                            lineNumber: 12,
                            columnNumber: 1207
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            children: q.question
                        }, void 0, false, {
                            fileName: "[project]/app/components/Clarifications.tsx",
                            lineNumber: 12,
                            columnNumber: 1303
                        }, this),
                        q.answer ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "apex-answer",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                    children: "Buyer response"
                                }, void 0, false, {
                                    fileName: "[project]/app/components/Clarifications.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1363
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: q.answer
                                }, void 0, false, {
                                    fileName: "[project]/app/components/Clarifications.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1394
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/Clarifications.tsx",
                            lineNumber: 12,
                            columnNumber: 1334
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "muted",
                            children: "Awaiting buyer response"
                        }, void 0, false, {
                            fileName: "[project]/app/components/Clarifications.tsx",
                            lineNumber: 12,
                            columnNumber: 1418
                        }, this),
                        ownBuyer && open && !q.answer && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            className: "delivery-form",
                            onSubmit: (e)=>void send(e, `${base}/${q.id}/answer`),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    children: [
                                        "Answer for all suppliers",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                            name: "text",
                                            required: true,
                                            minLength: 5,
                                            maxLength: 3000
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/Clarifications.tsx",
                                            lineNumber: 12,
                                            columnNumber: 1610
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/Clarifications.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1579
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    className: "btn",
                                    disabled: busy,
                                    children: "Publish final response"
                                }, void 0, false, {
                                    fileName: "[project]/app/components/Clarifications.tsx",
                                    lineNumber: 12,
                                    columnNumber: 1681
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/Clarifications.tsx",
                            lineNumber: 12,
                            columnNumber: 1495
                        }, this)
                    ]
                }, q.id, true, {
                    fileName: "[project]/app/components/Clarifications.tsx",
                    lineNumber: 12,
                    columnNumber: 1150
                }, this)),
            focusId ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: "dash-secondary",
                onClick: ()=>{
                    window.location.hash = "clarifications";
                },
                children: "View all questions"
            }, void 0, false, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 1781
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "market-pagination",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: !page || loading,
                        onClick: ()=>setPage((p)=>p - 1),
                        children: "Previous"
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 1933
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            "Page ",
                            page + 1
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 2041
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        disabled: rows.length < 21 || loading,
                        onClick: ()=>setPage((p)=>p + 1),
                        children: "Next"
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 2067
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "dash-secondary",
                        onClick: ()=>setRev((v)=>v + 1),
                        children: "Refresh"
                    }, void 0, false, {
                        fileName: "[project]/app/components/Clarifications.tsx",
                        lineNumber: 12,
                        columnNumber: 2180
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/Clarifications.tsx",
                lineNumber: 12,
                columnNumber: 1898
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/Clarifications.tsx",
        lineNumber: 12,
        columnNumber: 9
    }, this);
}
}),
"[project]/app/components/BookmarkButton.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>BookmarkButton
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
function BookmarkButton({ id }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [record, setRecord] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const key = `${user?.id}:${id}`;
    const path = `/my/bookmarks/${id}`;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        setError('');
        if (user) (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(path).then((v)=>{
            if (live) setRecord({
                key,
                saved: v.saved
            });
        }).catch((e)=>{
            if (live) setError(e.message);
        });
        return ()=>{
            live = false;
        };
    }, [
        key,
        path,
        user?.id
    ]);
    if (!user) return null;
    const saved = record?.key === key && record.saved;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: "dash-secondary",
                type: "button",
                "aria-pressed": saved,
                disabled: busy || record?.key !== key,
                onClick: async ()=>{
                    setBusy(true);
                    setError('');
                    try {
                        const v = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(path, {
                            method: saved ? 'DELETE' : 'PUT'
                        });
                        setRecord({
                            key,
                            saved: v.saved
                        });
                    } catch (e) {
                        setError(e instanceof Error ? e.message : 'Could not update saved tender');
                    } finally{
                        setBusy(false);
                    }
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "bookmark"
                    }, void 0, false, {
                        fileName: "[project]/app/components/BookmarkButton.tsx",
                        lineNumber: 3,
                        columnNumber: 944
                    }, this),
                    saved ? 'Saved opportunity' : 'Save opportunity'
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/BookmarkButton.tsx",
                lineNumber: 3,
                columnNumber: 577
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                role: "alert",
                className: "err",
                children: error
            }, void 0, false, {
                fileName: "[project]/app/components/BookmarkButton.tsx",
                lineNumber: 3,
                columnNumber: 1032
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/BookmarkButton.tsx",
        lineNumber: 3,
        columnNumber: 572
    }, this);
}
}),
"[project]/app/tenders/[id]/PhaseBanner.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PhaseBanner
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
const copy = {
    draft: {
        label: "Draft",
        title: "Ready when you are",
        text: "Review the requirements and payment schedule before opening this tender.",
        icon: "tenders"
    },
    open: {
        label: "Bidding open",
        title: "A fair chance for every supplier",
        text: "Suppliers can submit a private price. Only sealed commitments are visible during bidding.",
        icon: "lock"
    },
    reveal: {
        label: "Reveal period",
        title: "Time to reveal sealed bids",
        text: "Suppliers must reveal their own bid with the original receipt. Unrevealed bids cannot win.",
        icon: "receipts"
    },
    waiting: {
        label: "Awaiting outcome",
        title: "Checking the final bids",
        text: "The worker must verify the final result and record the award or eligible refund. This can take a few minutes.",
        icon: "automation"
    },
    awarded: {
        label: "Awarded",
        title: "A winning bid has been recorded",
        text: "Work can now proceed. Payments depend on the required milestone approvals.",
        icon: "approvals"
    },
    completed: {
        label: "Completed",
        title: "Procurement completed",
        text: "The required milestone payments have been recorded. Review the transaction history for details.",
        icon: "approvals"
    },
    cancelled: {
        label: "Cancelled",
        title: "This tender is closed",
        text: "No further bids are accepted. Check the activity history for any recorded refund.",
        icon: "tenders"
    }
};
function timeLeft(end, now) {
    const seconds = Math.max(0, Math.ceil((Date.parse(end) - now) / 1000));
    if (!Number.isFinite(seconds)) return "Unavailable";
    const d = Math.floor(seconds / 86400), h = Math.floor(seconds / 3600) % 24, m = Math.floor(seconds / 60) % 60, s = seconds % 60;
    return `${d ? `${d}d ` : ""}${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}
function PhaseBanner({ phase, tender, now, bidCount, revealedCount, cutoff, online, action, onAction }) {
    const reduced = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    const c = copy[phase];
    const awarded = phase === "awarded" || phase === "completed";
    const timed = phase === "open" || phase === "reveal";
    const deadline = phase === "open" ? tender.bidding_end : tender.reveal_end;
    const close = Date.parse(deadline) - (online ? cutoff * 60000 : 0);
    const remaining = timed && now >= close;
    const money = (n)=>(n / 1e6).toLocaleString(undefined, {
            maximumFractionDigits: 6
        });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].section, {
        initial: reduced ? false : {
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
        className: `phase-banner phase-${phase}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "phase-main",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "phase-kicker",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "phase-dot"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 21,
                                columnNumber: 63
                            }, this),
                            c.label
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                        lineNumber: 21,
                        columnNumber: 33
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        children: c.title
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                        lineNumber: 21,
                        columnNumber: 107
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: c.text
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                        lineNumber: 21,
                        columnNumber: 125
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "phase-action",
                        onClick: onAction,
                        children: [
                            action,
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                name: "arrow",
                                size: 18
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 21,
                                columnNumber: 200
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                        lineNumber: 21,
                        columnNumber: 140
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                lineNumber: 21,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "phase-visual",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["motion"].div, {
                        className: "phase-orbit",
                        initial: reduced || !awarded ? false : {
                            scale: .8,
                            opacity: .4
                        },
                        animate: {
                            scale: 1,
                            opacity: 1
                        },
                        transition: {
                            type: "spring",
                            stiffness: 220,
                            damping: 20
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: `phase-icon ${phase === "waiting" ? "waiting-pulse" : ""}`,
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                    name: c.icon,
                                    size: 40
                                }, void 0, false, {
                                    fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                    lineNumber: 23,
                                    columnNumber: 253
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 23,
                                columnNumber: 183
                            }, this),
                            awarded && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "phase-sparkles",
                                "aria-hidden": "true",
                                children: [
                                    "✦",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("i", {
                                        children: "✧"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                        lineNumber: 23,
                                        columnNumber: 355
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: "✦"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                        lineNumber: 23,
                                        columnNumber: 363
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 23,
                                columnNumber: 302
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                        lineNumber: 23,
                        columnNumber: 7
                    }, this),
                    timed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: remaining ? online ? "Online submissions closed" : "Deadline passed" : "Time left until deadline"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 16
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                className: "phase-clock",
                                "aria-label": remaining ? "Submission cutoff passed" : "Time remaining",
                                children: timeLeft(deadline, now)
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 124
                            }, this),
                            online && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: [
                                    "Online cutoff: ",
                                    cutoff,
                                    " min before deadline"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 265
                            }, this)
                        ]
                    }, void 0, true) : awarded && tender.winning_bid != null ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: "Recorded winning bid"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 364
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: [
                                    money(tender.winning_bid),
                                    " ADA"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 399
                            }, this)
                        ]
                    }, void 0, true) : phase === "waiting" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: "Recorded reveals"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 471
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: [
                                    revealedCount,
                                    " / ",
                                    bidCount
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 502
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "phase-progress",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("i", {
                                    style: {
                                        width: `${bidCount ? Math.min(100, revealedCount / bidCount * 100) : 0}%`
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                    lineNumber: 24,
                                    columnNumber: 580
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 547
                            }, this)
                        ]
                    }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: "Allocated budget"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 671
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: [
                                    money(tender.budget_lovelace),
                                    " ADA"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                                lineNumber: 24,
                                columnNumber: 702
                            }, this)
                        ]
                    }, void 0, true),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                        children: "Testnet · no real currency"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                        lineNumber: 25,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
                lineNumber: 22,
                columnNumber: 5
            }, this)
        ]
    }, phase, true, {
        fileName: "[project]/app/tenders/[id]/PhaseBanner.tsx",
        lineNumber: 20,
        columnNumber: 10
    }, this);
}
}),
"[project]/app/components/TenderOutcomePanel.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>TenderOutcomePanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tenderOutcome.ts [app-ssr] (ecmascript)");
;
;
;
;
function TenderOutcomePanel({ outcome, status, tenderId, report = false }) {
    const cancelled = status === 'cancelled';
    if (!cancelled && !outcome?.waiting_state && ![
        'queued',
        'running',
        'failed'
    ].includes(outcome?.refund_state || '')) return null;
    if (!outcome) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "dash-panel outcome-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                children: "Procurement cancelled"
            }, void 0, false, {
                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                lineNumber: 8,
                columnNumber: 67
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Outcome evidence is temporarily unavailable. Refresh before drawing conclusions about the cause or refund."
            }, void 0, false, {
                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                lineNumber: 8,
                columnNumber: 97
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
        lineNumber: 8,
        columnNumber: 21
    }, this);
    const reason = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"][outcome.reason] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"].unknown;
    const waiting = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["waitingCopy"][outcome.waiting_state || ''] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refundCopy"][outcome.refund_state] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["waitingCopy"].awaiting_verification;
    const refund = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refundCopy"][outcome.refund_state] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refundCopy"].not_recorded;
    const showRefund = cancelled || [
        'queued',
        'running',
        'failed'
    ].includes(outcome.refund_state) || outcome.waiting_state === 'no_winner';
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: `dash-panel outcome-panel ${cancelled ? 'outcome-closed' : ''}`,
        "aria-label": "Procurement outcome",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "outcome-heading",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "outcome-symbol",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                            name: cancelled ? 'close' : 'automation',
                            size: 26
                        }, void 0, false, {
                            fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                            lineNumber: 14,
                            columnNumber: 71
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 14,
                        columnNumber: 39
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: cancelled ? 'FINAL PROCUREMENT OUTCOME' : 'PROCESSING STATUS'
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 14,
                                columnNumber: 139
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: cancelled ? reason : waiting[0]
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 14,
                                columnNumber: 235
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: cancelled ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonText"][outcome.reason] || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonText"].unknown : waiting[1]
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 14,
                                columnNumber: 273
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 14,
                        columnNumber: 134
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                lineNumber: 14,
                columnNumber: 3
            }, this),
            cancelled && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "outcome-facts",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: "Indexed commitments"
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 15,
                                columnNumber: 51
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: outcome.indexed_commitments
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 15,
                                columnNumber: 85
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 15,
                        columnNumber: 46
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: "Indexed reveals"
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 15,
                                columnNumber: 142
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: outcome.indexed_reveals ?? 'Not public yet'
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 15,
                                columnNumber: 172
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 15,
                        columnNumber: 137
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                children: "Contract award"
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 15,
                                columnNumber: 243
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: "Not awarded"
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 15,
                                columnNumber: 272
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 15,
                        columnNumber: 238
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                lineNumber: 15,
                columnNumber: 15
            }, this),
            cancelled && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "muted sm",
                children: [
                    outcome.reason_evidence === 'historical' ? 'Reason inferred from historical recorded outcome evidence. ' : outcome.reason_evidence === 'recorded' ? 'Reason recorded by the application. ' : '',
                    outcome.source ? `Decision source: ${outcome.source}. ` : '',
                    "Indexed counts may lag the blockchain. ",
                    outcome.cancelled_at ? `Recorded ${new Date(outcome.cancelled_at).toLocaleString()}.` : ''
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                lineNumber: 16,
                columnNumber: 15
            }, this),
            showRefund && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "outcome-finance",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "wallet",
                        size: 24
                    }, void 0, false, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 17,
                        columnNumber: 49
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: "FINANCIAL OUTCOME"
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 17,
                                columnNumber: 87
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                children: refund[0]
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 17,
                                columnNumber: 141
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: refund[1]
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 17,
                                columnNumber: 161
                            }, this),
                            outcome.refund_transaction && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                className: "dash-link",
                                href: `https://preprod.cardanoscan.io/transaction/${outcome.refund_transaction}`,
                                target: "_blank",
                                rel: "noreferrer",
                                children: "Inspect Cardano refund ↗"
                            }, void 0, false, {
                                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                                lineNumber: 17,
                                columnNumber: 208
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 17,
                        columnNumber: 82
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                lineNumber: 17,
                columnNumber: 16
            }, this),
            !report && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                className: "dash-secondary",
                href: `/tenders/${tenderId}#chain-history`,
                children: [
                    "Review recorded activity ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        name: "arrow",
                        size: 16
                    }, void 0, false, {
                        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                        lineNumber: 18,
                        columnNumber: 115
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/TenderOutcomePanel.tsx",
                lineNumber: 18,
                columnNumber: 13
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/TenderOutcomePanel.tsx",
        lineNumber: 13,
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
"[project]/app/tenders/[id]/BidForm.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>BidForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/participation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/walletContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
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
function BidForm({ tenderId, midnight = false, simulated = false, biddingEnd, cutoffMinutes = 10, minimumBid = 1, budget = Number.MAX_SAFE_INTEGER, requiresQualification = false }) {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const { address, isConnected, openModal, walletKey: connectedWalletKey } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWallet"])();
    const walletKey = connectedWalletKey === "demo" ? null : (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["paymentKeyHash"])(address);
    const [payoutKey, setPayoutKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [chainStatus, setChainStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const closesAt = biddingEnd ? new Date(biddingEnd).getTime() - cutoffMinutes * 60_000 : null;
    const onlineClosed = midnight && closesAt !== null && Date.now() >= closesAt;
    const [bidAda, setBidAda] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [statusError, setStatusError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [receipt, setReceipt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [stored, setStored] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [linked, setLinked] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [lookupError, setLookupError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [lookupRev, setLookupRev] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [eligible, setEligible] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!requiresQualification) return;
        let live = true;
        const load = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/tenders/${tenderId}/qualifications`).then((r)=>{
                if (live) setEligible(r.items.some((q)=>q.status === "approved"));
            }).catch(()=>{
                if (live) setEligible(null);
            });
        void load();
        const timer = setInterval(load, 5000);
        return ()=>{
            live = false;
            clearInterval(timer);
        };
    }, [
        requiresQualification,
        tenderId,
        user?.id
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        if (user?.role !== "vendor") return;
        setLinked(null);
        setLookupError("");
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$participation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["participationFor"])(tenderId).then((r)=>{
            if (live) setLinked(r.bid_states.length > 0);
        }).catch((e)=>{
            if (live) setLookupError(e.message);
        });
        return ()=>{
            live = false;
        };
    }, [
        tenderId,
        user?.id,
        lookupRev
    ]);
    // A vendor who already bid from this browser sees their receipt instead of a second form.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setReceipt((0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadReceipt"])(tenderId));
    }, [
        tenderId
    ]);
    // Midnight mode: follow the bid until it is recorded on the ledger.
    const checkChain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (key)=>{
        try {
            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/bids/${key}/status`, {
                cache: "no-store",
                signal: AbortSignal.timeout(10000)
            });
            if (!res.ok) throw new Error("Bid status unavailable");
            setChainStatus(await res.json());
            setStatusError("");
        } catch  {
            setStatusError("Bid status could not be refreshed. Keep your original receipt; the transaction outcome may be unknown.");
        }
    }, [
        tenderId
    ]);
    const chainBusy = chainStatus?.bid.state === "pending" || chainStatus?.bid.state === "running";
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (receipt) checkChain(receipt.bidderKey);
    }, [
        midnight,
        receipt,
        checkChain
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!receipt) return;
        const t = setInterval(()=>checkChain(receipt.bidderKey), 5000);
        return ()=>clearInterval(t);
    }, [
        receipt,
        checkChain
    ]);
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        if (requiresQualification && eligible !== true) return setError("Wait for the assigned auditor to approve your supplier declaration.");
        if (linked !== false) return setError("Check your existing participation before creating a new sealed bid.");
        const amountAda = bidAda.trim();
        const lovelace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adaToLovelace"])(amountAda);
        if (lovelace === null) return setError("Please enter a valid bid amount greater than 0 ADA.");
        if (lovelace < minimumBid || lovelace > budget) return setError(`Enter a bid between ${minimumBid / 1e6} and ${budget / 1e6} ADA.`);
        if (!window.crypto?.subtle) return setError("This browser cannot seal bids (Web Crypto is unavailable). Use HTTPS or localhost.");
        const payout = payoutKey.trim().toLowerCase();
        if (!/^[0-9a-f]{56}$/.test(payout)) {
            return setError("Enter the Cardano payment key hash you want to be paid to (56 hex), or use your wallet.");
        }
        setSubmitting(true);
        try {
            const secret = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["randomSecret"])();
            const bidderKey = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["midnightBidderKey"])(secret);
            const commitment = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["midnightCommitment"])(tenderId, secret, lovelace, payout);
            const r = {
                version: 3,
                payoutKey: payout,
                tenderId,
                secret,
                bidderKey,
                commitment,
                amountLovelace: lovelace,
                amountAda,
                placedAt: new Date().toISOString()
            };
            // Save before submitting: a lost response must not destroy the only reveal secret.
            setStored((0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveReceipt"])(r));
            setReceipt(r);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postJson"])(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/bids`, {
                bidder_key: bidderKey,
                commitment
            });
            await checkChain(r.bidderKey);
            setBidAda("");
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to submit sealed bid.");
        } finally{
            setSubmitting(false);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "muted sm",
                children: [
                    "Valid bid: ",
                    minimumBid / 1e6,
                    "–",
                    budget / 1e6,
                    " ADA. Save your receipt; you must reveal it after bidding closes."
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 144,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "pill",
                                children: "Sealed bid"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 147,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "Submit Sealed Bid"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 148,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 146,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "pill2 approved",
                        children: "Status: Bidding Open"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 150,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 145,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "muted sm",
                style: {
                    maxWidth: 640,
                    marginTop: 8
                },
                children: "Your price is sealed in this browser with a random secret. Only an anonymous key and a commitment are sent. After bidding closes you reveal the price with the same secret, and it is checked against the commitment. Your account association is restricted and used to identify the verified winning supplier after award. The database operator can access this mapping."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 153,
                columnNumber: 7
            }, this),
            user && user.role === "vendor" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    background: "rgba(16,185,129,.1)",
                    color: "#065f46",
                    padding: "8px 12px",
                    borderRadius: 8,
                    marginTop: 12,
                    fontSize: ".8rem",
                    fontWeight: 600
                },
                children: [
                    "🏢 Bidding on behalf of: ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                        children: user.organization || user.full_name
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 161,
                        columnNumber: 36
                    }, this),
                    " (Vendor account)"
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 160,
                columnNumber: 9
            }, this),
            !user || user.role !== "vendor" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                children: user ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        "You are signed in as a ",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                            children: user.role
                        }, void 0, false, {
                            fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                            lineNumber: 169,
                            columnNumber: 38
                        }, this),
                        ". Only vendors can bid."
                    ]
                }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            className: "link",
                            href: "/login",
                            children: "Sign in"
                        }, void 0, false, {
                            fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                            lineNumber: 172,
                            columnNumber: 15
                        }, this),
                        " or ",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            className: "link",
                            href: "/register",
                            children: "register"
                        }, void 0, false, {
                            fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                            lineNumber: 172,
                            columnNumber: 64
                        }, this),
                        " as a vendor to place a bid. Your price is sealed and your identity is hidden from other participants before award. The platform records a restricted account association to identify the verified winner."
                    ]
                }, void 0, true)
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 167,
                columnNumber: 9
            }, this) : receipt ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: `callout ${!statusError && !error && chainStatus?.exists && (!midnight || chainStatus.bid.state === "done" || chainStatus.bid.state === "none") ? "ok" : "info"}`,
                style: {
                    padding: "16px 18px"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        style: {
                            fontWeight: 700,
                            color: "#166534",
                            margin: 0
                        },
                        children: statusError ? "Bid status temporarily unavailable." : error || chainStatus?.exists === false ? "Submission not confirmed. Retry using the same receipt." : midnight && receipt.version === 3 ? chainStatus?.bid.state === "done" ? "✔ Your sealed bid is recorded on Midnight." : chainStatus?.exists && chainStatus.bid.state === "none" ? "Sealed commitment indexed; no website submission job recorded." : chainStatus?.bid.state === "failed" ? "✖ Your bid could not be recorded on Midnight." : chainBusy ? "Your sealed bid is queued or processing on Midnight…" : "Checking whether the sealed bid is recorded…" : chainStatus?.exists ? "✔ Your sealed bid is recorded." : "Checking bid submission…"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 179,
                        columnNumber: 11
                    }, this),
                    statusError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "status",
                        children: statusError
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 189,
                        columnNumber: 25
                    }, this),
                    midnight && chainStatus?.bid.state === "failed" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                        className: "sm",
                        style: {
                            whiteSpace: "pre-wrap",
                            color: "#7f1d1d",
                            margin: "8px 0"
                        },
                        children: chainStatus.bid.error
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 191,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "sm",
                        style: {
                            margin: "8px 0"
                        },
                        children: [
                            "Sealed price: ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: [
                                    receipt.amountAda,
                                    " ADA"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 194,
                                columnNumber: 27
                            }, this),
                            " · Anonymous key ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                children: [
                                    receipt.bidderKey.slice(0, 12),
                                    "…"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 194,
                                columnNumber: 74
                            }, this),
                            receipt.payoutKey && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    " · Paid to ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                        children: [
                                            receipt.payoutKey.slice(0, 10),
                                            "…"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                        lineNumber: 195,
                                        columnNumber: 48
                                    }, this)
                                ]
                            }, void 0, true)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 193,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "sm",
                        style: {
                            margin: "8px 0"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: "Download your bid receipt now."
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 198,
                                columnNumber: 13
                            }, this),
                            " It holds the secret you need to reveal this bid. Without it the bid cannot be revealed and cannot win.",
                            !stored && " This browser could not save it, so the download is your only copy."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 197,
                        columnNumber: 11
                    }, this),
                    (error || chainStatus?.exists === false || chainStatus?.bid.state === "failed") && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "btn",
                        type: "button",
                        disabled: submitting || !chainStatus || Boolean(statusError) || chainBusy || onlineClosed,
                        onClick: async ()=>{
                            setSubmitting(true);
                            setError("");
                            try {
                                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postJson"])(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/bids`, {
                                    bidder_key: receipt.bidderKey,
                                    commitment: receipt.commitment
                                });
                                await checkChain(receipt.bidderKey);
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
                            } catch (err) {
                                setError(err instanceof Error ? err.message : "Submission failed");
                            } finally{
                                setSubmitting(false);
                            }
                        },
                        children: "Retry same sealed bid"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 203,
                        columnNumber: 13
                    }, this),
                    receipt && error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "err",
                        role: "alert",
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 213,
                        columnNumber: 32
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "btn",
                        type: "button",
                        onClick: ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["downloadReceipt"])(receipt),
                        children: "⬇ Download bid receipt"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 214,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 178,
                columnNumber: 9
            }, this) : linked === true ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                        children: "A bid already belongs to this account."
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 219,
                        columnNumber: 39
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Restore the original receipt instead of creating a second bid on this device."
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 219,
                        columnNumber: 84
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field",
                        children: [
                            "Restore receipt (.json)",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "file",
                                accept: ".json,application/json",
                                onChange: async (e)=>{
                                    const file = e.currentTarget.files?.[0];
                                    if (!file) return;
                                    try {
                                        if (file.size > 64000) throw new Error("Receipt is too large.");
                                        const raw = await file.text();
                                        if (JSON.parse(raw)?.tenderId !== tenderId) throw new Error("Choose the receipt for this tender.");
                                        setReceipt(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["importReceipt"])(raw));
                                        setError("");
                                    } catch (err) {
                                        setError(err instanceof Error ? err.message : "Invalid receipt");
                                    }
                                }
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 219,
                                columnNumber: 216
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 219,
                        columnNumber: 168
                    }, this),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "alert",
                        className: "err",
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 219,
                        columnNumber: 670
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        className: "dash-secondary",
                        href: "/dashboard/vendor#participation",
                        children: "My tenders →"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 219,
                        columnNumber: 714
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 219,
                columnNumber: 9
            }, this) : linked === null ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                role: "status",
                children: [
                    lookupError || "Checking whether this account already has a bid…",
                    lookupError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: "dash-secondary",
                        onClick: ()=>setLookupRev((x)=>x + 1),
                        children: "Retry check"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 220,
                        columnNumber: 151
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 220,
                columnNumber: 28
            }, this) : requiresQualification && eligible !== true ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                children: [
                    "Submit your supplier declaration above and wait for approval before creating a new bid. ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                        href: "#qualifications",
                        children: "Review eligibility"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 222,
                        columnNumber: 127
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 222,
                columnNumber: 9
            }, this) : onlineClosed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                children: [
                    "Online bidding has closed: it stops ",
                    cutoffMinutes,
                    " minutes before the deadline so every bid can be recorded on Midnight in time."
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 224,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                onSubmit: handleSubmit,
                className: "form",
                style: {
                    marginTop: 20
                },
                noValidate: true,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Bid Amount (ADA)"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 231,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "number",
                                step: "any",
                                value: bidAda,
                                onChange: (e)=>setBidAda(e.target.value),
                                placeholder: "e.g. 50000",
                                inputMode: "decimal"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 232,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 230,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    display: "flex",
                                    justifyContent: "space-between",
                                    gap: 12
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        htmlFor: "bid-payout-key",
                                        children: simulated ? "Simulated payout key (56 hex)" : "Cardano payment key hash to be paid to (56 hex)"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                        lineNumber: 245,
                                        columnNumber: 17
                                    }, this),
                                    simulated && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "dash-secondary",
                                        type: "button",
                                        onClick: ()=>setPayoutKey((0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["randomSecret"])().slice(0, 56)),
                                        children: "Generate test key"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                        lineNumber: 246,
                                        columnNumber: 29
                                    }, this),
                                    isConnected && walletKey ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "btn-plain",
                                        onClick: ()=>setPayoutKey(walletKey),
                                        children: "Use my wallet"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                        lineNumber: 248,
                                        columnNumber: 19
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "btn-plain",
                                        onClick: openModal,
                                        children: "Connect wallet"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                        lineNumber: 250,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 244,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                id: "bid-payout-key",
                                value: payoutKey,
                                onChange: (e)=>setPayoutKey(e.target.value),
                                spellCheck: false,
                                autoComplete: "off",
                                placeholder: "Sealed into your bid: it cannot be changed later"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                                lineNumber: 253,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 243,
                        columnNumber: 13
                    }, this),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "alert",
                        className: "err",
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 264,
                        columnNumber: 21
                    }, this),
                    midnight && closesAt && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted sm",
                        style: {
                            margin: 0
                        },
                        children: [
                            "Online bidding closes ",
                            new Date(closesAt).toLocaleString("en-GB", {
                                dateStyle: "medium",
                                timeStyle: "short"
                            }),
                            "."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 266,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "btn",
                        type: "submit",
                        disabled: submitting,
                        style: {
                            justifySelf: "start"
                        },
                        children: submitting ? "Sealing & Submitting…" : "Seal & Submit Bid"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                        lineNumber: 271,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/BidForm.tsx",
                lineNumber: 229,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/BidForm.tsx",
        lineNumber: 143,
        columnNumber: 5
    }, this);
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
"[project]/lib/contractJourney.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "contractJourney",
    ()=>contractJourney,
    "milestoneStage",
    ()=>milestoneStage
]);
function milestoneStage(m, escrowVersion) {
    if (m.status === 'released') return 'paid';
    if (m.status === 'approved') return escrowVersion === 2 && !m.audit_approved ? 'audit' : 'payment';
    if (m.status === 'pending') return m.deliveries[0]?.status === 'submitted' ? 'buyer' : 'delivery';
    return 'unknown';
}
function contractJourney(c, role) {
    const rows = [
        ...c.milestones
    ].sort((a, b)=>a.position - b.position);
    const released = rows.filter((m)=>m.status === 'released').length;
    const next = rows.find((m)=>m.status !== 'released');
    const base = `/contracts/${c.id}`;
    const result = (title, detail, href, label)=>({
            title,
            detail,
            href,
            label,
            released,
            total: rows.length,
            position: next?.position
        });
    if (c.status === 'completed') return result('Contract completed', 'Review recorded payments and the public evidence report.', `/tenders/${c.id}/report`, 'View trust report');
    if (c.payment_held) return result('Payments suspended', 'A formal dispute is open. New application-initiated payments are paused; already submitted transactions cannot be reversed.', `${base}#issues`, 'Review disputes');
    if (c.supplier === null) return result('Supplier association unresolved', 'The award is recorded but the operator must verify the winning account before supplier delivery can proceed.', `${base}#overview`, 'Inspect award');
    if (!next) return result(rows.length ? 'Awaiting final reconciliation' : 'Milestone plan unavailable', rows.length ? 'All milestones are marked released; completion has not yet been recorded.' : 'Ask the operator to inspect the contract plan.', `${base}#payments`, 'Review payments');
    const n = `Milestone ${next.position + 1}`;
    const href = `${base}#milestone-${next.position}`;
    switch(milestoneStage(next, c.escrow_version)){
        case 'delivery':
            return result(c.can_submit ? 'Submit delivery evidence' : 'Waiting for supplier delivery', `${n}: ${next.deliveries[0]?.status === 'returned' ? 'corrections requested.' : 'delivery evidence is required.'}`, href, c.can_submit ? 'Submit deliverable' : 'View deliverables');
        case 'buyer':
            return result(c.can_review ? 'Review supplier evidence' : 'Waiting for buyer review', `${n}: the supplier has submitted evidence.`, href, c.can_review ? 'Review delivery' : 'View evidence');
        case 'audit':
            return result(c.can_audit && role === 'auditor' ? 'Review and authorize payment' : 'Waiting for independent auditor', `${n}: buyer approval recorded.`, href, c.can_audit && role === 'auditor' ? 'Review authorization' : 'View evidence');
        case 'payment':
            return result('Payment awaiting settlement', `${n}: required approval state recorded. Check payment processing and confirmation.`, `${base}#payments`, 'View payment status');
        default:
            return result('Review milestone state', `${n}: status not recognized.`, href, 'Inspect milestone');
    }
}
}),
"[project]/app/components/ContractJourney.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ContractJourney
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contractJourney$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/contractJourney.ts [app-ssr] (ecmascript)");
;
;
;
function ContractJourney({ data, role, onNavigate }) {
    const j = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contractJourney$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["contractJourney"])(data, role);
    const internal = j.href.startsWith(`/contracts/${data.id}#`);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "journey-panel",
        "aria-label": "Contract progress",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "journey-heading",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: "NEXT STEP · CONTRACT EXECUTION"
                            }, void 0, false, {
                                fileName: "[project]/app/components/ContractJourney.tsx",
                                lineNumber: 8,
                                columnNumber: 43
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: j.title
                            }, void 0, false, {
                                fileName: "[project]/app/components/ContractJourney.tsx",
                                lineNumber: 8,
                                columnNumber: 110
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: j.detail
                            }, void 0, false, {
                                fileName: "[project]/app/components/ContractJourney.tsx",
                                lineNumber: 8,
                                columnNumber: 128
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ContractJourney.tsx",
                        lineNumber: 8,
                        columnNumber: 38
                    }, this),
                    internal && onNavigate ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: "btn",
                        onClick: ()=>onNavigate(j.href.split('#')[1]),
                        children: [
                            j.label,
                            " →"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ContractJourney.tsx",
                        lineNumber: 8,
                        columnNumber: 173
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        className: "btn",
                        href: j.href,
                        children: [
                            j.label,
                            " →"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ContractJourney.tsx",
                        lineNumber: 8,
                        columnNumber: 279
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ContractJourney.tsx",
                lineNumber: 8,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "journey-progress",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        children: [
                            "Milestones released ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: [
                                    j.released,
                                    " / ",
                                    j.total
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/ContractJourney.tsx",
                                lineNumber: 9,
                                columnNumber: 66
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/ContractJourney.tsx",
                        lineNumber: 9,
                        columnNumber: 39
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("progress", {
                        max: j.total || 1,
                        value: j.released
                    }, void 0, false, {
                        fileName: "[project]/app/components/ContractJourney.tsx",
                        lineNumber: 9,
                        columnNumber: 105
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/ContractJourney.tsx",
                lineNumber: 9,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                className: "journey-milestones",
                children: [
                    ...data.milestones
                ].sort((a, b)=>a.position - b.position).map((m)=>{
                    const stage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contractJourney$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["milestoneStage"])(m, data.escrow_version);
                    const label = {
                        paid: 'Released',
                        audit: 'Auditor review',
                        payment: 'Awaiting settlement',
                        buyer: 'Buyer review',
                        delivery: 'Delivery evidence',
                        unknown: 'Review state'
                    }[stage];
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        "data-stage": stage,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "Milestone ",
                                    m.position + 1
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/ContractJourney.tsx",
                                lineNumber: 10,
                                columnNumber: 365
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                children: label
                            }, void 0, false, {
                                fileName: "[project]/app/components/ContractJourney.tsx",
                                lineNumber: 10,
                                columnNumber: 402
                            }, this)
                        ]
                    }, m.position, true, {
                        fileName: "[project]/app/components/ContractJourney.tsx",
                        lineNumber: 10,
                        columnNumber: 325
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/app/components/ContractJourney.tsx",
                lineNumber: 10,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "muted sm",
                children: "Payment progress reflects recorded milestone states, not an independent live-chain verification."
            }, void 0, false, {
                fileName: "[project]/app/components/ContractJourney.tsx",
                lineNumber: 11,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/ContractJourney.tsx",
        lineNumber: 7,
        columnNumber: 10
    }, this);
}
}),
"[project]/app/tenders/[id]/ContractAward.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ContractAward
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/contracts.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ContractJourney$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/ContractJourney.tsx [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
function ContractAward({ tenderId, role, userId }) {
    const [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [status, setStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('loading'), [rev, setRev] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let alive = true, running = false;
        setData(null);
        setStatus('loading');
        async function load() {
            if (running) return;
            running = true;
            try {
                const d = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/contracts/${tenderId}`);
                if (alive) {
                    setData(d);
                    setStatus('ready');
                }
            } catch (e) {
                if (alive) {
                    setData(null);
                    setStatus(e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiError"] && e.status === 403 ? 'restricted' : 'error');
                }
            } finally{
                running = false;
            }
        }
        void load();
        const timer = setInterval(load, 15000);
        window.addEventListener('focus', load);
        return ()=>{
            alive = false;
            clearInterval(timer);
            window.removeEventListener('focus', load);
        };
    }, [
        tenderId,
        userId,
        role,
        rev
    ]);
    if (status === 'restricted') return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
        className: "journey-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                children: "Contract access is restricted"
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                lineNumber: 10,
                columnNumber: 67
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "Only the authorized buyer, winning supplier, assigned auditor and administrators may access the private contract. If you expected access, check your account-linked award with the operator."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                lineNumber: 10,
                columnNumber: 105
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                className: "dash-secondary",
                href: `/dashboard/${role}#${role === 'vendor' ? 'participation' : 'contracts'}`,
                children: "Return to workspace →"
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                lineNumber: 10,
                columnNumber: 300
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
        lineNumber: 10,
        columnNumber: 34
    }, this);
    if (!data) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
        className: "journey-panel",
        role: "status",
        children: status === 'error' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
            children: [
                "Contract status could not be loaded. ",
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    className: "dash-secondary",
                    onClick: ()=>setRev((v)=>v + 1),
                    children: "Retry read"
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                    lineNumber: 11,
                    columnNumber: 122
                }, this)
            ]
        }, void 0, true) : 'Checking your contract access…'
    }, void 0, false, {
        fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
        lineNumber: 11,
        columnNumber: 18
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                className: "award-glass",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-kicker",
                                children: data.status === 'completed' ? 'CONTRACT COMPLETED' : 'AWARD RECORDED'
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                                lineNumber: 12,
                                columnNumber: 49
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: role === 'vendor' ? 'You won this tender' : data.supplier?.organization || data.supplier?.name || 'Winning supplier identity unresolved'
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                                lineNumber: 12,
                                columnNumber: 151
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: [
                                    data.supplier ? 'Winning supplier linked to the recorded award.' : 'This award has no verified account association. Operator review required.',
                                    " · ",
                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$contracts$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["money"])(data.winning_bid)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                                lineNumber: 12,
                                columnNumber: 288
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                        lineNumber: 12,
                        columnNumber: 44
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        className: "btn",
                        href: `/contracts/${tenderId}`,
                        children: "Open contract →"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                        lineNumber: 12,
                        columnNumber: 469
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                lineNumber: 12,
                columnNumber: 11
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ContractJourney$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                data: data,
                role: role
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/ContractAward.tsx",
                lineNumber: 12,
                columnNumber: 555
            }, this)
        ]
    }, void 0, true);
}
}),
"[project]/app/tenders/[id]/useTenderActions.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useTenderActions",
    ()=>useTenderActions
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
const busy = (a)=>a?.state === "queued" || a?.state === "running";
function useTenderActions(tenderId, onSettled) {
    const [actions, setActions] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [statusError, setStatusError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const wasBusy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(false);
    const refresh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        try {
            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/actions`, {
                cache: "no-store",
                headers: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authHeaders"])(),
                signal: AbortSignal.timeout(10000)
            });
            if (!res.ok) throw new Error("Action status unavailable");
            const a = await res.json();
            setActions(a);
            setStatusError("");
            const nowBusy = busy(a.refund) || busy(a.release);
            if (wasBusy.current && !nowBusy) onSettled?.();
            wasBusy.current = nowBusy;
        } catch  {
            setStatusError("Action status could not be refreshed. Controls are paused until the next successful check.");
            setActions(null);
        }
    }, [
        tenderId,
        onSettled
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        refresh();
    }, [
        refresh
    ]);
    const anyBusy = busy(actions?.refund) || busy(actions?.release);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const t = setInterval(refresh, 5000);
        return ()=>clearInterval(t);
    }, [
        refresh
    ]);
    const start = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (path)=>{
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postJson"])(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}${path}`, {});
        wasBusy.current = true;
        await refresh();
    }, [
        tenderId,
        refresh
    ]);
    return {
        actions,
        refresh,
        start,
        busy: anyBusy,
        statusError
    };
}
}),
"[project]/lib/permissions.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "canManageTender",
    ()=>canManageTender
]);
function canManageTender(user, creatorId) {
    if (!user) return false;
    if (user.role === "admin") return true;
    return user.role === "buyer" && creatorId === user.id;
}
}),
"[project]/app/tenders/[id]/MilestonesList.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MilestonesList
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$useTenderActions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/useTenderActions.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/permissions.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
const HEX64 = /^[0-9a-fA-F]{64}$/;
const ada = (n)=>(n / 1_000_000).toLocaleString("en-US", {
        maximumFractionDigits: 2
    });
const short = (h)=>`${h.slice(0, 10)}…${h.slice(-6)}`;
function generateTxHash() {
    if ("TURBOPACK compile-time truthy", 1) {
        return Array.from({
            length: 64
        }, ()=>Math.floor(Math.random() * 16).toString(16)).join("");
    }
    //TURBOPACK unreachable
    ;
    const bytes = undefined;
}
function MilestonesList({ tenderId, initialMilestones, tenderStatus, budgetLovelace, creatorId, demoMode = false, escrowVersion = 1 }) {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [milestones, setMilestones] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialMilestones);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>setMilestones(initialMilestones), [
        initialMilestones
    ]);
    const [actionLoading, setActionLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [releaseTxInputs, setReleaseTxInputs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    const [openReleaseForm, setOpenReleaseForm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [reviewPosition, setReviewPosition] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [reviewReason, setReviewReason] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    // "Pay on Cardano": the worker runs release.mjs; when it finishes, reload the milestones.
    const reloadMilestones = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listMilestones"])(tenderId).then(setMilestones).catch(()=>undefined);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
    }, [
        tenderId,
        router
    ]);
    const { actions, start: startAction, statusError } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$useTenderActions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useTenderActions"])(tenderId, reloadMilestones);
    const payOnChain = Boolean(actions?.escrow_locked && actions?.release_enabled);
    const release = actions?.release;
    async function payMilestone(position) {
        setError("");
        try {
            await startAction(`/milestones/${position}/pay`);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not start the payment.");
        }
    }
    const releasedLovelace = milestones.filter((m)=>m.status === "released").reduce((sum, m)=>sum + m.amount_lovelace, 0);
    const percentReleased = budgetLovelace > 0 ? Math.round(releasedLovelace / budgetLovelace * 100) : 0;
    const isAwarded = tenderStatus === "awarded";
    // Only the tender's buyer (or an admin) sees approve / release; everyone else gets a read-only view.
    const canManage = isAwarded && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canManageTender"])(user, creatorId) && (escrowVersion !== 2 || user?.role === "buyer");
    const isCompleted = tenderStatus === "completed";
    const awaitingCompletion = !isCompleted && milestones.length > 0 && milestones.every((m)=>m.status === "released");
    async function handleApprove(position) {
        setError("");
        setActionLoading(position);
        try {
            const updated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["approveMilestone"])(tenderId, position);
            setMilestones((prev)=>prev.map((m)=>m.position === position ? updated : m));
            setOpenReleaseForm(position);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to approve milestone.");
        } finally{
            setActionLoading(null);
        }
    }
    async function handleRelease(position) {
        setError("");
        const tx = (releaseTxInputs[position] || "").trim();
        if (!HEX64.test(tx)) {
            return setError("Please provide a valid 64-character hex Cardano transaction hash.");
        }
        setActionLoading(position);
        try {
            const updated = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["releaseMilestone"])(tenderId, position, tx);
            setMilestones((prev)=>prev.map((m)=>m.position === position ? updated : m));
            setOpenReleaseForm(null);
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to release milestone.");
        } finally{
            setActionLoading(null);
        }
    }
    function fillDemoTx(position) {
        const tx = generateTxHash();
        setReleaseTxInputs((prev)=>({
                ...prev,
                [position]: tx
            }));
        setError("");
    }
    if (tenderStatus === "cancelled") return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "block",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                children: "Original milestone plan"
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 119,
                columnNumber: 71
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "callout info",
                children: "This tender was cancelled before award. The planned milestones are not active payment obligations. Review the outcome and refund evidence in Overview."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 119,
                columnNumber: 103
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "list",
                children: milestones.map((m)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: [
                            "Milestone ",
                            m.position + 1,
                            " · ",
                            ada(m.amount_lovelace),
                            " ADA (planned)"
                        ]
                    }, m.position, true, {
                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                        lineNumber: 119,
                        columnNumber: 325
                    }, this))
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 119,
                columnNumber: 285
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
        lineNumber: 119,
        columnNumber: 44
    }, this);
    if (milestones.length === 0) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
            className: "block",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    children: "Milestones & Escrow Releases"
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                    lineNumber: 124,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "muted",
                    children: "No milestones defined for this tender."
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                    lineNumber: 125,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
            lineNumber: 123,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "block",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    flexWrap: "wrap",
                    gap: 8,
                    marginBottom: 16
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        children: "Milestones & Escrow Releases"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                        lineNumber: 133,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "muted sm",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: ada(releasedLovelace)
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                lineNumber: 135,
                                columnNumber: 11
                            }, this),
                            " of ",
                            ada(budgetLovelace),
                            " ADA Released (",
                            percentReleased,
                            "%)"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                        lineNumber: 134,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 132,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    height: 8,
                    background: "rgba(46,42,92,.1)",
                    borderRadius: 99,
                    overflow: "hidden",
                    marginBottom: 24
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    style: {
                        height: "100%",
                        width: `${percentReleased}%`,
                        background: "linear-gradient(90deg, var(--o1), var(--o2))",
                        transition: "width .4s ease"
                    }
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                    lineNumber: 140,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 139,
                columnNumber: 7
            }, this),
            isCompleted && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    background: "rgba(74,222,128,.15)",
                    color: "#166534",
                    padding: "12px 18px",
                    borderRadius: 10,
                    marginBottom: 20,
                    fontWeight: 600
                },
                children: [
                    "🎉 ",
                    actions?.simulated_payment ? "All simulated milestones are complete. No funds moved." : "All milestones are marked released. Tender is fully completed."
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 151,
                columnNumber: 9
            }, this),
            awaitingCompletion && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                role: "status",
                children: "All milestones are marked released. Awaiting the recorded final completion state."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 156,
                columnNumber: 28
            }, this),
            isAwarded && !actions && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "callout info",
                role: "status",
                children: statusError || "Checking payment availability…"
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 157,
                columnNumber: 29
            }, this),
            isAwarded && actions?.escrow_locked && !actions.release_enabled && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "callout info",
                children: "Website payments are not configured. Ask the operator to check settlement configuration."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 158,
                columnNumber: 69
            }, this),
            actions?.payment_held && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "callout info",
                children: "New payments suspended: an unresolved formal dispute must be resolved by an authorized administrator. Already dispatched transactions cannot be reversed."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 159,
                columnNumber: 33
            }, this),
            actions?.payment_plan_mismatch && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "err",
                children: "Payment blocked: the confirmed winning price does not match the escrow payment plan. Operator reconciliation is required."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 160,
                columnNumber: 42
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "err",
                style: {
                    marginBottom: 16
                },
                children: error
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 161,
                columnNumber: 17
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    display: "grid",
                    gap: 14
                },
                children: milestones.map((m, idx)=>{
                    const prevReleased = idx === 0 || milestones[idx - 1].status === "released";
                    const isLoading = actionLoading === m.position;
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                        className: "card",
                        style: {
                            padding: "18px 22px",
                            border: m.status === "released" ? "1.5px solid rgba(74,222,128,.3)" : m.status === "approved" ? "1.5px solid rgba(255,127,30,.3)" : "1px solid rgba(46,42,92,.08)"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: 12
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "eyebrow",
                                                style: {
                                                    display: "block",
                                                    marginBottom: 4
                                                },
                                                children: [
                                                    "Milestone ",
                                                    m.position + 1
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 179,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                style: {
                                                    margin: 0,
                                                    fontSize: "1.1rem"
                                                },
                                                children: [
                                                    ada(m.amount_lovelace),
                                                    " ADA"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 182,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 178,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        style: {
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 10
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `pill2 ${m.status}`,
                                                children: m.status === "released" ? "✔ Released" : m.status === "approved" ? "⏳ Approved" : "Pending"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 186,
                                                columnNumber: 19
                                            }, this),
                                            canManage && m.status === "pending" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "btn btn-sm",
                                                disabled: isLoading || !prevReleased,
                                                onClick: ()=>handleApprove(m.position),
                                                title: !prevReleased ? "Release previous milestone first" : "Verify deliverables and approve milestone",
                                                style: {
                                                    padding: "6px 14px",
                                                    fontSize: ".7rem",
                                                    cursor: prevReleased ? "pointer" : "not-allowed",
                                                    opacity: prevReleased ? 1 : 0.5
                                                },
                                                children: isLoading ? "Approving…" : "Approve Milestone"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 191,
                                                columnNumber: 21
                                            }, this),
                                            escrowVersion === 2 && m.status === "approved" && !m.auditor_approved_at && isAwarded && user?.role === "auditor" && actions?.can_audit && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "dash-secondary",
                                                onClick: ()=>{
                                                    setReviewPosition(m.position);
                                                    setReviewReason("");
                                                },
                                                children: "Request changes"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 208,
                                                columnNumber: 141
                                            }, this),
                                            escrowVersion === 2 && m.status === "approved" && !m.auditor_approved_at && (isAwarded && user?.role === "auditor" && actions?.can_audit ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "btn btn-sm",
                                                onClick: async ()=>{
                                                    try {
                                                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auditMilestone"])(tenderId, m.position);
                                                        setMilestones(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listMilestones"])(tenderId));
                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
                                                    } catch (err) {
                                                        setError(err instanceof Error ? err.message : "Audit failed");
                                                    }
                                                },
                                                children: "Authorize payment"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 210,
                                                columnNumber: 83
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "muted sm",
                                                children: "Waiting for auditor"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 210,
                                                columnNumber: 378
                                            }, this)),
                                            canManage && m.status === "approved" && actions?.simulated_payment && !!m.auditor_approved_at && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "btn",
                                                disabled: actionLoading !== null || Boolean(actions?.payment_held),
                                                onClick: async ()=>{
                                                    setActionLoading(m.position);
                                                    setError("");
                                                    try {
                                                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/tenders/${tenderId}/milestones/${m.position}/simulate-payment`, {
                                                            method: "POST"
                                                        });
                                                        reloadMilestones();
                                                    } catch (e) {
                                                        setError(e instanceof Error ? e.message : "Simulation failed");
                                                    } finally{
                                                        setActionLoading(null);
                                                    }
                                                },
                                                children: "Simulate payment (no funds)"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 212,
                                                columnNumber: 117
                                            }, this),
                                            canManage && m.status === "approved" && payOnChain && (escrowVersion === 1 || !!m.auditor_approved_at) && (release && (release.state === "queued" || release.state === "running") && release.position === m.position ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "pill2 approved",
                                                role: "status",
                                                children: "Paying on Cardano…"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 215,
                                                columnNumber: 23
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "btn btn-sm",
                                                disabled: Boolean(actions?.payment_held || actions?.payment_plan_mismatch || release && (release.state === "queued" || release.state === "running" || release.state === "failed") || m.position > 0 && milestones.find((previous)=>previous.position === m.position - 1)?.status !== "released"),
                                                onClick: ()=>payMilestone(m.position),
                                                style: {
                                                    padding: "6px 14px",
                                                    fontSize: ".7rem",
                                                    background: "linear-gradient(135deg, #10b981, #059669)"
                                                },
                                                children: release?.state === "failed" && release.position === m.position ? "Needs reconciliation" : "Pay now"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 217,
                                                columnNumber: 23
                                            }, this)),
                                            canManage && m.status === "approved" && !payOnChain && !actions?.simulated_payment && actions?.escrow_locked === false && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "btn btn-sm",
                                                disabled: Boolean(actions?.payment_held),
                                                onClick: ()=>setOpenReleaseForm(openReleaseForm === m.position ? null : m.position),
                                                style: {
                                                    padding: "6px 14px",
                                                    fontSize: ".7rem",
                                                    cursor: "pointer",
                                                    background: "linear-gradient(135deg, #10b981, #059669)"
                                                },
                                                children: openReleaseForm === m.position ? "Close" : "Release Payment"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 229,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 185,
                                        columnNumber: 17
                                    }, this),
                                    m.review_note && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "callout info",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                children: "Latest auditor feedback"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 245,
                                                columnNumber: 61
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: m.review_note
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 245,
                                                columnNumber: 101
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                children: [
                                                    m.status === "pending" ? "Buyer must review the feedback and approve again." : "Feedback retained for reference.",
                                                    " Do not include private or personal information."
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 245,
                                                columnNumber: 123
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 245,
                                        columnNumber: 31
                                    }, this),
                                    reviewPosition === m.position && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                        className: "form",
                                        onSubmit: async (e)=>{
                                            e.preventDefault();
                                            setError("");
                                            setActionLoading(m.position);
                                            try {
                                                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/tenders/${tenderId}/milestones/${m.position}/request-changes`, {
                                                    method: "POST",
                                                    body: JSON.stringify({
                                                        reason: reviewReason
                                                    })
                                                });
                                                setReviewPosition(null);
                                                reloadMilestones();
                                            } catch (e) {
                                                setError(e instanceof Error ? e.message : "Unable to request changes");
                                            } finally{
                                                setActionLoading(null);
                                            }
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "field",
                                                children: [
                                                    "Public review note (no private information)",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                                        required: true,
                                                        minLength: 5,
                                                        maxLength: 1000,
                                                        value: reviewReason,
                                                        onChange: (e)=>setReviewReason(e.target.value)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                        lineNumber: 246,
                                                        columnNumber: 515
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 246,
                                                columnNumber: 447
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "btn",
                                                disabled: actionLoading !== null,
                                                children: "Return to buyer for review"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 246,
                                                columnNumber: 641
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "dash-secondary",
                                                onClick: ()=>setReviewPosition(null),
                                                children: "Cancel"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 246,
                                                columnNumber: 732
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 246,
                                        columnNumber: 45
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                lineNumber: 177,
                                columnNumber: 15
                            }, this),
                            m.release_tx && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    marginTop: 12,
                                    paddingTop: 10,
                                    borderTop: "1px solid rgba(46,42,92,.06)",
                                    fontSize: ".82rem"
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "muted",
                                        children: "Cardano Escrow Payout Tx: "
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 252,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                        className: "link sm",
                                        href: `https://preprod.cardanoscan.io/transaction/${m.release_tx}`,
                                        target: "_blank",
                                        rel: "noreferrer",
                                        children: [
                                            short(m.release_tx),
                                            " ↗"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 253,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                lineNumber: 251,
                                columnNumber: 17
                            }, this),
                            canManage && m.status === "approved" && payOnChain && release?.state === "failed" && release.position === m.position && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "callout",
                                role: "alert",
                                style: {
                                    background: "rgba(179,38,30,.08)",
                                    color: "#7f1d1d"
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: "The payment failed."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 266,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                                        style: {
                                            whiteSpace: "pre-wrap",
                                            margin: "6px 0 0",
                                            fontSize: ".76rem"
                                        },
                                        children: release.error
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 267,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                lineNumber: 265,
                                columnNumber: 17
                            }, this),
                            canManage && m.status === "approved" && !payOnChain && !actions?.simulated_payment && !actions?.payment_held && actions?.escrow_locked === false && openReleaseForm === m.position && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    marginTop: 16,
                                    paddingTop: 14,
                                    borderTop: "1px dashed rgba(46,42,92,.15)"
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "field",
                                        style: {
                                            fontSize: ".82rem"
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                style: {
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center"
                                                },
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                        htmlFor: `release-tx-${m.position}`,
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                            children: "Cardano Payout Transaction Hash (64-hex)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                            lineNumber: 274,
                                                            columnNumber: 67
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                        lineNumber: 274,
                                                        columnNumber: 23
                                                    }, this),
                                                    demoMode && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>fillDemoTx(m.position),
                                                        className: "link sm",
                                                        style: {
                                                            background: "none",
                                                            border: 0,
                                                            cursor: "pointer",
                                                            color: "var(--o2)"
                                                        },
                                                        children: "🎲 Demo tx hash"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                        lineNumber: 275,
                                                        columnNumber: 36
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 273,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                id: `release-tx-${m.position}`,
                                                value: releaseTxInputs[m.position] || "",
                                                onChange: (e)=>setReleaseTxInputs({
                                                        ...releaseTxInputs,
                                                        [m.position]: e.target.value
                                                    }),
                                                placeholder: "e.g. 9b72...4a10",
                                                spellCheck: false
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                                lineNumber: 284,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 272,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        className: "btn btn-sm",
                                        disabled: isLoading,
                                        onClick: ()=>handleRelease(m.position),
                                        style: {
                                            marginTop: 10,
                                            cursor: "pointer",
                                            background: "linear-gradient(135deg, #10b981, #059669)"
                                        },
                                        children: isLoading ? "Releasing…" : `Confirm Release of ${ada(m.amount_lovelace)} ADA`
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                        lineNumber: 292,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                                lineNumber: 271,
                                columnNumber: 17
                            }, this)
                        ]
                    }, m.position, true, {
                        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                        lineNumber: 169,
                        columnNumber: 13
                    }, this);
                })
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
                lineNumber: 163,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/MilestonesList.tsx",
        lineNumber: 131,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/tenders/[id]/PublishForm.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PublishForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/permissions.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
const HEX64 = /^[0-9a-f]{64}$/i;
function PublishForm({ tenderId, creatorId, requireChainIds = false, autoOpen = false }) {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const [contract, setContract] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [escrowTx, setEscrowTx] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [showIds, setShowIds] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(requireChainIds && !autoOpen);
    const isAdmin = user?.role === "admin";
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [saving, setSaving] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [statusKnown, setStatusKnown] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [statusError, setStatusError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [open, setOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        state: "idle",
        error: null
    });
    const refreshState = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        try {
            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/auto-open`, {
                cache: "no-store",
                headers: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authHeaders"])(),
                signal: AbortSignal.timeout(10000)
            });
            if (!res.ok) throw new Error("Opening status unavailable");
            const s = await res.json();
            setOpen(s);
            setStatusKnown(true);
            setStatusError("");
            if (s.state === "done") (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
        } catch  {
            setStatusKnown(false);
            setStatusError("Opening status is unavailable. Check the API connection; do not resubmit until the status is known.");
        }
    }, [
        tenderId,
        router
    ]);
    // Pick up a run already in progress (e.g. after a reload), then follow it while it runs.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (autoOpen) refreshState();
    }, [
        autoOpen,
        refreshState
    ]);
    const busy = open.state === "queued" || open.state === "running";
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!autoOpen) return;
        const t = setInterval(refreshState, 5000);
        return ()=>clearInterval(t);
    }, [
        autoOpen,
        refreshState
    ]);
    async function startAutoOpen() {
        if (!statusKnown || busy || open.state === "done") return;
        if (open.state === "failed" && !window.confirm("Confirm the operator has checked the service logs and reconciled any previous escrow submission before requesting opening again.")) return;
        setError("");
        setSaving(true);
        try {
            setOpen(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postJson"])(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/auto-open`, {}));
        } catch (err) {
            setStatusKnown(false);
            setError(err instanceof Error ? err.message : "Could not start.");
        } finally{
            setSaving(false);
        }
    }
    async function handlePublish(e) {
        e.preventDefault();
        setError("");
        const c = contract.trim().toLowerCase();
        const tx = escrowTx.trim().toLowerCase();
        if (requireChainIds && (!c || !tx)) return setError("Paste both the Midnight contract address and the escrow transaction.");
        if (c && !HEX64.test(c)) return setError("The Midnight contract address must be 64 hex characters.");
        if (tx && !HEX64.test(tx)) return setError("The escrow transaction hash must be 64 hex characters.");
        setSaving(true);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postJson"])(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/publish`, {
                midnight_contract: c || null,
                escrow_tx: tx || null
            });
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
            setSaving(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not publish the tender.");
            setSaving(false);
        }
    }
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canManageTender"])(user, creatorId)) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
            className: "panel",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "pill2",
                    children: "Status: Draft"
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                    lineNumber: 102,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "muted sm",
                    style: {
                        marginTop: 10
                    },
                    children: "This tender has not been published yet. Only its buyer can open bidding."
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                    lineNumber: 103,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
            lineNumber: 101,
            columnNumber: 7
        }, this);
    }
    const manualForm = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        onSubmit: handlePublish,
        className: "form",
        style: {
            marginTop: 18
        },
        noValidate: true,
        children: [
            isAdmin && !requireChainIds && !autoOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                className: "btn-plain",
                style: {
                    justifySelf: "start"
                },
                onClick: ()=>setShowIds((v)=>!v),
                children: showIds ? "− Hide chain ids" : "+ I have deployed contracts"
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                lineNumber: 111,
                columnNumber: 9
            }, this),
            isAdmin && showIds && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Midnight contract address"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 118,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                value: contract,
                                onChange: (e)=>setContract(e.target.value),
                                spellCheck: false,
                                autoComplete: "off",
                                placeholder: "64 hex characters"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 119,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 117,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Cardano escrow transaction hash"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 122,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                value: escrowTx,
                                onChange: (e)=>setEscrowTx(e.target.value),
                                spellCheck: false,
                                autoComplete: "off",
                                placeholder: "64 hex characters"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 123,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 121,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true),
            (isAdmin && showIds || !autoOpen && !requireChainIds) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: autoOpen ? "btn btn-sm" : "btn",
                type: "submit",
                disabled: saving,
                style: {
                    justifySelf: "start"
                },
                children: saving ? "Opening…" : autoOpen ? "Open bidding with these ids" : "Open bidding"
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                lineNumber: 128,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
        lineNumber: 109,
        columnNumber: 5
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "pill",
                                children: requireChainIds || autoOpen ? "Midnight + Cardano" : "Demo mode"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 139,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "Open bidding"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 140,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 138,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "pill2",
                        children: "Status: Draft"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 142,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                lineNumber: 137,
                columnNumber: 7
            }, this),
            autoOpen ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted sm",
                        style: {
                            maxWidth: 660,
                            marginTop: 10
                        },
                        children: [
                            "One click deploys this tender's sealed-bid contract",
                            requireChainIds ? " on Midnight" : "",
                            ", locks the budget in the Cardano escrow with its milestones, and opens bidding. It takes a few minutes; you can leave this page."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 147,
                        columnNumber: 11
                    }, this),
                    !statusKnown && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "callout info",
                        role: "status",
                        children: statusError || "Checking opening status…"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 152,
                        columnNumber: 26
                    }, this),
                    busy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "operation-banner",
                        role: "status",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "operation-spinner",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 154,
                                columnNumber: 61
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: open.state === "queued" ? "Starting…" : "Working on it…"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 155,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                                        style: {
                                            margin: 0,
                                            paddingLeft: 18
                                        },
                                        children: [
                                            requireChainIds && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                children: "Deploy the sealed-bid contract on Midnight"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                                lineNumber: 157,
                                                columnNumber: 37
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                children: "Lock the budget in the Cardano escrow"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                                lineNumber: 158,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                children: "Open bidding"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                                lineNumber: 159,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 156,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "sm",
                                        children: "This page updates by itself. Do not submit again while an operation is running."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 161,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 154,
                                columnNumber: 116
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 154,
                        columnNumber: 13
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            open.state === "failed" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "callout",
                                role: "alert",
                                style: {
                                    background: "rgba(179,38,30,.08)",
                                    color: "#7f1d1d"
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: open.preflight_blocked ? "Opening blocked by preflight." : "Opening failed."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 167,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                                        style: {
                                            whiteSpace: "pre-wrap",
                                            margin: "6px 0 0",
                                            fontSize: ".76rem"
                                        },
                                        children: open.error
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 168,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "sm",
                                        children: "If deadlines have expired, contact the operator to reconcile and reset this draft before editing. Existing deployments must keep their original terms."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 169,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 166,
                                columnNumber: 17
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "btn",
                                type: "button",
                                onClick: startAutoOpen,
                                disabled: saving || !statusKnown || open.state === "done",
                                style: {
                                    marginTop: 16
                                },
                                children: saving ? "Requesting…" : !statusKnown ? "Waiting for status" : open.state === "done" ? "Opening recorded" : open.state === "failed" ? "Request opening after operator checks" : "Open bidding automatically"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 172,
                                columnNumber: 15
                            }, this),
                            isAdmin && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    marginTop: 14
                                },
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    className: "btn-plain",
                                    onClick: ()=>setShowIds((v)=>!v),
                                    children: showIds ? "− Hide manual entry" : "Or enter the ids by hand"
                                }, void 0, false, {
                                    fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                    lineNumber: 176,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 175,
                                columnNumber: 27
                            }, this)
                        ]
                    }, void 0, true),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "alert",
                        className: "err",
                        style: {
                            marginTop: 12
                        },
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 182,
                        columnNumber: 21
                    }, this),
                    isAdmin && statusKnown && !busy && showIds && manualForm
                ]
            }, void 0, true) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    requireChainIds ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                        className: "muted sm",
                        style: {
                            maxWidth: 660,
                            margin: "12px 0 0",
                            paddingLeft: 18,
                            display: "grid",
                            gap: 4
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                children: [
                                    "Run ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                        children: [
                                            "node open-tender.mjs ",
                                            tenderId
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 189,
                                        columnNumber: 23
                                    }, this),
                                    " in blockchain/scripts, or:"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 189,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                children: [
                                    "Deploy the contract with ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                        children: [
                                            "npx tsx scripts/deploy-tender.ts ",
                                            tenderId
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 190,
                                        columnNumber: 44
                                    }, this),
                                    " and lock the escrow with ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                        children: [
                                            "node lock.mjs ",
                                            tenderId
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                        lineNumber: 190,
                                        columnNumber: 126
                                    }, this),
                                    "."
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 190,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                children: "Ask an administrator to verify and recover any manually submitted transaction."
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                                lineNumber: 191,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 188,
                        columnNumber: 13
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted sm",
                        style: {
                            maxWidth: 660,
                            marginTop: 10
                        },
                        children: "Opens bidding straight away. Without real ids the backend uses placeholders, which is fine for a demo but cannot be settled on Cardano."
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 194,
                        columnNumber: 13
                    }, this),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "alert",
                        className: "err",
                        style: {
                            marginTop: 12
                        },
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
                        lineNumber: 199,
                        columnNumber: 21
                    }, this),
                    manualForm
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/PublishForm.tsx",
        lineNumber: 136,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/tenders/[id]/RevealForm.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RevealForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/walletContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
function RevealForm({ tenderId, revealEnd, midnight = false, cutoffMinutes = 10 }) {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const [chainStatus, setChainStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const onlineClosed = midnight && Date.now() >= new Date(revealEnd).getTime() - cutoffMinutes * 60_000;
    const { address, isConnected, openModal, walletKey: connectedWalletKey } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$walletContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useWallet"])();
    const walletKey = connectedWalletKey === "demo" ? null : (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["paymentKeyHash"])(address);
    const [mode, setMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("receipt");
    const [receipt, setReceipt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [legacyKey, setLegacyKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [legacyAda, setLegacyAda] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [payoutKey, setPayoutKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [submitting, setSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [statusError, setStatusError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [done, setDone] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setReceipt((0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadReceipt"])(tenderId));
    }, [
        tenderId
    ]);
    async function onReceiptFile(e) {
        setError("");
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            if (file.size > 64000) throw new Error("Receipt is too large.");
            const text = await file.text();
            const r = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["parseReceipt"])(text, tenderId);
            if (!r) throw new Error("That file is not a bid receipt for this tender.");
            setReceipt(r.version === 3 ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["importReceipt"])(text) : r);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid receipt");
        }
    }
    // Midnight mode: follow the reveal until Midnight has verified it.
    const sealedPayout = receipt?.version === 3 ? receipt.payoutKey ?? null : null;
    const checkChain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        if (!receipt) return;
        try {
            const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/bids/${receipt.bidderKey}/status`, {
                cache: "no-store",
                signal: AbortSignal.timeout(10000)
            });
            if (!res.ok) throw new Error("Reveal status unavailable");
            {
                const st = await res.json();
                setChainStatus(st);
                setStatusError("");
                if (st.revealed) (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
            }
        } catch  {
            setStatusError("Reveal status could not be refreshed. Keep the original receipt and check the recorded outcome before retrying.");
        }
    }, [
        receipt,
        tenderId,
        router
    ]);
    const revealBusy = chainStatus?.reveal.state === "pending" || chainStatus?.reveal.state === "running";
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (receipt) checkChain();
    }, [
        midnight,
        receipt,
        checkChain
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!receipt || chainStatus?.revealed) return;
        const t = setInterval(checkChain, 5000);
        return ()=>clearInterval(t);
    }, [
        receipt,
        checkChain,
        chainStatus?.revealed
    ]);
    async function handleReveal(e) {
        e.preventDefault();
        setError("");
        setDone("");
        const payout = (sealedPayout ?? payoutKey).trim().toLowerCase();
        if (!/^[0-9a-f]{56}$/.test(payout)) {
            return setError("Enter your Cardano payment key hash: exactly 56 hex characters.");
        }
        let body;
        if (mode === "receipt") {
            if (!receipt) return setError("Load your bid receipt first.");
            body = {
                secret: receipt.secret,
                amount_lovelace: receipt.amountLovelace,
                payout_key: payout
            };
        } else {
            const key = legacyKey.trim().toLowerCase();
            const lovelace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["adaToLovelace"])(legacyAda);
            if (!/^[0-9a-f]{16,64}$/.test(key)) return setError("Enter the vendor key you bid with (hex).");
            if (lovelace === null) return setError("Enter the ADA amount exactly as you typed it when bidding.");
            body = {
                secret: key,
                amount_lovelace: lovelace,
                amount_text: legacyAda.trim(),
                payout_key: payout
            };
        }
        setSubmitting(true);
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postJson"])(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/bids/reveal`, body);
            if (midnight) {
                await checkChain();
            } else {
                setDone("✔ Bid revealed and verified against your sealed commitment.");
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not reveal the bid.");
        } finally{
            setSubmitting(false);
        }
    }
    const ends = new Date(revealEnd).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short"
    });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "pill",
                                children: "Reveal phase"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 120,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: "Reveal Your Bid"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 121,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                        lineNumber: 119,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "pill2",
                        children: [
                            "Reveal closes ",
                            ends
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                        lineNumber: 123,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                lineNumber: 118,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "muted sm",
                style: {
                    maxWidth: 640,
                    marginTop: 8
                },
                children: [
                    "Bids that are not revealed before the deadline cannot win. The lowest valid revealed bid wins and",
                    midnight ? " is paid to the wallet sealed into it." : " is paid to the payment key hash you enter here."
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                lineNumber: 125,
                columnNumber: 7
            }, this),
            statusError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "callout info",
                role: "status",
                children: statusError
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                lineNumber: 130,
                columnNumber: 21
            }, this),
            chainStatus?.revealed || done ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout ok",
                role: "status",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                    children: "✔ Your bid is revealed and recorded."
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                    lineNumber: 132,
                    columnNumber: 51
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                lineNumber: 132,
                columnNumber: 9
            }, this) : midnight && revealBusy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                role: "status",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                        children: "⏳ Revealing on Midnight…"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                        lineNumber: 135,
                        columnNumber: 11
                    }, this),
                    " Midnight checks your price against your sealed bid. Processing time varies; this page updates by itself."
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                lineNumber: 134,
                columnNumber: 9
            }, this) : onlineClosed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                children: [
                    "Online reveals have closed: they stop ",
                    cutoffMinutes,
                    " minutes before the reveal deadline."
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                lineNumber: 139,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    midnight && chainStatus?.reveal.state === "failed" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "callout",
                        role: "alert",
                        style: {
                            background: "rgba(179,38,30,.08)",
                            color: "#7f1d1d"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: "The reveal failed on Midnight."
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 145,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                                style: {
                                    whiteSpace: "pre-wrap",
                                    margin: "6px 0 0",
                                    fontSize: ".76rem"
                                },
                                children: chainStatus.reveal.error
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 146,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                        lineNumber: 144,
                        columnNumber: 9
                    }, this),
                    !midnight && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: "flex",
                            gap: 16,
                            marginTop: 12
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "radio",
                                        checked: mode === "receipt",
                                        onChange: ()=>setMode("receipt")
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 150,
                                        columnNumber: 31
                                    }, this),
                                    " I have a bid receipt"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 150,
                                columnNumber: 9
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "radio",
                                        checked: mode === "legacy",
                                        onChange: ()=>setMode("legacy")
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 151,
                                        columnNumber: 31
                                    }, this),
                                    " I bid with the old form (vendor key)"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 151,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                        lineNumber: 149,
                        columnNumber: 21
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        onSubmit: handleReveal,
                        className: "form",
                        style: {
                            marginTop: 16
                        },
                        noValidate: true,
                        children: [
                            mode === "receipt" ? receipt ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    background: "rgba(46,42,92,.04)",
                                    padding: "12px 16px",
                                    borderRadius: 8,
                                    fontSize: ".85rem"
                                },
                                children: [
                                    "Receipt loaded: ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: [
                                            receipt.amountAda,
                                            " ADA"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 158,
                                        columnNumber: 31
                                    }, this),
                                    " · key ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                        children: [
                                            receipt.bidderKey.slice(0, 12),
                                            "…"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 158,
                                        columnNumber: 68
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 157,
                                columnNumber: 13
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Bid receipt (.json)"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 162,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "file",
                                        accept: "application/json,.json",
                                        onChange: onReceiptFile
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 163,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 161,
                                columnNumber: 13
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        className: "field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Vendor key you bid with"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                                lineNumber: 169,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                value: legacyKey,
                                                onChange: (e)=>setLegacyKey(e.target.value),
                                                spellCheck: false,
                                                autoComplete: "off"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                                lineNumber: 170,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 168,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        className: "field",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Bid amount (ADA), exactly as typed when bidding"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                                lineNumber: 173,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                value: legacyAda,
                                                onChange: (e)=>setLegacyAda(e.target.value),
                                                inputMode: "decimal"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                                lineNumber: 174,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 172,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true),
                            sealedPayout ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "sm",
                                style: {
                                    margin: 0
                                },
                                children: [
                                    "Paid to ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                        children: sealedPayout
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 181,
                                        columnNumber: 21
                                    }, this),
                                    " (sealed into your bid)."
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 180,
                                columnNumber: 11
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "field",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        style: {
                                            display: "flex",
                                            justifyContent: "space-between",
                                            gap: 12
                                        },
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                htmlFor: "payout-key",
                                                children: "Cardano payment key hash for payout (56 hex)"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                                lineNumber: 186,
                                                columnNumber: 13
                                            }, this),
                                            isConnected && walletKey ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "btn-plain",
                                                onClick: ()=>setPayoutKey(walletKey),
                                                children: "Use my wallet"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                                lineNumber: 188,
                                                columnNumber: 15
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                className: "btn-plain",
                                                onClick: openModal,
                                                children: "Connect wallet"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                                lineNumber: 190,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 185,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        id: "payout-key",
                                        value: payoutKey,
                                        onChange: (e)=>setPayoutKey(e.target.value),
                                        placeholder: "e.g. 1bcc78a54d78f27cfd41ce102d41970f293565a45d50947ab3475dd1",
                                        spellCheck: false,
                                        autoComplete: "off"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                        lineNumber: 193,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 184,
                                columnNumber: 9
                            }, this),
                            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                role: "alert",
                                className: "err",
                                children: error
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 204,
                                columnNumber: 19
                            }, this),
                            done && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                role: "status",
                                style: {
                                    color: "#166534",
                                    fontWeight: 600
                                },
                                children: done
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 205,
                                columnNumber: 18
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "btn",
                                type: "submit",
                                disabled: submitting || Boolean(statusError) || revealBusy || onlineClosed || midnight && mode === "receipt" && !!receipt && !chainStatus,
                                style: {
                                    justifySelf: "start"
                                },
                                children: submitting ? "Revealing…" : "Reveal Bid"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                                lineNumber: 207,
                                columnNumber: 9
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
                        lineNumber: 154,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/RevealForm.tsx",
        lineNumber: 117,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/tenders/[id]/MidnightBidPanel.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MidnightBidPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
"use client";
;
;
function MidnightBidPanel({ contract, phase, closesAt }) {
    const [copied, setCopied] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const closes = new Date(closesAt).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short"
    });
    const command = phase === "bidding" ? `npx tsx scripts/place-bid.ts ${contract} <amount_ada>` : `npx tsx scripts/reveal-bid.ts ${contract} <your_payout_key_hash>`;
    function copy(text, what) {
        navigator.clipboard?.writeText(text).then(()=>{
            setCopied(what);
            setTimeout(()=>setCopied(""), 1600);
        }, ()=>setCopied(""));
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "pill",
                                children: "Sealed on Midnight"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                                lineNumber: 38,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                children: phase === "bidding" ? "Place a sealed bid" : "Reveal your bid"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                                lineNumber: 39,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                        lineNumber: 37,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "pill2 approved",
                        children: [
                            phase === "bidding" ? "Bidding" : "Reveal",
                            " closes ",
                            closes
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                        lineNumber: 41,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                lineNumber: 36,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "muted sm",
                style: {
                    maxWidth: 660,
                    marginTop: 10
                },
                children: phase === "bidding" ? "Your price is sealed with a zero-knowledge proof on your own computer. Only an anonymous key and a commitment reach the ledger. Amounts are in ADA; the contract stores lovelace." : "Midnight checks your revealed price against the commitment you placed. Unrevealed bids cannot win. The lowest valid bid wins and is paid to the Cardano key hash you give."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                lineNumber: 44,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    marginTop: 18
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                className: "sm",
                                children: "Tender contract"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                                lineNumber: 52,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: "btn-plain",
                                onClick: ()=>copy(contract, "address"),
                                children: copied === "address" ? "✔ Copied" : "Copy address"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                                lineNumber: 53,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                        lineNumber: 51,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                        className: "cmd",
                        children: contract
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                        lineNumber: 57,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                lineNumber: 50,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    marginTop: 18
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                className: "sm",
                                children: "Run in your midnight-hello folder"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                                lineNumber: 62,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: "btn-plain",
                                onClick: ()=>copy(command, "command"),
                                children: copied === "command" ? "✔ Copied" : "Copy command"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                                lineNumber: 63,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                        lineNumber: 61,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                        className: "cmd",
                        children: command
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                        lineNumber: 67,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                lineNumber: 60,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "callout info",
                children: phase === "bidding" ? "Your bid secret is saved in bid-secrets/ on that computer. Keep it: you need it to reveal." : "Use the same computer you bid from (it holds your bid secret in bid-secrets/)."
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
                lineNumber: 70,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/MidnightBidPanel.tsx",
        lineNumber: 35,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/tenders/[id]/CancelPanel.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CancelPanel
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/permissions.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/bidReceipt.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$useTenderActions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/useTenderActions.ts [app-ssr] (ecmascript)");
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
function CancelPanel({ tenderId, status, creatorId }) {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const onSettled = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])(), [
        router
    ]);
    const { actions, start, busy, statusError } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$useTenderActions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useTenderActions"])(tenderId, onSettled);
    const [confirming, setConfirming] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [working, setWorking] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    if (!actions) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        className: "callout info",
        role: "status",
        children: statusError || "Checking cancellation and refund availability…"
    }, void 0, false, {
        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
        lineNumber: 34,
        columnNumber: 24
    }, this);
    const owner = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canManageTender"])(user, creatorId);
    const noWinner = actions.no_winner;
    if (status === "open" && !owner) return null;
    if (status === "reveal" && !noWinner) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
        className: "callout info",
        children: "Cancellation is unavailable while reveal is active or a revealed bid is recorded. Wait for the verified competition outcome."
    }, void 0, false, {
        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
        lineNumber: 38,
        columnNumber: 48
    }, this);
    if (status !== "open" && status !== "reveal") return null;
    const needsRefund = actions.escrow_locked;
    const refund = actions.refund;
    async function confirm() {
        setError("");
        setWorking(true);
        try {
            if (needsRefund) {
                await start("/refund");
            } else {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$bidReceipt$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["postJson"])(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/tenders/${tenderId}/cancel`, {});
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
            }
            setConfirming(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not cancel the tender.");
        } finally{
            setWorking(false);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        style: noWinner ? undefined : {
            borderColor: "rgba(46,42,92,.12)"
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "panel-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "pill",
                            children: noWinner ? "No valid bids" : "Buyer controls"
                        }, void 0, false, {
                            fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                            lineNumber: 66,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            children: noWinner ? "No indexed reveals after the deadline" : "Cancel this tender"
                        }, void 0, false, {
                            fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                            lineNumber: 67,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                    lineNumber: 65,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                lineNumber: 64,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "muted sm",
                style: {
                    maxWidth: 660,
                    marginTop: 10
                },
                children: noWinner ? "The local index contains no reveals. Final ledger verification is required before any eligible refund can proceed." : "Stops bidding for everyone. " + (needsRefund ? "An eligible refund must complete before the budget is returned to the buyer’s wallet." : "Nothing is locked on Cardano for this tender.")
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                lineNumber: 71,
                columnNumber: 7
            }, this),
            owner && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    busy && refund.state !== "idle" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "callout info",
                        role: "status",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: "Returning the budget on Cardano…"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                lineNumber: 82,
                                columnNumber: 15
                            }, this),
                            " This page updates by itself."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                        lineNumber: 81,
                        columnNumber: 13
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                        children: [
                            refund.state === "failed" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "callout",
                                role: "alert",
                                style: {
                                    background: "rgba(179,38,30,.08)",
                                    color: "#7f1d1d"
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        children: "The refund failed."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                        lineNumber: 88,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                                        style: {
                                            whiteSpace: "pre-wrap",
                                            margin: "6px 0 0",
                                            fontSize: ".76rem"
                                        },
                                        children: refund.error
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                        lineNumber: 89,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                lineNumber: 87,
                                columnNumber: 17
                            }, this),
                            refund.state === "failed" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "callout info",
                                children: "Ask the platform operator to reconcile the recorded transaction before retrying. No new refund will be submitted from this screen."
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                lineNumber: 93,
                                columnNumber: 17
                            }, this) : actions.finality_pending || actions.refund_request_blocked ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "callout info",
                                children: "Refund unavailable while finality checks, pending submissions or winner processing are unresolved."
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                lineNumber: 95,
                                columnNumber: 17
                            }, this) : needsRefund && !actions.refund_enabled ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "callout info",
                                children: "Website refunds are not configured. Contact the operator to reconcile the escrow and configure the refund service; do not submit a manual transaction blindly."
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                lineNumber: 97,
                                columnNumber: 17
                            }, this) : confirming ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    display: "flex",
                                    gap: 12,
                                    alignItems: "center",
                                    marginTop: 16,
                                    flexWrap: "wrap"
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                        className: "sm",
                                        children: [
                                            "Cancel tender",
                                            needsRefund ? " and refund the budget" : "",
                                            "? This cannot be undone."
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                        lineNumber: 100,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "btn btn-sm",
                                        type: "button",
                                        disabled: working,
                                        onClick: confirm,
                                        children: working ? "Working…" : "Yes, cancel"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                        lineNumber: 101,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "btn-plain",
                                        type: "button",
                                        onClick: ()=>setConfirming(false),
                                        children: "Keep it"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                        lineNumber: 104,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                lineNumber: 99,
                                columnNumber: 17
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                className: "btn btn-sm",
                                type: "button",
                                style: {
                                    marginTop: 16
                                },
                                onClick: ()=>setConfirming(true),
                                children: needsRefund ? "Cancel & refund" : "Cancel tender"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                                lineNumber: 107,
                                columnNumber: 17
                            }, this)
                        ]
                    }, void 0, true),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        role: "alert",
                        className: "err",
                        style: {
                            marginTop: 12
                        },
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
                        lineNumber: 113,
                        columnNumber: 21
                    }, this)
                ]
            }, void 0, true)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/CancelPanel.tsx",
        lineNumber: 63,
        columnNumber: 5
    }, this);
}
}),
"[project]/app/tenders/[id]/DraftEditor.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DraftEditor
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/permissions.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
const localDate = (value)=>{
    const d = new Date(value);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
function lovelace(value) {
    if (!/^\d+(\.\d{1,6})?$/.test(value.trim())) throw new Error("Use ADA amounts with at most six decimal places.");
    const [a, b = ""] = value.trim().split(".");
    const n = Number(a) * 1_000_000 + Number(b.padEnd(6, "0"));
    if (!Number.isSafeInteger(n) || n < 1_000_000) throw new Error("Each milestone must be at least 1 ADA.");
    return n;
}
function DraftEditor({ tender, milestones }) {
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const [title, setTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(tender.title), [description, setDescription] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(tender.description), [category, setCategory] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(tender.category);
    const [qualifications, setQualifications] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(tender.qualification_requirements ?? "");
    const [bidding, setBidding] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(localDate(tender.bidding_end)), [reveal, setReveal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(localDate(tender.reveal_end));
    const [plan, setPlan] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(milestones.map((m)=>String(m.amount_lovelace / 1e6)));
    const [expanded, setExpanded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false), [file, setFile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null), [message, setMessage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(""), [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$permissions$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canManageTender"])(user, tender.creator_id)) return null;
    async function save(e) {
        e.preventDefault();
        setBusy(true);
        setMessage("");
        try {
            const amounts = plan.map(lovelace);
            const budget = amounts.reduce((s, n)=>s + n, 0);
            if (!Number.isSafeInteger(budget)) throw new Error("Budget is too large.");
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["updateTender"])(tender.id, {
                title,
                description,
                category,
                qualification_requirements: qualifications,
                bidding_end: new Date(bidding).toISOString(),
                reveal_end: new Date(reveal).toISOString(),
                budget_lovelace: budget,
                milestones: amounts.map((amount_lovelace)=>({
                        amount_lovelace
                    }))
            });
            setMessage("Draft updated.");
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
        } catch (err) {
            setMessage(err instanceof Error ? err.message : "Draft update failed.");
        } finally{
            setBusy(false);
        }
    }
    async function upload() {
        if (!file) return;
        setBusy(true);
        setMessage("");
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["uploadTenderDocument"])(tender.id, file);
            setFile(null);
            setMessage("Document uploaded and SHA-256 recorded.");
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshTender"])();
        } catch (err) {
            setMessage(err instanceof Error ? err.message : "Upload failed.");
        } finally{
            setBusy(false);
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                className: "btn btn-sm",
                onClick: ()=>setExpanded(!expanded),
                children: expanded ? "Close draft editor" : "Edit draft / attach documents"
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                lineNumber: 22,
                columnNumber: 37
            }, this),
            expanded && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "muted sm",
                        children: "Edit terms and attach specifications before opening. Once escrow opening starts, terms and documents are frozen."
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                        lineNumber: 23,
                        columnNumber: 18
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        className: "form",
                        onSubmit: save,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field",
                                children: [
                                    "Title",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        value: title,
                                        onChange: (e)=>setTitle(e.target.value),
                                        required: true,
                                        minLength: 3,
                                        maxLength: 200
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                        lineNumber: 24,
                                        columnNumber: 37
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 24,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field",
                                children: [
                                    "Description",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                        value: description,
                                        onChange: (e)=>setDescription(e.target.value)
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                        lineNumber: 25,
                                        columnNumber: 43
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 25,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field",
                                children: [
                                    "Supplier qualifications",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                        maxLength: 12000,
                                        value: qualifications,
                                        onChange: (e)=>setQualifications(e.target.value)
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                        lineNumber: 26,
                                        columnNumber: 55
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 26,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field",
                                children: [
                                    "Category",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        value: category,
                                        onChange: (e)=>setCategory(e.target.value),
                                        required: true
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                        lineNumber: 27,
                                        columnNumber: 40
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 27,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field",
                                children: [
                                    "Bidding ends",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "datetime-local",
                                        value: bidding,
                                        onChange: (e)=>setBidding(e.target.value),
                                        required: true
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                        lineNumber: 28,
                                        columnNumber: 44
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 28,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field",
                                children: [
                                    "Reveal ends",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "datetime-local",
                                        value: reveal,
                                        onChange: (e)=>setReveal(e.target.value),
                                        required: true
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                        lineNumber: 29,
                                        columnNumber: 43
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 29,
                                columnNumber: 7
                            }, this),
                            plan.map((amount, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "field",
                                    children: [
                                        "Milestone ",
                                        i + 1,
                                        " (ADA)",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            inputMode: "decimal",
                                            value: amount,
                                            onChange: (e)=>setPlan((p)=>p.map((a, j)=>i === j ? e.target.value : a))
                                        }, void 0, false, {
                                            fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                            lineNumber: 30,
                                            columnNumber: 83
                                        }, this),
                                        plan.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setPlan((p)=>p.filter((_, j)=>j !== i)),
                                            children: "Remove milestone"
                                        }, void 0, false, {
                                            fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                            lineNumber: 30,
                                            columnNumber: 205
                                        }, this)
                                    ]
                                }, i, true, {
                                    fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                    lineNumber: 30,
                                    columnNumber: 29
                                }, this)),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                className: "btn btn-sm",
                                onClick: ()=>setPlan((p)=>[
                                            ...p,
                                            ""
                                        ]),
                                children: "Add milestone"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 31,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "submit",
                                className: "btn",
                                disabled: busy,
                                children: "Save draft"
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 31,
                                columnNumber: 110
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                        lineNumber: 23,
                        columnNumber: 158
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field",
                        children: [
                            "Tender document (PDF, PNG, JPG or DOCX)",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "file",
                                accept: ".pdf,.png,.jpg,.jpeg,.docx",
                                onChange: (e)=>setFile(e.target.files?.[0] ?? null)
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                                lineNumber: 32,
                                columnNumber: 76
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                        lineNumber: 32,
                        columnNumber: 12
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: "btn btn-sm",
                        disabled: !file || busy,
                        onClick: upload,
                        children: "Upload document"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                        lineNumber: 32,
                        columnNumber: 189
                    }, this)
                ]
            }, void 0, true),
            message && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "status",
                children: message
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
                lineNumber: 33,
                columnNumber: 15
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/tenders/[id]/DraftEditor.tsx",
        lineNumber: 22,
        columnNumber: 10
    }, this);
}
}),
"[project]/app/components/PageHeader.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PageHeader
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
;
;
function PageHeader({ back, eyebrow, title, intro, actions }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "page-head",
        children: [
            back && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: back.href,
                className: "crumb",
                children: [
                    "← ",
                    back.label
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/PageHeader.tsx",
                lineNumber: 20,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "page-head-row",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            eyebrow && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "eyebrow",
                                style: {
                                    display: "block",
                                    marginTop: back ? 14 : 0
                                },
                                children: eyebrow
                            }, void 0, false, {
                                fileName: "[project]/app/components/PageHeader.tsx",
                                lineNumber: 26,
                                columnNumber: 23
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                children: title
                            }, void 0, false, {
                                fileName: "[project]/app/components/PageHeader.tsx",
                                lineNumber: 27,
                                columnNumber: 11
                            }, this),
                            intro && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: intro
                            }, void 0, false, {
                                fileName: "[project]/app/components/PageHeader.tsx",
                                lineNumber: 28,
                                columnNumber: 21
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/PageHeader.tsx",
                        lineNumber: 25,
                        columnNumber: 9
                    }, this),
                    actions && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: "flex",
                            gap: 12,
                            alignItems: "center"
                        },
                        children: actions
                    }, void 0, false, {
                        fileName: "[project]/app/components/PageHeader.tsx",
                        lineNumber: 30,
                        columnNumber: 21
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/PageHeader.tsx",
                lineNumber: 24,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/PageHeader.tsx",
        lineNumber: 18,
        columnNumber: 5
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
"[project]/app/tenders/[id]/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>TenderPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$QualificationPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/QualificationPanel.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ParticipationStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/ParticipationStatus.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$Clarifications$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/Clarifications.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$BookmarkButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/BookmarkButton.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$PhaseBanner$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/PhaseBanner.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$TenderOutcomePanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/TenderOutcomePanel.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tenderOutcome.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderPresentation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tenderPresentation.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$RoleHelp$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/RoleHelp.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/UiIcon.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authContext.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$BidForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/BidForm.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$ContractAward$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/ContractAward.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$MilestonesList$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/MilestonesList.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$PublishForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/PublishForm.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$RevealForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/RevealForm.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$MidnightBidPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/MidnightBidPanel.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$CancelPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/CancelPanel.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$DraftEditor$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/tenders/[id]/DraftEditor.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$PageHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/PageHeader.tsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SiteHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/SiteHeader.tsx [app-ssr] (ecmascript)");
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
;
;
async function getChainConfig() {
    const res = await fetch(`${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["API_URL"]}/config/chain`, {
        cache: "no-store"
    });
    if (!res.ok) throw new Error("Chain configuration unavailable");
    return res.json();
}
const STEPS = [
    "draft",
    "open",
    "reveal",
    "waiting",
    "awarded",
    "execution",
    "completed"
];
const ada = (n)=>(n / 1_000_000).toLocaleString("en-US", {
        maximumFractionDigits: 2
    });
const when = (iso)=>new Date(iso).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short"
    });
const short = (h)=>`${h.slice(0, 10)}…${h.slice(-6)}`;
const kb = (n)=>`${Math.max(1, Math.round(n / 1024))} KB`;
function TenderPage() {
    const params = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useParams"])();
    const tenderId = Number(params.id);
    const { isLoading, user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authContext$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAuth"])();
    const viewer = `${user?.id ?? "guest"}:${user?.role ?? "anonymous"}`;
    const [data, setData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [downloadError, setDownloadError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [bidPage, setBidPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(0);
    const [bidRows, setBidRows] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [bidError, setBidError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [view, setView] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("overview");
    const [focusQuestion, setFocusQuestion] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])();
    const [now, setNow] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(Date.now);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const timer = setInterval(()=>setNow(Date.now()), 1000);
        return ()=>clearInterval(timer);
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const sync = ()=>{
            const v = location.hash.slice(1);
            const focused = /^clarification-(\d+)$/.exec(v);
            setFocusQuestion(focused ? Number(focused[1]) : undefined);
            setView(focused ? "clarifications" : [
                "overview",
                "tender-actions",
                "milestones",
                "bid-list",
                "chain-history",
                "documents",
                "clarifications"
            ].includes(v) ? v : "overview");
        };
        sync();
        window.addEventListener("hashchange", sync);
        return ()=>window.removeEventListener("hashchange", sync);
    }, [
        tenderId
    ]);
    function selectView(v) {
        setView(v);
        setFocusQuestion(undefined);
        location.hash = v;
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (isLoading) return;
        let alive = true, running = false;
        setData(null);
        setError("");
        async function refresh() {
            if (running) return;
            running = true;
            try {
                if (!Number.isSafeInteger(tenderId) || tenderId <= 0) throw new Error("Invalid tender ID");
                const tender = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getTender"])(tenderId);
                const [milestones, bids, docs, chain, events, bidSummary, outcome] = await Promise.all([
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listMilestones"])(tenderId),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listBids"])(tenderId),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listDocuments"])(tenderId),
                    getChainConfig(),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/tenders/${tenderId}/events`),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/tenders/${tenderId}/bid-summary`),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/tenders/${tenderId}/outcome`).catch(()=>null)
                ]);
                if (alive) {
                    setData({
                        viewer,
                        tender,
                        milestones,
                        bids,
                        docs,
                        chain,
                        events,
                        bidSummary,
                        outcome
                    });
                    setError("");
                }
            } catch (e) {
                if (alive) {
                    setData(null);
                    setError(e instanceof Error ? e.message : "Unable to load tender");
                }
            } finally{
                running = false;
            }
        }
        const tick = ()=>{
            void refresh();
        };
        tick();
        const timer = setInterval(tick, 10000);
        window.addEventListener("cleantender:refresh-tender", tick);
        return ()=>{
            alive = false;
            clearInterval(timer);
            window.removeEventListener("cleantender:refresh-tender", tick);
        };
    }, [
        tenderId,
        isLoading,
        viewer
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setBidPage(0);
        setBidRows(null);
        setBidError("");
    }, [
        tenderId,
        viewer
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let live = true;
        setBidRows(null);
        setBidError("");
        if (!bidPage || view !== "bid-list") return;
        const load = ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["listBids"])(tenderId, bidPage * 50, 50).then((rows)=>{
                if (live) {
                    setBidRows(rows);
                    setBidError("");
                }
            }).catch((e)=>{
                if (live) setBidError(e.message);
            });
        void load();
        const timer = setInterval(load, 10000);
        return ()=>{
            live = false;
            clearInterval(timer);
        };
    }, [
        tenderId,
        viewer,
        bidPage,
        view
    ]);
    if (!data || data.viewer !== viewer || data.tender.id !== tenderId || isLoading) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SiteHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/app/tenders/[id]/page.tsx",
                lineNumber: 90,
                columnNumber: 87
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "container page",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$PageHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        title: "Tender details",
                        intro: error || "Loading tender…"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 90,
                        columnNumber: 133
                    }, this),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "btn",
                        onClick: ()=>window.dispatchEvent(new Event("cleantender:refresh-tender")),
                        children: "Retry"
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 90,
                        columnNumber: 210
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/page.tsx",
                lineNumber: 90,
                columnNumber: 100
            }, this)
        ]
    }, void 0, true);
    if (data.tender.status === "draft" && !(user?.role === "admin" || user?.id === data.tender.creator_id)) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SiteHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/app/tenders/[id]/page.tsx",
                lineNumber: 91,
                columnNumber: 104
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "container page",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "err",
                    children: "This draft is private."
                }, void 0, false, {
                    fileName: "[project]/app/tenders/[id]/page.tsx",
                    lineNumber: 91,
                    columnNumber: 150
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/tenders/[id]/page.tsx",
                lineNumber: 91,
                columnNumber: 117
            }, this)
        ]
    }, void 0, true);
    const { tender, milestones, bids, docs, chain, events, bidSummary, outcome } = data;
    const listedBids = bidPage ? bidRows ?? [] : bids;
    const publication = events.find((e)=>e.event_type === "tender_published" && e.tx_hash === tender.escrow_tx);
    const hasRealReferences = publication?.payload?.placeholder_escrow === false && publication?.payload?.placeholder_contract === false;
    const onMidnight = chain.winner_source === "midnight";
    // Midnight mode with website bidding: vendors seal in the browser, the platform records on Midnight.
    const webMidnight = onMidnight && Boolean(chain.midnight_web_bidding);
    const cutoff = chain.midnight_cutoff_minutes ?? 10;
    // The worker updates the status every few seconds, so go by the deadlines themselves.
    const phase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderPresentation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["phaseOf"])(tender, now);
    const step = STEPS.indexOf(phase === "awarded" ? "execution" : phase);
    const biddingClosed = now >= new Date(tender.bidding_end).getTime();
    const revealClosed = now >= new Date(tender.reveal_end).getTime();
    const canBid = tender.status === "open" && !biddingClosed;
    const canReveal = [
        "open",
        "reveal"
    ].includes(tender.status) && biddingClosed && !revealClosed;
    const awaitingWinner = phase === "waiting";
    // The API also enforces this boundary; never show stored prices during bidding.
    const publicBids = listedBids.map((b)=>({
            ...b,
            revealed_amount: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderPresentation$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["visibleBidAmount"])(b, tender, now)
        }));
    const revealedCount = biddingClosed ? bidSummary.revealed : 0;
    const isVendor = user?.role === "vendor";
    const ownBuyer = user?.role === "buyer" && user.id === tender.creator_id;
    const assignedAuditor = user?.role === "auditor" && tender.assigned_auditor_id === user.id;
    const published = tender.status !== "draft" && !(tender.status === "cancelled" && !tender.escrow_tx && !tender.midnight_contract);
    const hasActions = ownBuyer || isVendor;
    const activeView = view === "tender-actions" && !hasActions || view === "clarifications" && tender.status === "draft" ? "overview" : view;
    const nextAction = tender.status === "cancelled" ? "Review activity" : tender.status === "draft" && ownBuyer ? "Review and publish" : isVendor && canBid ? "Submit a sealed bid" : isVendor && canReveal ? "Reveal your bid" : tender.status === "awarded" && (ownBuyer || assignedAuditor) ? "Review milestones" : "View bids";
    const nextView = tender.status === "cancelled" ? "chain-history" : tender.status === "awarded" && (ownBuyer || assignedAuditor) ? "milestones" : ownBuyer && tender.status === "draft" || isVendor && (canBid || canReveal) ? "tender-actions" : "bid-list";
    const tabs = [
        {
            id: "overview",
            label: "Overview",
            icon: "overview"
        },
        {
            id: "tender-actions",
            label: ownBuyer ? "Manage tender" : "Bid actions",
            icon: "actions"
        },
        {
            id: "bid-list",
            label: `Bids (${bidSummary.indexed})`,
            icon: "lock"
        },
        {
            id: "milestones",
            label: "Milestones",
            icon: "approvals"
        },
        {
            id: "clarifications",
            label: "Clarifications",
            icon: "clarifications"
        },
        {
            id: "documents",
            label: `Documents (${docs.length})`,
            icon: "tenders"
        },
        {
            id: "chain-history",
            label: "Activity",
            icon: "activity"
        }
    ];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$SiteHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/app/tenders/[id]/page.tsx",
                lineNumber: 126,
                columnNumber: 5
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "container page tender-detail",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$PageHeader$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        back: {
                            href: user ? `/dashboard/${user.role}#${user.role === "vendor" ? "participation" : "tenders"}` : "/tenders",
                            label: user ? "Back to workspace" : "Tenders"
                        },
                        eyebrow: tender.category,
                        title: tender.title,
                        intro: `Tender #${tender.id} · ${tender.category}`,
                        actions: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `dash-status status-${phase}`,
                            children: phase === "waiting" ? "Awaiting outcome" : phase === "awarded" ? "Contract in progress" : phase
                        }, void 0, false, {
                            fileName: "[project]/app/tenders/[id]/page.tsx",
                            lineNumber: 133,
                            columnNumber: 18
                        }, void 0)
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 128,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$TenderOutcomePanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        outcome: outcome,
                        status: tender.status,
                        tenderId: tenderId
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 136,
                        columnNumber: 7
                    }, this),
                    phase === "waiting" && !outcome && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "callout info",
                        role: "status",
                        children: "Detailed outcome status is temporarily unavailable. The final decision is not confirmed."
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 137,
                        columnNumber: 37
                    }, this),
                    user && published && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$ParticipationStatus$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        id: tenderId,
                        role: user.role
                    }, `${viewer}:${tenderId}`, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 138,
                        columnNumber: 25
                    }, this),
                    user && (tender.status === "awarded" || tender.status === "completed") && (ownBuyer || assignedAuditor || isVendor || user.role === "admin") && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$ContractAward$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        tenderId: tender.id,
                        role: user.role,
                        userId: user.id
                    }, `${user.id}:${tender.id}`, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 139,
                        columnNumber: 132
                    }, this),
                    tender.integrity_policy && Boolean(tender.qualification_requirements?.trim()) && user && (user.role === "vendor" || user.role === "admin" || user.role === "auditor" && user.id === tender.assigned_auditor_id) && tender.status !== "draft" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$QualificationPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                        tenderId: tenderId,
                        role: user.role,
                        open: tender.status === "open" && now < Date.parse(tender.bidding_end) - (onMidnight ? (chain.midnight_cutoff_minutes ?? 0) * 60000 : 0)
                    }, `${user.id}:${tenderId}`, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 140,
                        columnNumber: 224
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        className: "detail-tabs",
                        "aria-label": "Tender sections",
                        children: tabs.filter((t)=>(t.id !== "tender-actions" || hasActions) && (t.id !== "clarifications" || published)).map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                "aria-current": activeView === t.id ? "page" : undefined,
                                onClick: ()=>selectView(t.id),
                                className: activeView === t.id ? "selected" : "",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        name: t.icon
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 141,
                                        columnNumber: 323
                                    }, this),
                                    t.label
                                ]
                            }, t.id, true, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 141,
                                columnNumber: 165
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 141,
                        columnNumber: 7
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "detail-content",
                        children: [
                            published && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$BookmarkButton$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        id: tenderId
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 143,
                                        columnNumber: 21
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        className: "dash-secondary",
                                        href: `/tenders/${tenderId}/report`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                name: "approvals"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 143,
                                                columnNumber: 122
                                            }, this),
                                            " Procurement trust report ↗"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 143,
                                        columnNumber: 52
                                    }, this)
                                ]
                            }, void 0, true),
                            chain.profile === "test" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "callout info",
                                children: "Simulated test tender. No real escrow or payment transactions."
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 144,
                                columnNumber: 32
                            }, this),
                            activeView === "clarifications" && published && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$Clarifications$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                id: tenderId,
                                open: canBid,
                                ownBuyer: ownBuyer,
                                focusId: focusQuestion
                            }, `${tenderId}:${user?.id}`, false, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 145,
                                columnNumber: 50
                            }, this),
                            user && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$RoleHelp$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                role: user.role,
                                compact: true
                            }, void 0, false, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 146,
                                columnNumber: 14
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                hidden: activeView !== "overview",
                                className: "detail-view",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$PhaseBanner$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        phase: phase,
                                        tender: tender,
                                        now: now,
                                        bidCount: bidSummary.indexed,
                                        revealedCount: revealedCount,
                                        cutoff: cutoff,
                                        online: webMidnight,
                                        action: nextAction,
                                        onAction: ()=>selectView(nextView)
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 148,
                                        columnNumber: 9
                                    }, this),
                                    tender.status === "cancelled" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: "Procurement closed. The planned delivery milestones are not active contract obligations."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 150,
                                        columnNumber: 9
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                                        className: "stepper",
                                        "data-phase": phase,
                                        "aria-label": "Tender progress",
                                        children: STEPS.map((s, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                className: i < step ? "done" : i === step ? "now" : "",
                                                "aria-current": i === step ? "step" : undefined,
                                                children: s === "waiting" ? "Verifying" : s === "execution" ? "Contract execution" : s
                                            }, s, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 154,
                                                columnNumber: 13
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 152,
                                        columnNumber: 9
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "facts detail-facts",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "eyebrow",
                                                        children: "Budget"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 165,
                                                        columnNumber: 14
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: [
                                                            ada(tender.budget_lovelace),
                                                            " ADA"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 165,
                                                        columnNumber: 53
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 165,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "eyebrow",
                                                        children: "Bidding closes"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 166,
                                                        columnNumber: 14
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: when(tender.bidding_end)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 166,
                                                        columnNumber: 61
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 166,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "eyebrow",
                                                        children: "Reveal ends"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 167,
                                                        columnNumber: 14
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: when(tender.reveal_end)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 167,
                                                        columnNumber: 58
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 167,
                                                columnNumber: 9
                                            }, this),
                                            biddingClosed && tender.winning_bid != null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "eyebrow",
                                                        children: "Winning bid"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 168,
                                                        columnNumber: 62
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: [
                                                            ada(tender.winning_bid),
                                                            " ADA"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 168,
                                                        columnNumber: 106
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 168,
                                                columnNumber: 57
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 164,
                                        columnNumber: 7
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "detail-overview-grid",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                                className: "dash-panel",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                        children: "About this tender"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 79
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "tender-description",
                                                        children: tender.description || "No description has been provided."
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 105
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 171,
                                                columnNumber: 47
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                                className: "dash-panel",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                        children: "Supplier qualifications"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 242
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "tender-description",
                                                        children: tender.qualification_requirements || "No additional qualifications have been published."
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 274
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 171,
                                                columnNumber: 210
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                                className: "dash-panel",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                        children: "At a glance"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 442
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "detail-counts",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                        children: bidSummary.indexed
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 171,
                                                                        columnNumber: 498
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: "Indexed bids"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 171,
                                                                        columnNumber: 525
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 171,
                                                                columnNumber: 493
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                        children: milestones.length
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 171,
                                                                        columnNumber: 561
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: "Milestones"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 171,
                                                                        columnNumber: 587
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 171,
                                                                columnNumber: 556
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                        children: docs.length
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 171,
                                                                        columnNumber: 621
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: "Documents"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 171,
                                                                        columnNumber: 641
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 171,
                                                                columnNumber: 616
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 462
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "muted",
                                                        children: tender.assigned_auditor_id != null ? `Independent auditor assigned · account #${tender.assigned_auditor_id}` : "An auditor will be assigned during eligible tender opening."
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 675
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                        className: "dash-link",
                                                        href: "/guide",
                                                        children: [
                                                            "Understand the process ",
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                                name: "arrow",
                                                                size: 16
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 171,
                                                                columnNumber: 933
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 171,
                                                        columnNumber: 868
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 171,
                                                columnNumber: 410
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 171,
                                        columnNumber: 9
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 147,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                hidden: activeView !== "tender-actions",
                                className: "detail-view tender-actions-area",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "detail-section-head",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                children: "What you can do"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 173,
                                                columnNumber: 136
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: "Available actions depend on your account and the tender stage."
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 173,
                                                columnNumber: 160
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 173,
                                        columnNumber: 99
                                    }, this),
                                    !user && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "callout info",
                                        children: [
                                            "Sign in to take part. ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "dash-link",
                                                href: "/login",
                                                children: "Sign in →"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 174,
                                                columnNumber: 67
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 174,
                                        columnNumber: 15
                                    }, this),
                                    user && !ownBuyer && !isVendor && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "callout info",
                                        children: [
                                            "This account cannot publish or submit bids. ",
                                            user.role === "auditor" ? "Use Milestones to review eligible payments." : "Use the workspace to manage your authorized tasks."
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 175,
                                        columnNumber: 36
                                    }, this),
                                    ownBuyer && tender.status !== "draft" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: "Follow procurement progress in Overview, Bids and Milestones."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 176,
                                        columnNumber: 43
                                    }, this),
                                    isVendor && !canBid && !canReveal && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: [
                                            "No bidding or reveal actions are available at this stage. ",
                                            tender.status === "cancelled" ? "This procurement has been closed." : awaitingWinner ? "Wait for the recorded result; no additional reveals can be accepted." : "Review the current deadlines and your participation status."
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 177,
                                        columnNumber: 39
                                    }, this),
                                    ownBuyer && tender.status === "draft" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$DraftEditor$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        tender: tender,
                                        milestones: milestones
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 178,
                                        columnNumber: 49
                                    }, this),
                                    ownBuyer && tender.status === "draft" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$PublishForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        tenderId: tenderId,
                                        creatorId: tender.creator_id,
                                        requireChainIds: !chain.placeholders_allowed,
                                        autoOpen: Boolean(chain.auto_open)
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 180,
                                        columnNumber: 9
                                    }, this),
                                    user?.role === "vendor" && onMidnight && !webMidnight && tender.midnight_contract && (canBid || canReveal) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$MidnightBidPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        contract: tender.midnight_contract,
                                        phase: canBid ? "bidding" : "reveal",
                                        closesAt: canBid ? tender.bidding_end : tender.reveal_end
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 183,
                                        columnNumber: 9
                                    }, this),
                                    ownBuyer && [
                                        "open",
                                        "reveal"
                                    ].includes(tender.status) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$CancelPanel$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        tenderId: tenderId,
                                        status: tender.status,
                                        creatorId: tender.creator_id
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 190,
                                        columnNumber: 9
                                    }, this),
                                    isVendor && (!onMidnight || webMidnight) && canBid && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$BidForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        tenderId: tenderId,
                                        requiresQualification: Boolean(tender.integrity_policy && tender.qualification_requirements?.trim()),
                                        midnight: webMidnight,
                                        simulated: chain.profile === "test",
                                        biddingEnd: tender.bidding_end,
                                        cutoffMinutes: cutoff,
                                        minimumBid: tender.minimum_bid_lovelace ?? 1,
                                        budget: tender.budget_lovelace
                                    }, `${user?.id}:${tenderId}`, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 193,
                                        columnNumber: 9
                                    }, this),
                                    isVendor && (!onMidnight || webMidnight) && canReveal && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$RevealForm$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                        tenderId: tenderId,
                                        revealEnd: tender.reveal_end,
                                        midnight: webMidnight,
                                        cutoffMinutes: cutoff
                                    }, `${user?.id}:${tenderId}`, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 196,
                                        columnNumber: 9
                                    }, this),
                                    (canReveal || awaitingWinner) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "stage-message",
                                        role: "status",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$UiIcon$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                name: "automation",
                                                size: 24
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 199,
                                                columnNumber: 54
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "Reveal progress: ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: revealedCount
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 200,
                                                        columnNumber: 28
                                                    }, this),
                                                    " of ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                        children: bidSummary.indexed
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 200,
                                                        columnNumber: 54
                                                    }, this),
                                                    " sealed bids revealed.",
                                                    awaitingWinner && (revealedCount > 0 ? " The reveal period has ended. Waiting for the recorded award…" : " The local index currently contains no revealed bids. Waiting for final outcome verification.")
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 199,
                                                columnNumber: 91
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 199,
                                        columnNumber: 9
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 173,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                hidden: activeView !== "chain-history",
                                className: "detail-view",
                                children: [
                                    (tender.escrow_tx || tender.midnight_contract) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                        className: "block",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                children: hasRealReferences ? "Recorded testnet references" : "Recorded references (provenance not confirmed here)"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 213,
                                                columnNumber: 11
                                            }, this),
                                            tender.escrow_tx && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    hasRealReferences ? "Cardano escrow:" : "Escrow reference:",
                                                    " ",
                                                    !hasRealReferences ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: short(tender.escrow_tx)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 217,
                                                        columnNumber: 35
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                        className: "dash-link",
                                                        href: `https://preprod.cardanoscan.io/transaction/${tender.escrow_tx}`,
                                                        target: "_blank",
                                                        rel: "noreferrer",
                                                        children: short(tender.escrow_tx)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 217,
                                                        columnNumber: 74
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 215,
                                                columnNumber: 13
                                            }, this),
                                            tender.midnight_contract && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    hasRealReferences ? "Midnight contract:" : "Contract reference:",
                                                    " ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: short(tender.midnight_contract)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 220,
                                                        columnNumber: 106
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 220,
                                                columnNumber: 40
                                            }, this),
                                            tender.winner_payout_key && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                children: [
                                                    "Winner payout key: ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: short(tender.winner_payout_key)
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 221,
                                                        columnNumber: 62
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 221,
                                                columnNumber: 40
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 212,
                                        columnNumber: 9
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                        className: "block",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                children: "Transaction timeline"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 226,
                                                columnNumber: 9
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "muted sm",
                                                children: "Recorded activity is refreshed automatically. Cardano transaction links allow independent testnet verification."
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 227,
                                                columnNumber: 9
                                            }, this),
                                            events.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "muted",
                                                children: "No recorded events yet."
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 228,
                                                columnNumber: 32
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                                                className: "ct-timeline",
                                                children: events.map((event)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                                                        children: [
                                                                            event.event_type.replaceAll("_", " "),
                                                                            typeof event.payload?.reason === "string" && __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"][event.payload.reason] ? ` · ${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tenderOutcome$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reasonLabels"][event.payload.reason]}` : ""
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 229,
                                                                        columnNumber: 16
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                        children: [
                                                                            event.chain,
                                                                            " · ",
                                                                            when(event.observed_at)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 229,
                                                                        columnNumber: 185
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 229,
                                                                columnNumber: 11
                                                            }, this),
                                                            event.tx_hash && /^[0-9a-f]{64}$/i.test(event.tx_hash) && event.chain === "cardano" && hasRealReferences && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                                className: "dash-link",
                                                                href: `https://preprod.cardanoscan.io/transaction/${event.tx_hash}`,
                                                                target: "_blank",
                                                                rel: "noreferrer",
                                                                children: [
                                                                    short(event.tx_hash),
                                                                    " ↗"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 230,
                                                                columnNumber: 120
                                                            }, this)
                                                        ]
                                                    }, event.id, true, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 228,
                                                        columnNumber: 132
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 228,
                                                columnNumber: 83
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 225,
                                        columnNumber: 7
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 210,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                hidden: activeView !== "milestones",
                                className: "detail-view",
                                children: [
                                    "      ",
                                    tender.assigned_auditor_id != null && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted sm",
                                        children: [
                                            "Independent auditor assigned: account #",
                                            tender.assigned_auditor_id
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 234,
                                        columnNumber: 120
                                    }, this),
                                    (ownBuyer || assignedAuditor) && tender.status === "awarded" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "callout info",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                children: "Review the supplier evidence before authorizing payment."
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 235,
                                                columnNumber: 94
                                            }, this),
                                            " ",
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                                className: "dash-secondary",
                                                href: `/contracts/${tender.id}`,
                                                children: "Open contract workspace →"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 235,
                                                columnNumber: 168
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 235,
                                        columnNumber: 64
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "detail-milestones",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$tenders$2f5b$id$5d2f$MilestonesList$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                            tenderId: tenderId,
                                            initialMilestones: milestones,
                                            tenderStatus: tender.status,
                                            budgetLovelace: tender.winning_bid ?? tender.budget_lovelace,
                                            escrowVersion: tender.escrow_version ?? 1,
                                            creatorId: tender.creator_id,
                                            demoMode: chain.placeholders_allowed
                                        }, void 0, false, {
                                            fileName: "[project]/app/tenders/[id]/page.tsx",
                                            lineNumber: 236,
                                            columnNumber: 42
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 236,
                                        columnNumber: 7
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 234,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                hidden: activeView !== "bid-list",
                                className: "block detail-view",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        children: "Bids"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 248,
                                        columnNumber: 9
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted sm",
                                        children: "Prices remain sealed until a valid reveal after bidding closes. The list reflects indexed submissions and may lag the blockchain."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 249,
                                        columnNumber: 9
                                    }, this),
                                    bidError ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        role: "alert",
                                        className: "err",
                                        children: bidError
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 250,
                                        columnNumber: 19
                                    }, this) : bidPage && !bidRows ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        role: "status",
                                        children: "Loading bid records…"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 250,
                                        columnNumber: 84
                                    }, this) : listedBids.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: tender.status === "cancelled" ? "No indexed bid records on this closed tender." : "No indexed bid records on this page yet."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 251,
                                        columnNumber: 11
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                        className: "list",
                                        children: publicBids.map((b)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                className: "bid-record",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "bid-record-key",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                style: {
                                                                    fontSize: "1.1rem"
                                                                },
                                                                children: b.revealed_amount != null ? "🔓" : "🔒"
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 257,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                                        title: b.bidder_key,
                                                                        children: short(b.bidder_key)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 259,
                                                                        columnNumber: 21
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("small", {
                                                                        className: "muted sm",
                                                                        style: {
                                                                            display: "block"
                                                                        },
                                                                        children: [
                                                                            "Commitment: ",
                                                                            short(b.commitment)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                        lineNumber: 260,
                                                                        columnNumber: 21
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 258,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 256,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `pill2 ${b.revealed_amount != null ? "approved" : ""}`,
                                                        children: b.revealed_amount != null ? `ADA ${ada(b.revealed_amount)}` : "SEALED"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 265,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, b.bidder_key, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 255,
                                                columnNumber: 15
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 253,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "market-pagination",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "dash-secondary",
                                                disabled: !bidPage,
                                                onClick: ()=>setBidPage((p)=>p - 1),
                                                children: "Previous"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 272,
                                                columnNumber: 44
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "Page ",
                                                    bidPage + 1,
                                                    " / ",
                                                    Math.max(1, Math.ceil(bidSummary.indexed / 50))
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 272,
                                                columnNumber: 149
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                className: "dash-secondary",
                                                disabled: (bidPage + 1) * 50 >= bidSummary.indexed,
                                                onClick: ()=>setBidPage((p)=>p + 1),
                                                children: "Next"
                                            }, void 0, false, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 272,
                                                columnNumber: 227
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 272,
                                        columnNumber: 9
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 247,
                                columnNumber: 7
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                hidden: activeView !== "documents",
                                className: "block detail-view",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        children: "Documents"
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 276,
                                        columnNumber: 9
                                    }, this),
                                    downloadError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "err",
                                        role: "alert",
                                        children: downloadError
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 276,
                                        columnNumber: 43
                                    }, this),
                                    docs.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "muted",
                                        children: "No documents."
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 278,
                                        columnNumber: 11
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                        className: "list",
                                        children: docs.map((d)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        className: "dash-link",
                                                        onClick: ()=>{
                                                            setDownloadError("");
                                                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["downloadDocument"])(d.id, d.filename).catch((e)=>setDownloadError(e.message));
                                                        },
                                                        children: d.filename
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 283,
                                                        columnNumber: 17
                                                    }, this),
                                                    ownBuyer && tender.status === "draft" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        className: "dash-secondary",
                                                        type: "button",
                                                        onClick: async ()=>{
                                                            if (!window.confirm(`Remove ${d.filename} from this draft?`)) return;
                                                            setDownloadError("");
                                                            try {
                                                                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["request"])(`/documents/${d.id}`, {
                                                                    method: "DELETE"
                                                                });
                                                                window.dispatchEvent(new Event("cleantender:refresh-tender"));
                                                            } catch (e) {
                                                                setDownloadError(e instanceof Error ? e.message : "Unable to remove document");
                                                            }
                                                        },
                                                        children: "Remove draft file"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 284,
                                                        columnNumber: 53
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "muted sm",
                                                        children: [
                                                            kb(d.size_bytes),
                                                            " · SHA-256 ",
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                                children: [
                                                                    d.sha256.slice(0, 12),
                                                                    "…"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                                lineNumber: 285,
                                                                columnNumber: 73
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                                        lineNumber: 285,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, d.id, true, {
                                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                                lineNumber: 282,
                                                columnNumber: 15
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/app/tenders/[id]/page.tsx",
                                        lineNumber: 280,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/tenders/[id]/page.tsx",
                                lineNumber: 275,
                                columnNumber: 7
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/tenders/[id]/page.tsx",
                        lineNumber: 142,
                        columnNumber: 7
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/tenders/[id]/page.tsx",
                lineNumber: 127,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true);
}
}),
];

//# sourceMappingURL=_e298cb7f._.js.map