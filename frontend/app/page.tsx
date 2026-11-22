"use client";
import { useRef, useState } from "react";
import UserNav from "./components/UserNav";
import WalletButton from "./components/WalletButton";
import {
  motion, AnimatePresence, MotionConfig, useScroll, useSpring, useTransform,
  useMotionValueEvent, useAnimationControls, type MotionValue,
} from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const INK = "46,42,92", MUTED = "111,108,133", WHITE = "255,255,255";
const nav = [["Home", "#top"], ["The problem", "#problem"], ["How it works", "#how"], ["Features", "#features"], ["Tenders", "/tenders"], ["Audit Portal", "/admin"]];
const stack = ["Midnight", "Cardano", "Zero-knowledge proofs", "Smart-contract escrow", "Milestone payments", "Public audit trail"];
const headline = ["Fair tenders.", "Sealed until", "the deadline."];
const steps = [
  { tag: "Midnight", t: "Vendors seal their bids", d: "Each bid is locked with zero-knowledge proofs. Nobody sees a price, not the buyer and not the platform.",
    rows: [["Vendor A", "▮▮▮▮▮▮ sealed"], ["Vendor B", "▮▮▮▮▮▮ sealed"], ["Vendor C", "▮▮▮▮▮▮ sealed"]] },
  { tag: "Midnight", t: "The deadline passes, bids open", d: "Sealed bids open together. Vendors prove they meet the requirements without exposing company data.",
    rows: [["Registered business", "Proof valid"], ["Tax clearance", "Proof valid"], ["No conflict of interest", "Proof valid"]] },
  { tag: "Cardano", t: "The winner is funded in escrow", d: "The award is recorded and the contract value is locked in a Cardano smart contract.",
    rows: [["Contract value", "LKR 82,000,000"], ["Status", "Locked in escrow"], ["Release rule", "Per verified milestone"]] },
  { tag: "Cardano", t: "Funds release by milestone", d: "Each verified milestone releases its share, and every payment lands on a public audit trail.",
    rows: [["Mobilisation", "25% released", 1], ["Construction", "50% released", 1], ["Handover", "25% pending", 0]] },
];
const services = [
  { t: "Sealed-Bid Submission", i: "🔒", d: "Bids are cryptographically sealed at submission and stay unreadable until the deadline passes." },
  { t: "Compliance Verification", i: "✔", d: "Zero-knowledge proofs confirm a vendor meets tender requirements without exposing private company data." },
  { t: "Milestone Escrow", i: "◈", d: "Grant and contract funds are locked on Cardano and released step by step as milestones are verified." },
  { t: "Public Audit Trail", i: "▥", d: "Every award and payment is recorded on an immutable ledger that auditors and the public can check." },
];
const stats = [["10–20%", "Budget lost to tender manipulation"], ["0", "Bids visible before the deadline"], ["2", "Chains working together"]];

/* Words start as black redaction blocks and are declassified as you scroll. */
function Word({ w, p, a, b, tone }: { w: string; p: MotionValue<number>; a: number; b: number; tone: string }) {
  const color = useTransform(p, [a, b], [`rgba(${tone},0)`, `rgba(${tone},1)`]);
  const backgroundColor = useTransform(p, [a, b], [`rgba(${tone},.9)`, `rgba(${tone},0)`]);
  return <><motion.span className="w" style={{ color, backgroundColor }}>{w}</motion.span>{" "}</>;
}
function ScrollWords({ text, tone = INK }: { text: string; tone?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.92", "end 0.5"] });
  const ws = text.split(" ");
  return (
    <span ref={ref} className="sw">
      {ws.map((w, i) => {
        const a = (i / ws.length) * 0.8;
        return <Word key={i} w={w} p={p} a={a} b={a + 0.2} tone={tone} />;
      })}
    </span>
  );
}

function Chip({ className, d, delay, children }: { className: string; d: number; delay: number; children: React.ReactNode }) {
  return (
    <motion.div className={`chip ${className}`} initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, y: [0, -7, 0] }}
      transition={{ opacity: { delay }, scale: { delay, duration: 0.7, ease }, y: { duration: d, repeat: Infinity, ease: "easeInOut", delay } }}>
      {children}
    </motion.div>
  );
}

