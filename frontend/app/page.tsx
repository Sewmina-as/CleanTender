"use client";
import { useState, useRef, useEffect } from "react";

/* ─── Static data ─────────────────────────────────────────────────────────── */

const NAV = [
  { label: "Home",         href: "#hero" },
  { label: "The Problem",  href: "#problem" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Features",     href: "#features" },
];

const STEPS = [
  {
    num: "01",
    chain: "Midnight",
    title: "Vendors seal their bids",
    desc: "Each bid is cryptographically sealed using zero-knowledge proofs. No one — not the buyer, not the platform — can see any price before the deadline.",
    rows: [
      { label: "Vendor A",  value: "▮▮▮▮▮▮  sealed",  bar: null },
      { label: "Vendor B",  value: "▮▮▮▮▮▮  sealed",  bar: null },
      { label: "Vendor C",  value: "▮▮▮▮▮▮  sealed",  bar: null },
    ],
  },
  {
    num: "02",
    chain: "Midnight",
    title: "Deadline passes — proofs validate",
    desc: "All bids open simultaneously. Zero-knowledge proofs confirm compliance without exposing any private company data.",
    rows: [
      { label: "Registered business",    value: "✓ Proof valid", bar: null },
      { label: "Tax clearance",          value: "✓ Proof valid", bar: null },
      { label: "No conflict of interest",value: "✓ Proof valid", bar: null },
    ],
  },
  {
    num: "03",
    chain: "Cardano",
    title: "Winner funded in escrow",
    desc: "The winning award is recorded on-chain and the full contract value is immediately locked in a Cardano smart contract.",
    rows: [
      { label: "Contract value", value: "LKR 82,000,000",        bar: null },
      { label: "Status",         value: "Locked in escrow",       bar: null },
      { label: "Release rule",   value: "Per verified milestone", bar: null },
    ],
  },
  {
    num: "04",
    chain: "Cardano",
    title: "Funds release by milestone",
    desc: "Each verified milestone unlocks its payment slice. Every transaction is permanently recorded on a public audit trail.",
    rows: [
      { label: "Mobilisation", value: "25% released", bar: 1   },
      { label: "Construction", value: "50% released", bar: 1   },
      { label: "Handover",     value: "25% pending",  bar: 0   },
    ],
  },
];

const FEATURES = [
  { icon: "🔒", title: "Sealed-Bid Submission",   desc: "Bids are cryptographically sealed at submission and stay unreadable until the deadline passes." },
  { icon: "✅", title: "Compliance Verification", desc: "ZK proofs confirm a vendor meets requirements without exposing any private company data." },
  { icon: "🏦", title: "Milestone Escrow",         desc: "Funds are locked on Cardano and released step by step as milestones are independently verified." },
  { icon: "📋", title: "Public Audit Trail",       desc: "Every award and payment is recorded on an immutable ledger that auditors and the public can inspect." },
];

const STATS = [
  { num: "10–20%", label: "Budget lost to tender manipulation" },
  { num: "0",      label: "Bids visible before the deadline"   },
  { num: "2",      label: "Chains working together"            },
];

const TECH = ["Midnight", "Cardano", "Zero-knowledge proofs", "Smart-contract escrow", "Milestone payments", "Public audit trail"];

/* ─── Smooth scroll helper ────────────────────────────────────────────────── */
function scrollTo(id: string) {
  document.querySelector(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ─── Demo Modal ──────────────────────────────────────────────────────────── */
function DemoModal({ onClose }: { onClose: () => void }) {
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ name: "", org: "", email: "", role: "" });

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [onClose]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setDone(true);
  }

  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-modal="true">
      <div className="modal">
        <button className="modal-x" onClick={onClose} aria-label="Close">✕</button>

        {done ? (
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div className="success-ring">✓</div>
            <h2 style={{ marginTop: 16 }}>You&apos;re on the list!</h2>
            <p className="muted" style={{ marginTop: 8 }}>We&apos;ll be in touch within one business day.</p>
            <button className="btn" style={{ marginTop: 24 }} onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <span className="pill" style={{ marginBottom: 12 }}>#Request a Demo</span>
            <h2>See CleanTender in action</h2>
            <p className="muted" style={{ marginTop: 8, marginBottom: 24, fontSize: ".88rem" }}>
              We&apos;ll walk you through a live tender — sealed bid to milestone release.
            </p>
            <form className="mform" onSubmit={submit}>
              <label>Full name<input required placeholder="Priya Jayasuriya" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></label>
              <label>Organisation<input required placeholder="Ministry of Finance" value={form.org} onChange={e => setForm(f => ({ ...f, org: e.target.value }))} /></label>
              <label>Work email<input required type="email" placeholder="priya@gov.lk" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></label>
              <label>
                Your role
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="">Select…</option>
                  <option>Procurement officer</option>
                  <option>NGO / Grant manager</option>
                  <option>Vendor / Contractor</option>
                  <option>Auditor</option>
                  <option>Researcher / Press</option>
                </select>
              </label>
              <button type="submit" className="btn" style={{ marginTop: 8 }}>Book my demo →</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Main page ───────────────────────────────────────────────────────────── */
export default function Home() {
  const [scrolled, setScrolled]   = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [demoOpen, setDemoOpen]   = useState(false);
  const [hoverFeature, setHoverFeature] = useState(0);
  const [envelopeDenied, setEnvelopeDenied] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  function openDemo() {
    setDemoOpen(true);
    document.body.style.overflow = "hidden";
  }
  function closeDemo() {
    setDemoOpen(false);
    document.body.style.overflow = "";
  }

  function tapEnvelope() {
    setEnvelopeDenied(true);
    setTimeout(() => setEnvelopeDenied(false), 2000);
  }

  const step = STEPS[activeStep];

  return (
    <>
      {/* ── Nav ──────────────────────────────────────────────────── */}
      <div id="hero" />
      <header className={`navbar ${scrolled ? "navbar-stuck" : ""}`}>
        <nav className="container nav-inner">
          <a className="logo" href="#hero" onClick={e => { e.preventDefault(); scrollTo("#hero"); }}>
            <span className="logo-mark" />CleanTender
          </a>
          <ul className="nav-links">
            {NAV.map(n => (
              <li key={n.label}>
                <a href={n.href} onClick={e => { e.preventDefault(); scrollTo(n.href); }}>{n.label}</a>
              </li>
            ))}
          </ul>
          <button className="btn btn-sm" onClick={openDemo}>Request a Demo</button>
        </nav>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="hero-wrap">
        <div className="container hero-grid">
          {/* Left copy */}
          <div className="hero-copy">
            <span className="pill">#Corruption-free procurement</span>
            <h1>Fair tenders.<br />Sealed until<br />the deadline.</h1>
            <p className="muted">
              Vendors submit mathematically sealed bids. The winner&apos;s funds lock
              in escrow. No price leaks — no money moves before a milestone is met.
            </p>
            <div className="hero-actions">
              <button className="btn" onClick={() => scrollTo("#how-it-works")}>See how it works</button>
              <a className="text-link" href="#problem" onClick={e => { e.preventDefault(); scrollTo("#problem"); }}>Why tenders leak →</a>
            </div>
          </div>

          {/* Right — envelope card */}
          <div className="hero-stage">
            <div className="sun-orb" />

            {/* Envelope */}
            <button className="envelope" onClick={tapEnvelope} aria-label="Try to open sealed tender">
              <div className="env-flap" />
              <div className="env-wax">🔒</div>
              <div className="env-body">
                <small>Tender CT-0417</small>
                <strong>{envelopeDenied ? "Sealed until deadline" : "LKR ▮▮▮▮▮▮▮"}</strong>
              </div>
            </button>

            {/* Floating chips */}
            <div className="chip chip-top">
              <strong>LKR 82M</strong>
              <small>Locked in escrow</small>
            </div>
            <div className="chip chip-bot">
              <small>Milestones verified</small>
              <div className="minibars">
                {[30,45,80,55,90].map((h, i) => (
                  <span key={i} style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech stack strip ─────────────────────────────────────── */}
      <div className="container">
        <div className="tech-strip">
          <p>Privacy from Midnight · Public assurance from Cardano</p>
          <div className="tech-pills">
            {TECH.map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
      </div>

      {/* ── The Problem ──────────────────────────────────────────── */}
      <section id="problem" className="container section-grid">
        {/* Left art */}
        <div className="problem-art">
          <div className="blob-bg">
            {["Vendor A","Vendor B","Vendor C"].map(v => (
              <div key={v} className="vendor-row">
                <span>{v}</span><b>🔒 ▮▮▮▮▮▮</b>
              </div>
            ))}
          </div>
          <div className="sealed-badge">
            <strong>100%</strong>
            <span>Sealed until deadline</span>
          </div>
          <div className="loss-badge">
            <strong>10–20%</strong>
            <small>of budget lost to leakage</small>
          </div>
        </div>

        {/* Right copy */}
        <div className="section-copy">
          <span className="eyebrow">The Problem</span>
          <h2>Tender leaks quietly cost 10–20% of your budget.</h2>
          <p className="muted">
            Envelopes, emails and central databases all depend on someone not peeking.
            In Sri Lanka and other emerging markets, insider bid leakage and opaque
            milestone tracking lead to rigged awards, delayed projects and funds that
            can&apos;t be recovered. CleanTender removes trust from the process entirely.
          </p>
          <div className="problem-tags">
            {[
              { icon: "👁", text: "Bid prices leaked before deadline" },
              { icon: "📧", text: "Shared via email & USB drives" },
              { icon: "🏗", text: "Projects abandoned mid-milestone" },
            ].map(({ icon, text }) => (
              <div key={text} className="prob-tag">
                <span>{icon}</span><small>{text}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────── */}
      <section id="how-it-works" className="hiw-wrap">
        <div className="container">
          <span className="eyebrow" style={{ display: "block", marginBottom: 8 }}>How It Works</span>
          <h2>How a tender runs on CleanTender</h2>

          <div className="hiw-grid">
            {/* Left — step list */}
            <ol className="step-list">
              {STEPS.map((s, i) => (
                <li key={s.num}
                  className={`step-item ${activeStep === i ? "step-active" : ""}`}
                  onClick={() => setActiveStep(i)}>
                  <div className="step-meta">
                    <span className="step-num">{s.num}</span>
                    <span className="chain-tag">{s.chain}</span>
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </li>
              ))}
            </ol>

            {/* Right — preview card */}
            <div className="preview-card">
              <div className="rail" style={{ transform: `scaleY(${(activeStep + 1) / 4})` }} />

              <div className="preview-header">
                <span className="chain-tag">{step.chain}</span>
                <span className="step-num-sm">Step {step.num}</span>
              </div>
              <h3 className="preview-title">{step.title}</h3>

              {step.rows.map((row) => (
                <div key={row.label} className="preview-row">
                  <span>{row.label}</span>
                  <b className={row.value.startsWith("✓") ? "ok" : ""}>{row.value}</b>
                  {row.bar !== null && (
                    <div className="bar-track">
                      <div className="bar-fill" style={{ transform: `scaleX(${row.bar})` }} />
                    </div>
                  )}
                </div>
              ))}

              <div className="zk-pill">
                <span className="zk-dot" />
                <small>{step.chain === "Midnight" ? "ZK proof verified on Midnight" : "Smart contract active on Cardano"}</small>
              </div>

              {/* Dot nav */}
              <div className="dot-nav">
                {STEPS.map((_, i) => (
                  <button key={i} className={`dot ${activeStep === i ? "dot-on" : ""}`}
                    onClick={() => setActiveStep(i)} aria-label={`Step ${i + 1}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section id="features" className="container features-wrap">
        <span className="eyebrow">Platform Features</span>
        <h2>One tender, four layers of protection</h2>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div key={f.title}
              className={`feature-card ${hoverFeature === i ? "feature-on" : ""}`}
              onMouseEnter={() => setHoverFeature(i)}
              onFocus={() => setHoverFeature(i)}
              tabIndex={0}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Stats / CTA Band ─────────────────────────────────────── */}
      <section id="demo" className="band">
        <div className="container">
          <h2>Remove trust from procurement</h2>
          <p>
            Buyers, NGOs and institutions get a tender nobody can tamper with.
            Vendors get a fair contest and guaranteed funding once they win.
            Auditors get a record that can&apos;t be edited.
          </p>

          <div className="stats-row">
            {STATS.map(s => (
              <div key={s.label} className="stat-card">
                <strong>{s.num}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          <button className="btn btn-light" onClick={openDemo} style={{ marginTop: 48 }}>
            Request a Demo →
          </button>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="footer container">
        <span className="logo"><span className="logo-mark" />CleanTender</span>
        <small>Sealed bids on Midnight · Escrow on Cardano · UniHack 2026</small>
      </footer>

      {/* ── Demo modal ───────────────────────────────────────────── */}
      {demoOpen && <DemoModal onClose={closeDemo} />}
    </>
  );
}
