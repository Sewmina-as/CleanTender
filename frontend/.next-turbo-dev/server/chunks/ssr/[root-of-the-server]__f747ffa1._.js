module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/app/components/ExperienceProvider.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ExperienceProvider
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$MotionConfig$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/MotionConfig/index.mjs [app-ssr] (ecmascript)");
'use client';
;
;
function ExperienceProvider({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$MotionConfig$2f$index$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MotionConfig"], {
        reducedMotion: "user",
        transition: {
            duration: .3,
            ease: [
                .22,
                1,
                .36,
                1
            ]
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/app/components/ExperienceProvider.tsx",
        lineNumber: 3,
        columnNumber: 90
    }, this);
}
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/authContext.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
"use client";
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
function AuthProvider({ children }) {
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [token, setToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    // Session data is tab-scoped; private bid receipts remain separately keyed by vendor ID.
    const generation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        for (const key of [
            "cleantender_token",
            "cleantender_user",
            "cleantender_wallet"
        ])localStorage.removeItem(key);
        const savedToken = sessionStorage.getItem("cleantender_token");
        if (!savedToken) {
            sessionStorage.removeItem("cleantender_user");
            sessionStorage.removeItem("cleantender_wallet");
            setIsLoading(false);
            return;
        }
        let active = true;
        const version = generation.current;
        fetch(`${API_URL}/auth/me`, {
            headers: {
                Authorization: `Bearer ${savedToken}`
            },
            cache: "no-store"
        }).then(async (res)=>{
            if (!res.ok) throw new Error("Session unavailable");
            return res.json();
        }).then((u)=>{
            if (active && version === generation.current) {
                setUser(u);
                setToken(savedToken);
                sessionStorage.setItem("cleantender_user", JSON.stringify(u));
            }
        }).catch(()=>{
            if (active && version === generation.current) {
                sessionStorage.removeItem("cleantender_token");
                sessionStorage.removeItem("cleantender_user");
                sessionStorage.removeItem("cleantender_wallet");
            }
        }).finally(()=>{
            if (active && version === generation.current) setIsLoading(false);
        });
        return ()=>{
            active = false;
        };
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const restored = (event)=>{
            if (event.persisted) window.location.reload();
        };
        window.addEventListener("pageshow", restored);
        return ()=>window.removeEventListener("pageshow", restored);
    }, []);
    // Revalidate when returning to a tab and periodically; revoked sessions cannot keep a stale workspace.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!token) return;
        let alive = true;
        let running = false;
        const version = generation.current;
        async function check() {
            if (running || !alive) return;
            running = true;
            try {
                const res = await fetch(`${API_URL}/auth/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    cache: "no-store",
                    signal: AbortSignal.timeout(10000)
                });
                if (!alive || version !== generation.current) return;
                if (res.status === 401 || res.status === 403) {
                    generation.current++;
                    for (const key of [
                        "cleantender_token",
                        "cleantender_user",
                        "cleantender_wallet"
                    ])sessionStorage.removeItem(key);
                    setUser(null);
                    setToken(null);
                    window.location.replace("/login");
                    return;
                }
                if (res.ok) {
                    const next = await res.json();
                    if (alive && version === generation.current) {
                        setUser(next);
                        sessionStorage.setItem("cleantender_user", JSON.stringify(next));
                    }
                }
            } catch  {} finally{
                running = false;
            }
        }
        const timer = setInterval(check, 20000);
        window.addEventListener("focus", check);
        return ()=>{
            alive = false;
            clearInterval(timer);
            window.removeEventListener("focus", check);
        };
    }, [
        token
    ]);
    async function login(email, password, demo = false) {
        const version = ++generation.current;
        const res = await fetch(`${API_URL}/auth/${demo ? "demo-login" : "login"}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(demo ? {
                email
            } : {
                email,
                password
            })
        });
        if (!res.ok) {
            const err = await res.json().catch(()=>({}));
            throw new Error(err?.error?.message ?? "Invalid email or password");
        }
        const data = await res.json();
        if (version !== generation.current) throw new Error("Session changed. Please try again.");
        setIsLoading(false);
        sessionStorage.removeItem("cleantender_wallet");
        setToken(data.access_token);
        setUser(data.user);
        sessionStorage.setItem("cleantender_token", data.access_token);
        sessionStorage.setItem("cleantender_user", JSON.stringify(data.user));
        return data.user;
    }
    async function register(regData) {
        const version = ++generation.current;
        const res = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: regData.email,
                password: regData.password,
                full_name: regData.full_name,
                role: regData.role,
                organization: regData.organization,
                wallet_address: regData.wallet_address
            })
        });
        if (!res.ok) {
            const err = await res.json().catch(()=>({}));
            throw new Error(err?.error?.message ?? "Registration failed");
        }
        const data = await res.json();
        if (version !== generation.current) throw new Error("Session changed. Please try again.");
        setIsLoading(false);
        sessionStorage.removeItem("cleantender_wallet");
        setToken(data.access_token);
        setUser(data.user);
        sessionStorage.setItem("cleantender_token", data.access_token);
        sessionStorage.setItem("cleantender_user", JSON.stringify(data.user));
        return data.user;
    }
    function logout() {
        const oldToken = sessionStorage.getItem("cleantender_token");
        generation.current++;
        sessionStorage.removeItem("cleantender_wallet");
        setToken(null);
        setUser(null);
        sessionStorage.removeItem("cleantender_token");
        sessionStorage.removeItem("cleantender_user");
        // Discard the Next.js client cache and any in-flight private UI state.
        if (oldToken) void fetch(`${API_URL}/auth/logout-all`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${oldToken}`
            },
            signal: AbortSignal.timeout(4000)
        }).catch(()=>undefined).finally(()=>window.location.replace("/login"));
        else window.location.replace("/login");
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            token,
            isLoading,
            login,
            register,
            logout
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].Fragment, {
            children: children
        }, `${user?.id ?? "guest"}:${user?.role ?? "guest"}`, false, {
            fileName: "[project]/lib/authContext.tsx",
            lineNumber: 137,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/lib/authContext.tsx",
        lineNumber: 136,
        columnNumber: 5
    }, this);
}
function useAuth() {
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
    return ctx;
}
}),
"[project]/lib/bech32.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Zero-dependency Bech32 encoder for Cardano addresses (CIP-19).
 * Converts raw hex from CIP-30 wallet getChangeAddress() to addr_test1... / addr1...
 */ __turbopack_context__.s([
    "encodeBech32",
    ()=>encodeBech32,
    "formatCardanoAddress",
    ()=>formatCardanoAddress,
    "hexToBytes",
    ()=>hexToBytes
]);
const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
function polymod(values) {
    let chk = 1;
    for (const value of values){
        const top = chk >> 25;
        chk = (chk & 0x1ffffff) << 5 ^ value;
        if (top & 1) chk ^= 0x3b6a57b2;
        if (top & 2) chk ^= 0x26508e6d;
        if (top & 4) chk ^= 0x1ea119fa;
        if (top & 8) chk ^= 0x3d4233dd;
        if (top & 16) chk ^= 0x2a1462b3;
    }
    return chk;
}
function hrpExpand(hrp) {
    const ret = [];
    for(let i = 0; i < hrp.length; i++){
        ret.push(hrp.charCodeAt(i) >> 5);
    }
    ret.push(0);
    for(let i = 0; i < hrp.length; i++){
        ret.push(hrp.charCodeAt(i) & 31);
    }
    return ret;
}
function convertBits(data, fromBits, toBits, pad) {
    let acc = 0;
    let bits = 0;
    const ret = [];
    const maxv = (1 << toBits) - 1;
    for(let p = 0; p < data.length; ++p){
        const value = data[p];
        if (value < 0 || value >> fromBits !== 0) return null;
        acc = acc << fromBits | value;
        bits += fromBits;
        while(bits >= toBits){
            bits -= toBits;
            ret.push(acc >> bits & maxv);
        }
    }
    if (pad) {
        if (bits > 0) {
            ret.push(acc << toBits - bits & maxv);
        }
    } else if (bits >= fromBits || acc << fromBits - bits & maxv) {
        return null;
    }
    return ret;
}
function encodeBech32(hrp, data) {
    const words = convertBits(data, 8, 5, true);
    if (!words) throw new Error("Could not convert bits to 5-bit words");
    const mod = polymod(hrpExpand(hrp).concat(words).concat([
        0,
        0,
        0,
        0,
        0,
        0
    ])) ^ 1;
    const checksum = [];
    for(let p = 0; p < 6; ++p){
        checksum.push(mod >> 5 * (5 - p) & 31);
    }
    let combined = hrp + "1";
    for (const b of words.concat(checksum)){
        combined += CHARSET.charAt(b);
    }
    return combined;
}
function hexToBytes(hex) {
    const clean = hex.replace(/^0x/, "").trim();
    const bytes = new Uint8Array(clean.length / 2);
    for(let i = 0; i < clean.length; i += 2){
        bytes[i / 2] = parseInt(clean.substring(i, i + 2), 16);
    }
    return bytes;
}
function formatCardanoAddress(hexAddr) {
    if (!hexAddr || hexAddr.startsWith("addr")) return hexAddr;
    try {
        const bytes = hexToBytes(hexAddr);
        if (bytes.length === 0) return hexAddr;
        const header = bytes[0];
        const isTestnet = (header & 0x0f) === 0x00;
        const hrp = isTestnet ? "addr_test" : "addr";
        return encodeBech32(hrp, bytes);
    } catch  {
        return `${hexAddr.slice(0, 10)}…${hexAddr.slice(-6)}`;
    }
}
}),
"[project]/lib/walletContext.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "WalletProvider",
    ()=>WalletProvider,
    "useWallet",
    ()=>useWallet
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$bech32$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/bech32.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
const DEMO_WALLET = {
    key: "demo",
    name: "Display-only demo",
    address: null,
    network: "Display only",
    balanceAda: "Demo only"
};
const KNOWN_WALLETS = [
    {
        key: "lace",
        name: "Lace Wallet",
        storeUrl: "https://www.lace.io/"
    },
    {
        key: "eternl",
        name: "Eternl",
        storeUrl: "https://eternl.io/"
    },
    {
        key: "nami",
        name: "Nami",
        storeUrl: "https://namiwallet.io/"
    }
];
const WalletContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
/** CIP-30 getBalance() returns CBOR: either a plain coin amount or [coin, assets]. Returns lovelace. */ function lovelaceFromCbor(hex) {
    const b = (hex.match(/../g) ?? []).map((h)=>parseInt(h, 16));
    let i = 0;
    if (b[0] >> 5 === 4) i = 1; // array: the coin is its first item
    const major = b[i] >> 5;
    const info = b[i] & 0x1f;
    if (major !== 0) return null;
    if (info < 24) return BigInt(info);
    const len = {
        24: 1,
        25: 2,
        26: 4,
        27: 8
    }[info];
    if (!len) return null;
    let v = BigInt(0);
    for(let k = 1; k <= len; k++)v = v << BigInt(8) | BigInt(b[i + k] ?? 0);
    return v;
}
function formatAda(lovelace) {
    if (lovelace === null) return "—";
    return (Number(lovelace) / 1_000_000).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}
function WalletProvider({ children }) {
    const [isConnected, setIsConnected] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [walletKey, setWalletKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [walletName, setWalletName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [address, setAddress] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [network, setNetwork] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("Cardano Preprod");
    const [balanceAda, setBalanceAda] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("0");
    const [isConnecting, setIsConnecting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isModalOpen, setIsModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [availableWallets, setAvailableWallets] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const attempt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>()=>{
            attempt.current++;
        }, []);
    // Scan window.cardano for CIP-30 injected wallets
    function scanWallets() {
        const cardano = window.cardano ?? {};
        const detected = Object.entries(cardano).filter(([, w])=>w && typeof w.enable === "function").map(([key, w])=>({
                key,
                name: typeof w.name === "string" ? w.name : key,
                isInstalled: true,
                storeUrl: KNOWN_WALLETS.find((k)=>k.key === key)?.storeUrl
            }));
        return [
            ...detected,
            ...KNOWN_WALLETS.filter((w)=>!detected.some((d)=>d.key === w.key)).map((w)=>({
                    ...w,
                    isInstalled: false
                }))
        ];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setAvailableWallets(scanWallets());
        const saved = sessionStorage.getItem("cleantender_wallet");
        // No automatic wallet permission prompt on page load. Reconnect explicitly.
        if (saved) sessionStorage.removeItem("cleantender_wallet");
    }, []);
    async function connect(key) {
        const version = ++attempt.current;
        const owner = sessionStorage.getItem("cleantender_token");
        const current = ()=>version === attempt.current && owner === sessionStorage.getItem("cleantender_token");
        setIsConnecting(true);
        setError(null);
        if (key === "demo") {
            if (process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGINS !== "true") {
                setIsConnecting(false);
                sessionStorage.removeItem("cleantender_wallet");
                return;
            }
            setIsConnected(true);
            setWalletKey("demo");
            setWalletName(DEMO_WALLET.name);
            setAddress(DEMO_WALLET.address);
            setNetwork(DEMO_WALLET.network);
            setBalanceAda(DEMO_WALLET.balanceAda);
            setIsConnecting(false);
            setIsModalOpen(false);
            sessionStorage.setItem("cleantender_wallet", "demo");
            return;
        }
        try {
            const cardano = window.cardano;
            const walletObj = cardano?.[key];
            if (!walletObj) {
                throw new Error(`${key.toUpperCase()} extension is not installed. Please install a supported Cardano wallet.`);
            }
            const api = await walletObj.enable();
            let rawAddress = "";
            if (api.getChangeAddress) {
                rawAddress = await api.getChangeAddress();
            } else if (api.getUsedAddresses) {
                const addrs = await api.getUsedAddresses();
                rawAddress = addrs[0] ?? "";
            }
            const formatted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$bech32$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCardanoAddress"])(rawAddress);
            if (!formatted?.startsWith("addr_test1")) throw new Error("Use a Cardano Preprod payout address.");
            let net = "Cardano testnet (network not verified)";
            if (api.getNetworkId) {
                const netId = await api.getNetworkId();
                if (netId !== 0) throw new Error("Switch your wallet to Cardano testnet. Mainnet is not supported.");
                net = "Cardano testnet (select Preprod in wallet)";
            }
            if (!current()) return;
            setIsConnected(true);
            setWalletKey(key);
            const wInfo = scanWallets().find((w)=>w.key === key);
            setWalletName(wInfo ? wInfo.name : key);
            setAddress(formatted);
            setNetwork(net);
            let balance = null;
            try {
                if (api.getBalance) balance = lovelaceFromCbor(await api.getBalance());
            } catch  {
                balance = null;
            }
            if (!current()) return;
            setBalanceAda(formatAda(balance));
            setIsModalOpen(false);
            sessionStorage.setItem("cleantender_wallet", key);
        } catch (err) {
            if (current()) setError(err instanceof Error ? err.message : typeof err === "object" && err && "info" in err ? String(err.info) : "Failed to connect wallet.");
            throw err;
        } finally{
            if (current()) setIsConnecting(false);
        }
    }
    function disconnect() {
        attempt.current++;
        setIsConnecting(false);
        setError(null);
        setIsModalOpen(false);
        setIsConnected(false);
        setWalletKey(null);
        setWalletName(null);
        setAddress(null);
        setBalanceAda("0");
        sessionStorage.removeItem("cleantender_wallet");
    }
    const shortAddress = address ? `${address.slice(0, 10)}…${address.slice(-6)}` : "";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(WalletContext.Provider, {
        value: {
            isConnected,
            walletKey,
            walletName,
            address,
            shortAddress,
            network,
            balanceAda,
            isConnecting,
            error,
            isModalOpen,
            availableWallets,
            openModal: ()=>{
                setAvailableWallets(scanWallets());
                setError(null);
                setIsModalOpen(true);
            },
            closeModal: ()=>setIsModalOpen(false),
            connect,
            disconnect
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/lib/walletContext.tsx",
        lineNumber: 186,
        columnNumber: 5
    }, this);
}
function useWallet() {
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(WalletContext);
    if (!ctx) throw new Error("useWallet must be used within a WalletProvider");
    return ctx;
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__f747ffa1._.js.map