/* A sealed tender envelope that refuses to open early. */
function Envelope() {
  const flap = useAnimationControls();
  const [denied, setDenied] = useState(false);
  const tap = () => {
    flap.start({ rotateX: [0, -38, 0], transition: { duration: 0.7, ease } });
    setDenied(true);
    setTimeout(() => setDenied(false), 2000);
  };
  return (
    <motion.button className="env" onClick={tap} aria-label="Try to open the sealed tender"
      initial={{ y: 60, opacity: 0, rotate: -4 }} animate={{ y: 0, opacity: 1, rotate: -4 }}
      whileHover={{ rotate: -1, scale: 1.03 }} transition={{ duration: 1.1, ease, delay: 0.5 }}>
      <motion.span className="flap" animate={flap} />
      <motion.span className="wax" animate={{ boxShadow: ["0 0 0 0 rgba(255,127,30,.5)", "0 0 0 16px rgba(255,127,30,0)"] }}
        transition={{ duration: 2.2, repeat: Infinity }}>🔒</motion.span>
      <span className="env-text">
        <small>Tender CT-0417</small>
        <b>{denied ? "Sealed until the deadline" : "LKR ▮▮▮▮▮▮▮"}</b>
      </span>
    </motion.button>
  );
}

function Step({ s, i, p }: { s: (typeof steps)[number]; i: number; p: MotionValue<number> }) {
  const a = i / 4, b = (i + 1) / 4;
  const range = [Math.max(0, a - 0.1), a, b, Math.min(1, b + 0.1)];
  const first = i === 0, last = i === 3;
  const opacity = useTransform(p, range, [first ? 1 : 0.22, 1, 1, last ? 1 : 0.22]);
  const x = useTransform(p, range, [first ? 14 : 0, 14, 14, last ? 14 : 0]);
  return (
    <motion.li className="step" style={{ opacity, x }}>
      <span className="tag">{s.tag}</span>
      <h3>{s.t}</h3>
      <p>{s.d}</p>
    </motion.li>
  );
}

