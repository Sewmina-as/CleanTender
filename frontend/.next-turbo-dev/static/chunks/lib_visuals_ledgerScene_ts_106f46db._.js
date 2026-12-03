(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/lib/visuals/ledgerScene.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createLedgerScene",
    ()=>createLedgerScene
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.core.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/three/build/three.module.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/content/ledgerScene.ts [app-client] (ecmascript)");
;
;
function roundedRect(w, h, r) {
    const s = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Shape"]();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
}
function createLedgerScene(host, onFirstFrame, onFailure) {
    const scene = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Scene"]();
    const camera = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PerspectiveCamera"](40, 1, .1, 100);
    const renderer = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$module$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["WebGLRenderer"]({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
    });
    const geometries = new Set();
    const materials = new Set();
    const disposers = [];
    let disposed = false, paused = false, visible = false, ready = false, frame = 0;
    let elapsed = 0, previous = 0, targetX = 0, targetY = 0, scroll = 0;
    const geom = (g)=>{
        geometries.add(g);
        return g;
    };
    const mat = (m)=>{
        materials.add(m);
        return m;
    };
    function dispose() {
        if (disposed) return;
        disposed = true;
        cancelAnimationFrame(frame);
        frame = 0;
        for (const stop of disposers.reverse())stop();
        for (const g of geometries)g.dispose();
        for (const m of materials)m.dispose();
        scene.clear();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
    }
    function fail() {
        dispose();
        onFailure();
    }
    try {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].maxPixelRatio));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SRGBColorSpace"];
        renderer.toneMapping = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ACESFilmicToneMapping"];
        renderer.toneMappingExposure = 1.2;
        renderer.domElement.setAttribute('aria-hidden', 'true');
        host.appendChild(renderer.domElement);
        scene.add(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AmbientLight"](0xb9c6ff, 1.7));
        const key = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DirectionalLight"](0xe0ddff, 3.2);
        key.position.set(-3, 5, 6);
        scene.add(key);
        const rim = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DirectionalLight"](__TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.cyan, 2.8);
        rim.position.set(5, -2, -3);
        scene.add(rim);
        const fill = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DirectionalLight"](0x9f7cff, 1.6);
        fill.position.set(3, 2, 4);
        scene.add(fill);
        const ledger = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        scene.add(ledger);
        const plate = geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ExtrudeGeometry"](roundedRect(3.35, 4.12, .30), {
            depth: .14,
            bevelEnabled: true,
            bevelSize: .075,
            bevelThickness: .065,
            bevelSegments: 3,
            curveSegments: 12,
            steps: 1
        }));
        const border = geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["EdgesGeometry"](plate, 25));
        const borderMat = mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LineBasicMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.lavender,
            transparent: true,
            opacity: .48
        }));
        for (const [i, p] of __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].plates.entries()){
            const layer = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
            layer.position.set(p.x, p.y, p.z);
            ledger.add(layer);
            const material = mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshPhysicalMaterial"]({
                color: p.color,
                roughness: .27,
                metalness: .46,
                clearcoat: 1,
                clearcoatRoughness: .18,
                transparent: true,
                opacity: i === 2 ? .96 : .72,
                depthWrite: i === 2
            }));
            const mesh = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](plate, material);
            mesh.renderOrder = i;
            layer.add(mesh);
            const outline = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LineSegments"](border, borderMat);
            outline.renderOrder = i + 3;
            layer.add(outline);
        }
        // Front-face inset and decorative lines. No text, prices or user records.
        const face = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        face.position.z = .17;
        ledger.add(face);
        const panel = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ShapeGeometry"](roundedRect(2.97, 3.75, .23), 16)), mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.ink
        })));
        face.add(panel);
        const lineMat = mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.lavender,
            transparent: true,
            opacity: .75
        }));
        const accentMat = mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.cyan
        }));
        function bar(w, h, x, y, material) {
            const item = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ShapeGeometry"](roundedRect(w, h, Math.min(h / 2, .06)), 6)), material);
            item.position.set(x, y, .025);
            face.add(item);
        }
        bar(.90, .08, -.84, 1.48, lineMat);
        bar(.24, .08, 1.09, 1.48, accentMat);
        bar(1.94, .08, -.20, -1.10, lineMat);
        bar(1.32, .08, -.51, -1.37, lineMat);
        bar(.64, .12, .86, -1.39, accentMat);
        const shield = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Shape"]();
        shield.moveTo(0, .94);
        shield.lineTo(.83, .60);
        shield.lineTo(.77, -.03);
        shield.quadraticCurveTo(.63, -.57, 0, -.84);
        shield.quadraticCurveTo(-.63, -.57, -.77, -.03);
        shield.lineTo(-.83, .60);
        shield.closePath();
        const shieldMesh = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ExtrudeGeometry"](shield, {
            depth: .11,
            bevelEnabled: true,
            bevelThickness: .035,
            bevelSize: .035,
            bevelSegments: 3,
            steps: 1
        })), mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshPhysicalMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.violet,
            metalness: .35,
            roughness: .26,
            clearcoat: 1,
            emissive: 0x342475,
            emissiveIntensity: .35
        })));
        shieldMesh.position.set(0, .28, .08);
        face.add(shieldMesh);
        const checkPoints = [
            new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](-.34, .29, .24),
            new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](-.08, .02, .24),
            new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Vector3"](.41, .55, .24)
        ];
        const check = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TubeGeometry"](new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CatmullRomCurve3"](checkPoints, false, 'centripetal'), 24, .065, 8, false)), accentMat);
        face.add(check);
        const orbit = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Group"]();
        orbit.position.z = -1.7;
        scene.add(orbit);
        const ringMat = mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshBasicMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.lavender,
            transparent: true,
            opacity: .24,
            depthWrite: false
        }));
        for (const [i, radius] of [
            2.72,
            3.05,
            3.39
        ].entries()){
            const ring = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["TorusGeometry"](radius, .011, 6, 96)), ringMat);
            ring.rotation.set(.24 + i * .12, -.28 + i * .15, i * .5);
            orbit.add(ring);
        }
        const satelliteGeom = geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["IcosahedronGeometry"](.14, 1));
        const satelliteMat = mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MeshStandardMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.cyan,
            emissive: 0x2ea591,
            emissiveIntensity: .7,
            roughness: .34,
            metalness: .25
        }));
        const satellites = [
            0,
            1,
            2
        ].map(()=>{
            const m = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Mesh"](satelliteGeom, satelliteMat);
            orbit.add(m);
            return m;
        });
        const positions = [];
        for(let i = 0; i < __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].particleCount; i++){
            const a = i * 2.39996323, r = 2.7 + i % 9 * .17;
            positions.push(Math.cos(a) * r, Math.sin(a) * r, -2.0 - i % 7 * .13);
        }
        const starsGeo = geom(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["BufferGeometry"]());
        starsGeo.setAttribute('position', new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Float32BufferAttribute"](positions, 3));
        const stars = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Points"](starsGeo, mat(new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PointsMaterial"]({
            color: __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerScene"].colors.white,
            size: .038,
            transparent: true,
            opacity: .55,
            depthWrite: false
        })));
        scene.add(stars);
        var _host_closest;
        const surface = (_host_closest = host.closest('.ed-hero')) !== null && _host_closest !== void 0 ? _host_closest : host;
        function pointer(e) {
            const p = e;
            if (p.pointerType !== 'mouse') return;
            const r = host.getBoundingClientRect();
            targetX = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].clamp((p.clientX - r.left) / Math.max(1, r.width) - .5, -.5, .5);
            targetY = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].clamp((p.clientY - r.top) / Math.max(1, r.height) - .5, -.5, .5);
        }
        function reset() {
            targetX = 0;
            targetY = 0;
        }
        function updateScroll() {
            scroll = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].clamp(-surface.getBoundingClientRect().top / Math.max(1, surface.getBoundingClientRect().height), 0, 1);
        }
        function draw(time, advance) {
            if (advance && previous) elapsed += Math.min((time - previous) / 1000, .05);
            previous = advance ? time : 0;
            ledger.rotation.x = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].lerp(ledger.rotation.x, -.13 + targetY * .16, .065);
            ledger.rotation.y = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$build$2f$three$2e$core$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MathUtils"].lerp(ledger.rotation.y, -.39 + targetX * .28, .065);
            ledger.rotation.z = -.15 + Math.sin(elapsed * .45) * .055;
            ledger.position.y = Math.sin(elapsed * .85) * .16 + scroll * .35;
            orbit.rotation.z = elapsed * .045;
            satellites.forEach((m, i)=>{
                const a = elapsed * (.20 + i * .025) + i * 2.09;
                const r = 2.8 + i * .25;
                m.position.set(Math.cos(a) * r, Math.sin(a) * r, .15);
                m.rotation.set(a, a * .5, 0);
            });
            renderer.render(scene, camera);
            if (!ready) {
                ready = true;
                onFirstFrame();
            }
        }
        ledger.rotation.set(-.13, -.39, -.15);
        function tick(time) {
            frame = 0;
            if (disposed || paused || !visible || document.hidden) return;
            try {
                draw(time, true);
                frame = requestAnimationFrame(tick);
            } catch (e) {
                fail();
            }
        }
        function sync() {
            if (disposed) return;
            if (paused || !visible || document.hidden) {
                cancelAnimationFrame(frame);
                frame = 0;
                previous = 0;
            } else if (!frame) frame = requestAnimationFrame(tick);
        }
        function resize() {
            if (disposed) return;
            try {
                const w = host.clientWidth, h = host.clientHeight;
                if (!w || !h) return;
                camera.aspect = w / h;
                camera.position.z = (0, __TURBOPACK__imported__module__$5b$project$5d2f$content$2f$ledgerScene$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ledgerCameraDistance"])(camera.aspect);
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
                draw(performance.now(), false);
            } catch (e) {
                fail();
            }
        }
        const observer = new IntersectionObserver((entries)=>{
            visible = entries.some((e)=>e.isIntersecting);
            sync();
        }, {
            threshold: .01
        });
        observer.observe(host);
        disposers.push(()=>observer.disconnect());
        const size = new ResizeObserver(resize);
        size.observe(host);
        disposers.push(()=>size.disconnect());
        const lost = (e)=>{
            e.preventDefault();
            fail();
        };
        renderer.domElement.addEventListener('webglcontextlost', lost);
        disposers.push(()=>renderer.domElement.removeEventListener('webglcontextlost', lost));
        surface.addEventListener('pointermove', pointer, {
            passive: true
        });
        surface.addEventListener('pointerleave', reset);
        disposers.push(()=>{
            surface.removeEventListener('pointermove', pointer);
            surface.removeEventListener('pointerleave', reset);
        });
        window.addEventListener('scroll', updateScroll, {
            passive: true
        });
        disposers.push(()=>window.removeEventListener('scroll', updateScroll));
        document.addEventListener('visibilitychange', sync);
        disposers.push(()=>document.removeEventListener('visibilitychange', sync));
        updateScroll();
        resize();
        return {
            setPaused (value) {
                paused = value;
                sync();
            },
            dispose
        };
    } catch (err) {
        dispose();
        throw err;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=lib_visuals_ledgerScene_ts_106f46db._.js.map