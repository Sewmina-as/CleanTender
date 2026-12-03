module.exports = [
"[project]/lib/visuals/ledgerScene.ts [app-ssr] (ecmascript, async loader)", ((__turbopack_context__) => {

__turbopack_context__.v((parentImport) => {
    return Promise.all([
  "server/chunks/ssr/node_modules_three_build_three_core_b2c80e70.js",
  "server/chunks/ssr/node_modules_three_build_three_module_ac56307a.js",
  "server/chunks/ssr/lib_visuals_ledgerScene_ts_80802a04._.js"
].map((chunk) => __turbopack_context__.l(chunk))).then(() => {
        return parentImport("[project]/lib/visuals/ledgerScene.ts [app-ssr] (ecmascript)");
    });
});
}),
];