function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [idx, setIdx] = useState(0);
  const fill = useSpring(p, { stiffness: 120, damping: 24 });
  useMotionValueEvent(p, "change", (v) => setIdx(Math.min(3, Math.max(0, Math.floor(v * 4)))));
  const s = steps[idx];
  return (
    <section id="how" ref={ref} className="how">
      <div className="how-stick container">
        <div>
          <h2>How a tender runs on CleanTender</h2>
          <ol className="steps">{steps.map((st, i) => <Step key={st.t} s={st} i={i} p={p} />)}</ol>
        </div>
        <div className="stage-card">
          <motion.div className="rail" style={{ scaleY: fill }} />
          <AnimatePresence mode="wait">
            <motion.div key={idx} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.45, ease }}>
              <span className="tag">{s.tag}</span>
              <h3>{s.t}</h3>
              {s.rows.map(([l, v, f], r) => (
                <motion.div className="row" key={l} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + r * 0.12, duration: 0.5, ease }}>
                  <span>{l}</span><b>{v}</b>
                  {f !== undefined && <i className="meter"><motion.u initial={{ scaleX: 0 }} animate={{ scaleX: Number(f) }} transition={{ delay: 0.5 + r * 0.12, duration: 0.8, ease }} /></i>}
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const sunY = useTransform(scrollY, [0, 600], [0, 70]);
  const [stuck, setStuck] = useState(false);
  const [on, setOn] = useState(0);
  useMotionValueEvent(scrollY, "change", (v) => setStuck(v > 24));

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="progress" style={{ scaleX: progress }} />
      <div id="top" />
      <div className={`nav-bar ${stuck ? "stuck" : ""}`}>
        <nav className="nav container" aria-label="Main">
          <a className="logo" href="#top"><span className="logo-mark" />CleanTender</a>
          <ul>{nav.map(([n, h]) => <li key={n}><a href={h}>{n}</a></li>)}</ul>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <UserNav />
            <WalletButton />
          </div>
        </nav>
      </div>

      <header className="hero-wrap">
        <section className="hero container">
          <div className="hero-copy">
            <span className="pill">#Corruption-free procurement</span>
            <h1>
              {headline.map((l, i) => (
                <span className="line" key={l}>{l}
                  <motion.span className="bar" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.25 }} />
                </span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.8 }}>
              Vendors submit mathematically sealed bids. The winner’s funds lock in escrow. No price leaks and no money moves before a milestone is met.
            </motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 0.8 }}>
              <a className="btn" href="/tenders">Browse Tenders</a>
              <a className="link" href="#how">See how it works</a>
            </motion.div>
          </div>

          <div className="stage">
            <motion.div className="sun" style={{ y: sunY }} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease }} />
            <Envelope />
            <Chip className="chip-b" d={6.5} delay={1.6}><b>LKR 82M</b><small>Locked in escrow</small></Chip>
            <Chip className="chip-c" d={7} delay={1.8}>
              <small>Milestones verified</small>
              <div className="bars">
                {[30, 45, 80, 55, 90].map((h, i) => (
                  <motion.i key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 2.2 + i * 0.1, duration: 0.8, ease }} />
                ))}
              </div>
            </Chip>
          </div>
        </section>
      </header>

      <section className="container logos card">
        <h2>Privacy from Midnight. Public assurance from Cardano.</h2>
        <div>{stack.map((l) => <span key={l}>{l}</span>)}</div>
      </section>

      <section id="problem" className="container about">
        <div className="about-art">
          <div className="blob">
            {["Vendor A", "Vendor B", "Vendor C"].map((v, i) => (
              <motion.div key={v} className="mini" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.7, ease }}>
                <span>{v}</span><b>🔒 ▮▮▮▮▮▮</b>
              </motion.div>
            ))}
          </div>
          <motion.div className="badge" initial={{ scale: 0, rotate: -40 }} whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }} transition={{ type: "spring", stiffness: 140, damping: 14 }}>
            <b>100%</b>Sealed until the deadline
          </motion.div>
        </div>
        <div>
          <span className="eyebrow">The problem</span>
          <h2><ScrollWords text="Tender leaks quietly cost 10–20% of your budget." /></h2>
          <p className="muted"><ScrollWords tone={MUTED} text="Envelopes, emails and central databases all depend on someone not peeking. In Sri Lanka and other emerging markets, insider bid leakage and opaque milestone tracking lead to rigged awards, delayed projects and funds that can’t be recovered. CleanTender removes trust from the process." /></p>
        </div>
      </section>

      <HowItWorks />

      <section id="features" className="container services">
        <span className="eyebrow">Platform features</span>
        <h2><ScrollWords text="One tender, four layers of protection" /></h2>
        <div className="grid">
          {services.map((s, i) => (
            <motion.article key={s.t} tabIndex={0} className={`card svc ${on === i ? "on" : ""}`}
              onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 24 }}>
              {on === i && <motion.div layoutId="svc-bg" className="svc-bg" transition={{ type: "spring", stiffness: 260, damping: 30 }} />}
              <span className="ico">{s.i}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section id="demo" className="band">
        <div className="container">
          <h2><ScrollWords tone={WHITE} text="Remove trust from procurement" /></h2>
          <p><ScrollWords tone="228,225,245" text="Buyers, NGOs and institutions get a tender nobody can tamper with. Vendors get a fair contest and guaranteed funding once they win. Auditors get a record that can’t be edited." /></p>
          <dl>
            {stats.map(([n, l], i) => (
              <div key={l}>
                <dt>{n}<motion.span className="seal" initial={{ scaleX: 1 }} whileInView={{ scaleX: 0 }} viewport={{ once: true, amount: 1 }} transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.25 }} /></dt>
                <dd>{l}</dd>
              </div>
            ))}
          </dl>
          <a className="btn btn-light" href="mailto:hello@cleantender.example">Request a demo</a>
        </div>
      </section>

      <footer className="footer container">
        <span className="logo"><span className="logo-mark" />CleanTender</span>
        <small>Sealed bids on Midnight. Escrow on Cardano.</small>
      </footer>
    </MotionConfig>
  );
}
