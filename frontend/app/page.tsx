<<<<<<< HEAD
"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useInView,
  type MotionValue,
} from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const INK = "46,42,92",
  MUTED = "111,108,133",
  WHITE = "255,255,255";

const nav = [
  ["Home", "#top"],
  ["The problem", "#problem"],
  ["How it works", "#how"],
  ["Features", "#features"],
  ["Tenders", "/tenders"],
];

const stack = [
  "Midnight Compact & ZK Proofs",
  "Cardano Aiken Smart Escrow",
  "Commit–Reveal Sealed Bids",
  "Automated Savings Refund",
  "Milestone-Gated Payouts",
  "Public Audit Trail",
];

const steps = [
  {
    tag: "Midnight · Seal",
    t: "Vendors seal their bids locally",
    d: "Each vendor submits a bid hashed with a secret salt and zero-knowledge compliance proof. Nobody sees a price before the deadline—not the buyer, competitors, or the platform.",
    rows: [
      ["Vendor A · LankaGrid", "0x91a4...8f2c (ZK Sealed)"],
      ["Vendor B · ApexVolt", "0x88d4...c31a (ZK Sealed)"],
      ["Vendor C · NovaSupply", "0x3c79...19e0 (ZK Sealed)"],
    ],
  },
  {
    tag: "Midnight · Verify",
    t: "Deadline closes, proofs & bids open",
    d: "Once the submission window ends, bids unlock and Midnight verifies eligibility proofs—registration, tax clearance, and non-collusion—without exposing private company records.",
    rows: [
      ["Business registration", "ZK Proof Valid ✓"],
      ["Tax clearance status", "ZK Proof Valid ✓"],
      ["Conflict-of-interest check", "ZK Proof Valid ✓"],
    ],
  },
  {
    tag: "Cardano · Escrow",
    t: "Winner locks in & savings refund",
    d: "The lowest valid bid wins automatically. Unused budget above the winning quote refunds straight to the buyer, while contract funds lock in a Cardano Aiken vault.",
    rows: [
      ["Winning award", "LKR 82,000,000"],
      ["Buyer savings refunded", "LKR 14,500,000"],
      ["Escrow vault", "Active on Cardano"],
    ],
  },
  {
    tag: "Cardano · Settle",
    t: "Milestones release with 1% fee",
    d: "Each verified delivery milestone releases its scheduled tranche on-chain—routing 1% to the protocol and the balance to the vendor on an immutable public audit trail.",
    rows: [
      ["Milestone 1 · Mobilisation", "25% released", 1],
      ["Milestone 2 · Delivery", "50% released", 1],
      ["Milestone 3 · Handover", "25% pending", 0],
    ],
  },
];

const services = [
  {
    t: "Sealed-Bid Submission",
    i: "🔒",
    tag: "Midnight Privacy",
    d: "Bids are committed cryptographically before submission and remain unreadable until the deadline passes.",
  },
  {
    t: "Compliance Verification",
    i: "✔",
    tag: "Zero-Knowledge",
    d: "Zero-knowledge proofs confirm vendor eligibility and tax standing without exposing sensitive company files.",
  },
  {
    t: "Milestone Escrow",
    i: "◈",
    tag: "Cardano Aiken",
    d: "Escrow locks buyer budgets, refunds unused surplus on award, and releases milestone tranches with a 1% fee.",
  },
  {
    t: "Public Audit Trail",
    i: "▥",
    tag: "Verifiable Ledger",
    d: "Commitments, award outcomes, and milestone payouts stay traceable for auditors, boards, and the public.",
  },
];

const stats = [
  { num: 20, prefix: "10–", suffix: "%", label: "Budget saved from leak & delay" },
  { num: 0, prefix: "", suffix: "", label: "Bids visible before deadline" },
  { num: 1, prefix: "", suffix: "%", label: "Protocol fee on milestone release" },
];

const GLYPHS = "0123456789ABCDEF#◈▮✦";

function CipherLine({ text, delay = 0 }: { text: string; delay?: number }) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 22;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    const timeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const next = text
          .split("")
          .map((char, idx) => {
            if (char === " ") return " ";
            if (idx / text.length < progress) return char;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("");
        setDisplay(next);

        if (frame >= totalFrames) {
          setDisplay(text);
          if (intervalId) clearInterval(intervalId);
        }
      }, 32);
    }, delay * 1000);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [text, delay]);

  return (
    <motion.span
      className="line"
      initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.65, ease, delay }}
    >
      {display}
    </motion.span>
  );
}

function Word({
  w,
  p,
  a,
  b,
  tone,
}: {
  w: string;
  p: MotionValue<number>;
  a: number;
  b: number;
  tone: string;
}) {
  const color = useTransform(p, [a, b], [`rgba(${tone},0)`, `rgba(${tone},1)`]);
  const backgroundColor = useTransform(
    p,
    [a, b],
    [`rgba(${tone},.9)`, `rgba(${tone},0)`]
  );
  return (
    <>
      <motion.span className="w" style={{ color, backgroundColor }}>
        {w}
      </motion.span>{" "}
    </>
  );
}

function ScrollWords({ text, tone = INK }: { text: string; tone?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start 0.92", "end 0.5"],
  });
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

function Chip({
  className,
  d,
  delay,
  children,
}: {
  className: string;
  d: number;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className={`chip ${className}`}
      initial={{ opacity: 0, scale: 0.88, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        scale: { delay, duration: 0.7, ease },
        y: { duration: d, repeat: Infinity, ease: "easeInOut", delay },
      }}
    >
      {children}
    </motion.div>
  );
}

function MudraVaultStage() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [peekStatus, setPeekStatus] = useState<"idle" | "blocked">("idle");
  const [activeBidIdx, setActiveBidIdx] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 180,
    damping: 22,
  });

  const bids = [
    { vendor: "Vendor A · LankaGrid", hash: "0x91a4...8f2c" },
    { vendor: "Vendor B · ApexVolt", hash: "0x88d4...c31a" },
    { vendor: "Vendor C · NovaSupply", hash: "0x3c79...19e0" },
  ];

  useEffect(() => {
    const loop = setInterval(() => {
      setActiveBidIdx((prev) => (prev + 1) % bids.length);
    }, 2600);
    return () => clearInterval(loop);
  }, [bids.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const triggerInsiderPeek = () => {
    setPeekStatus("blocked");
    setTimeout(() => setPeekStatus("idle"), 2400);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="vault-wrap"
    >
      <motion.div
        style={{ rotateX, rotateY }}
        initial={{ opacity: 0, y: 32, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.95, ease, delay: 0.35 }}
        className="vault-card"
      >
        <div className="vault-head">
          <div className="vault-id">
            <motion.div
              animate={{
                boxShadow: [
                  "0 0 0 0 rgba(255,127,30,0.45)",
                  "0 0 0 10px rgba(255,127,30,0)",
                ],
              }}
              transition={{ duration: 2.2, repeat: Infinity }}
              className="vault-lock"
            >
              🔒
            </motion.div>
            <div>
              <div className="vault-kicker">Tender MB-0417</div>
              <div className="vault-title">Midnight ZK Vault</div>
            </div>
          </div>
          <span className="vault-status">
            <span className="vault-dot" />
            SEALED
          </span>
        </div>

        <div className="vault-stream">
          <div className="vault-stream-top">
            <span>Incoming Bid Stream</span>
            <code>ZK Circuit</code>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeBidIdx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.42, ease }}
              className="vault-bid"
            >
              <div>
                <div className="vault-vendor">{bids[activeBidIdx].vendor}</div>
                <div className="vault-hash">{bids[activeBidIdx].hash}</div>
              </div>
              <span className="vault-price">LKR ▮▮▮▮▮▮</span>
            </motion.div>
          </AnimatePresence>

          <motion.div
            key={`bar-${activeBidIdx}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 2.5, ease: "linear" }}
            className="vault-meter"
          />
        </div>

        <motion.button
          type="button"
          onClick={triggerInsiderPeek}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`vault-btn ${peekStatus === "blocked" ? "blocked" : ""}`}
        >
          <span>
            {peekStatus === "blocked"
              ? "⛔ Access Denied: Encrypted"
              : "👁 Test Insider Peek"}
          </span>
          <code>{peekStatus === "blocked" ? "0 BYTES" : "ZK-PROOF"}</code>
        </motion.button>
      </motion.div>
    </div>
  );
}

function SpotlightCard({
  s,
  i,
  on,
  setOn,
}: {
  s: (typeof services)[number];
  i: number;
  on: number;
  setOn: (i: number) => void;
}) {
  return (
    <motion.article
      tabIndex={0}
      onMouseEnter={() => setOn(i)}
      onFocus={() => setOn(i)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease, delay: i * 0.1 }}
      whileHover={{ y: -6 }}
      className={`card svc ${on === i ? "on" : ""}`}
    >
      {on === i && (
        <motion.div
          layoutId="svc-bg"
          className="svc-bg"
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
        />
      )}
      <div className="svc-top">
        <motion.span
          className="ico"
          animate={
            on === i ? { rotate: [0, -8, 8, 0], scale: 1.08 } : { scale: 1 }
          }
          transition={{ duration: 0.45 }}
        >
          {s.i}
        </motion.span>
        <span className="svc-tag">{s.tag}</span>
      </div>
      <h3>{s.t}</h3>
      <p>{s.d}</p>
    </motion.article>
  );
}

function AnimatedStat({
  num,
  prefix,
  suffix,
  label,
  delay,
}: {
  num: number;
  prefix: string;
  suffix: string;
  label: string;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (num === 0) {
      setVal(0);
      return;
    }
    let current = 0;
    const stepTime = Math.max(30, Math.floor(900 / num));
    const timer = setInterval(() => {
      current += 1;
      setVal(current);
      if (current >= num) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, [inView, num]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.65, ease, delay }}
    >
      <dt>
        {prefix}
        {val}
        {suffix}
      </dt>
      <dd>{label}</dd>
    </motion.div>
  );
}

function Step({
  s,
  i,
  p,
}: {
  s: (typeof steps)[number];
  i: number;
  p: MotionValue<number>;
}) {
  const a = i / 4,
    b = (i + 1) / 4;
  const range = [Math.max(0, a - 0.1), a, b, Math.min(1, b + 0.1)];
  const first = i === 0,
    last = i === 3;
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
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const [idx, setIdx] = useState(0);
  const fill = useSpring(p, { stiffness: 120, damping: 24 });
  useMotionValueEvent(p, "change", (v) =>
    setIdx(Math.min(3, Math.max(0, Math.floor(v * 4))))
  );
  const s = steps[idx];

  return (
    <section id="how" ref={ref} className="how">
      <div className="how-stick container">
        <div>
          <h2>How a tender runs on MudraBid</h2>
          <ol className="steps">
            {steps.map((st, i) => (
              <Step key={st.t} s={st} i={i} p={p} />
            ))}
          </ol>
        </div>
        <div className="stage-card">
          <motion.div className="rail" style={{ scaleY: fill }} />
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 28, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -20, filter: "blur(4px)" }}
              transition={{ duration: 0.45, ease }}
            >
              <span className="tag">{s.tag}</span>
              <h3>{s.t}</h3>
              {s.rows.map(([l, v, f], r) => (
                <motion.div
                  className="row"
                  key={l}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + r * 0.1, duration: 0.5, ease }}
                >
                  <span>{l}</span>
                  <b>{v}</b>
                  {f !== undefined && (
                    <i className="meter">
                      <motion.u
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Number(f) }}
                        transition={{
                          delay: 0.4 + r * 0.12,
                          duration: 0.8,
                          ease,
                        }}
                      />
                    </i>
                  )}
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function DemoRequestDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [org, setOrg] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Institutional / Public Buyer");
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.35, ease }}
      className="demo-panel"
    >
      {submitted ? (
        <div className="demo-confirm">
          <b>Sandbox briefing noted for {org || "your organisation"}.</b>
          <p>
            Horosyx Labs will follow up regarding testnet walkthrough access for{" "}
            <code>{email || "your team"}</code> ({role}).
          </p>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setSubmitted(false);
              onClose();
            }}
          >
            Close
          </button>
        </div>
      ) : (
        <form className="form demo-form" onSubmit={handleSubmit}>
          <div className="row2">
            <label className="field">
              <span>Organisation / Team</span>
              <input
                type="text"
                placeholder="e.g. Provincial Health / NGO / Enterprise"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Work Email</span>
              <input
                type="email"
                placeholder="name@organisation.example"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
          </div>
          <label className="field">
            <span>Procurement Role</span>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option>Institutional / Public Buyer</option>
              <option>NGO / Grant Administrator</option>
              <option>Enterprise Supply Chain</option>
              <option>Auditor / Evaluator</option>
            </select>
          </label>
          <div className="demo-actions">
            <button type="submit" className="btn btn-sm">
              Request Walkthrough
            </button>
            <button type="button" className="demo-cancel" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
}

export default function Home() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const sunY = useTransform(scrollY, [0, 600], [0, 85]);
  const sunScale = useTransform(scrollY, [0, 600], [1, 1.12]);
  const [stuck, setStuck] = useState(false);
  const [on, setOn] = useState(0);
  const [demoOpen, setDemoOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => setStuck(v > 24));

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="progress" style={{ scaleX: progress }} />
      <div id="top" />

      <div className={`nav-bar ${stuck ? "stuck" : ""}`}>
        <nav className="nav container" aria-label="Main">
          <a className="logo" href="#top">
            <span className="logo-mark" />
            MudraBid
          </a>
          <ul>
            {nav.map(([n, h]) => (
              <li key={n}>
                <a href={h}>{n}</a>
              </li>
            ))}
          </ul>
          <a className="btn btn-sm" href="/tenders">
            Launch Sandbox
          </a>
        </nav>
      </div>

      <header className="hero-wrap">
        <section className="hero container">
          <div className="hero-copy">
            <motion.span
              className="pill"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
            >
              #Corruption-free procurement · By Horosyx Labs
            </motion.span>

            <h1>
              <CipherLine text="Fair tenders." delay={0.15} />
              <CipherLine text="Sealed until" delay={0.35} />
              <CipherLine text="the deadline." delay={0.55} />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.75, ease }}
            >
              Vendors submit zero-knowledge sealed bids on Midnight. Winning
              awards lock in Cardano escrow, refund unused budget automatically,
              and release funds per verified milestone.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.75, ease }}
            >
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="btn"
                href="#how"
              >
                See how it works
              </motion.a>
              <a className="link" href="#problem">
                Why tenders leak
              </a>
            </motion.div>
          </div>

          <div className="stage">
            <motion.div
              className="sun"
              style={{ y: sunY, scale: sunScale }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.4, ease }}
            />
            <MudraVaultStage />
            <Chip className="chip-b" d={6.5} delay={1.2}>
              <b>LKR 82M</b>
              <small>Escrow &amp; milestone vault</small>
            </Chip>
            <Chip className="chip-c" d={7} delay={1.4}>
              <small>Milestones verified</small>
              <div className="bars">
                {[30, 45, 80, 55, 90].map((h, i) => (
                  <motion.i
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{
                      delay: 1.6 + i * 0.1,
                      duration: 0.8,
                      ease,
                    }}
                  />
                ))}
              </div>
            </Chip>
          </div>
        </section>
      </header>

      <section className="container logos card">
        <h2>Privacy from Midnight. Public assurance from Cardano.</h2>
        <div>
          {stack.map((l, idx) => (
            <motion.span
              key={l}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06, duration: 0.45, ease }}
            >
              {l}
            </motion.span>
          ))}
        </div>
      </section>

      <section id="problem" className="container about">
        <div className="about-art">
          <div className="blob">
            {["Vendor A", "Vendor B", "Vendor C"].map((v, i) => (
              <motion.div
                key={v}
                className="mini"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.7, ease }}
                whileHover={{ x: 6 }}
              >
                <span>{v}</span>
                <b>🔒 ▮▮▮▮▮▮</b>
              </motion.div>
            ))}
          </div>
          <motion.div
            className="badge"
            initial={{ scale: 0, rotate: -40 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 140, damping: 14 }}
          >
            <b>100%</b>Sealed until the deadline
          </motion.div>
        </div>
        <div>
          <span className="eyebrow">The problem</span>
          <h2>
            <ScrollWords text="Tender leaks quietly cost 10–20% of your budget." />
          </h2>
          <p className="muted">
            <ScrollWords
              tone={MUTED}
              text="Paper envelopes, shared inboxes and central databases all depend on human restraint. Across Sri Lanka and emerging markets—and in high-value institutional tenders everywhere—insider bid leakage and opaque milestone tracking cause rigged awards, stalled delivery and unrecovered funds. MudraBid by Horosyx Labs replaces trust with verifiable cryptography."
            />
          </p>
        </div>
      </section>

      <HowItWorks />

      <section id="features" className="container services">
        <span className="eyebrow">Platform features</span>
        <h2>
          <ScrollWords text="One tender, four layers of protection" />
        </h2>
        <div className="grid">
          {services.map((s, i) => (
            <SpotlightCard key={s.t} s={s} i={i} on={on} setOn={setOn} />
          ))}
        </div>
      </section>

      <section id="demo" className="band">
        <div className="container">
          <h2>
            <ScrollWords tone={WHITE} text="Remove trust from procurement" />
          </h2>
          <p>
            <ScrollWords
              tone="228,225,245"
              text="Public agencies, NGOs and enterprise buyers get sealed competition and instant surplus refunds. Honest vendors get a level playing field and milestone-backed pay. Auditors get an unalterable record."
            />
          </p>
          <dl>
            {stats.map((st, i) => (
              <AnimatedStat
                key={st.label}
                num={st.num}
                prefix={st.prefix}
                suffix={st.suffix}
                label={st.label}
                delay={0.15 * i}
              />
            ))}
          </dl>

          <div className="band-cta-row">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              className="btn btn-light"
              onClick={() => setDemoOpen((prev) => !prev)}
            >
              {demoOpen ? "Hide demo form" : "Request a demo"}
            </motion.button>
            <a className="btn btn-outline-light" href="/tenders">
              Open Tender Sandbox
            </a>
          </div>

          <AnimatePresence>
            {demoOpen && (
              <DemoRequestDrawer
                open={demoOpen}
                onClose={() => setDemoOpen(false)}
              />
            )}
          </AnimatePresence>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <span className="logo">
              <span className="logo-mark" />
              MudraBid
            </span>
            <p className="muted">
              Zero-knowledge sealed procurement and milestone escrow built by{" "}
              <strong>Horosyx Labs</strong> (Achintha Sewmina Gamage).
            </p>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              {nav.map(([n, h]) => (
                <li key={n}>
                  <a href={h}>{n}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Horosyx Labs</h4>
            <ul>
              <li>
                <a href="#demo">Request a demo</a>
              </li>
              <li>
                <a href="https://github.com/horosyx-labs" target="_blank" rel="noreferrer">
                  GitHub (Placeholder)
                </a>
              </li>
              <li>
                <a href="mailto:hello@horosyx-labs.example">
                  hello@horosyx-labs.example
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="container footer-bottom">
          <small>
            © {new Date().getFullYear()} Horosyx Labs · MudraBid. Built by
            Achintha Sewmina Gamage.
          </small>
          <small>Sealed bids on Midnight. Escrow on Cardano.</small>
        </div>
      </footer>
    </MotionConfig>
  );
}
=======
'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {motion,AnimatePresence,useReducedMotion,useScroll,useTransform} from 'framer-motion';
import SiteHeader from './components/SiteHeader';
import UiIcon from './components/UiIcon';
import LedgerArtwork from './components/LedgerArtwork';
import {brand,home} from '@/content/site';
import {listTenders,type Tender} from '@/lib/api';
import {phaseOf} from '@/lib/tenderPresentation';
import {useAuth} from '@/lib/authContext';
const ease:[number,number,number,number]=[.22,1,.36,1];
function Reveal({children,className}:{children:React.ReactNode;className?:string}){return <div className={`ct-scroll-reveal ${className??''}`}>{children}</div>}
export default function Home(){
 const {user,isLoading}=useAuth();const reduce=useReducedMotion();const {scrollYProgress:pageProgress}=useScroll();const hero=useRef<HTMLElement>(null);const {scrollYProgress}=useScroll({target:hero,offset:['start start','end start']});const shift=useTransform(scrollYProgress,[0,1],[0,72]);const scale=useTransform(scrollYProgress,[0,1],[1,1.07]);
 const [artReady,setArtReady]=useState(false);const [artPaused,setArtPaused]=useState(false);
 const [stage,setStage]=useState(0);const [rows,setRows]=useState<Tender[]|null>(null);const [error,setError]=useState('');const [revision,setRevision]=useState(0);const [now,setNow]=useState(Date.now);
 useEffect(()=>{let alive=true,running=false;async function load(){if(running)return;running=true;try{const data=await listTenders({phase:'open',sort:'deadline',limit:24});if(alive){setRows(data);setError('')}}catch(e){if(alive)setError(e instanceof Error?e.message:'Unable to load tenders');}finally{running=false}}void load();const timer=setInterval(load,20000);return()=>{alive=false;clearInterval(timer)}},[revision]);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[]);
 const active=(rows??[]).filter(t=>phaseOf(t,now)==='open').sort((a,b)=>Date.parse(a.bidding_end)-Date.parse(b.bidding_end));
 const s=home.stages[stage];
 return <><SiteHeader/><main id="top" className="editorial-home ct-home"><motion.div className="ct-reading-progress" aria-hidden="true" style={{scaleX:pageProgress}}/>
 <section className="ed-hero" ref={hero}><div className="ed-hero-media" aria-hidden="true"><motion.img src="/art/ledger.svg" alt="" width="1000" height="820" style={reduce?undefined:{y:shift,scale}}/><LedgerArtwork paused={artPaused} onReady={setArtReady}/><div className="ed-hero-overlay"/></div><div className="ed-hero-inner"><motion.div initial={reduce?false:{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.75,ease}} className="ed-hero-copy"><span className="ed-label ed-label-light"><i/>{home.eyebrow}</span><h1>{home.headline[0]}<br/><em>{home.headline[1]}</em></h1><p>{home.intro}</p><div className="ed-actions"><Link className="ed-primary" href="/tenders">{home.primary}<span>↗</span></Link>{!isLoading&&<Link className="ed-secondary" href={user?`/dashboard/${user.role}`:'/guide'}>{user?home.signedIn:home.secondary} <span>→</span></Link>}</div></motion.div><div className="ed-hero-bottom"><div className="ledger-hero-status"><span>{brand.projectStatus}</span>{artReady&&<button type="button" className="ledger-motion-toggle" aria-pressed={artPaused} onClick={()=>setArtPaused(v=>!v)}>{artPaused?'Resume 3D motion':'Pause 3D motion'}</button>}</div><div className="ed-glass-note"><UiIcon name="lock" size={26}/><div><b>{home.artLabel}</b><small>{home.artCaption}</small></div></div></div></div></section>
 <section className="ed-wrap ed-role-band" aria-label="Choose your path">{home.roles.map((r,i)=><Link key={r.role} href={r.href} className="ed-role"><span className="ed-role-index">0{i+1}</span><UiIcon name={r.icon} size={29}/><div><h2>{r.title}</h2><p>{r.text}</p></div><span className="ed-arrow">↗</span></Link>)}</section>
 <section className="ed-wrap ed-section ed-manifesto ct-scroll-chapter"><Reveal><span className="ed-label">{home.manifesto.eyebrow}</span><h2>{home.manifesto.title}</h2></Reveal><Reveal><p>{home.manifesto.text}</p><Link className="ed-inline" href="/about">About the project <span>↗</span></Link></Reveal></section>
 <section className="ed-wrap ed-feature-grid" aria-label="Platform capabilities">{home.features.map(f=><Reveal key={f.number} className={`ed-feature ed-feature-${f.tone}`}><div className="ed-feature-meta"><span>{f.tag}</span><span>{f.number}</span></div><div className="ed-feature-art" aria-hidden="true"><span/><span/><span/><UiIcon name={f.icon} size={62}/></div><h3>{f.title}</h3><p>{f.text}</p><Link className="ed-inline" href={f.href}>{f.link}<span>↗</span></Link></Reveal>)}</section>
 <section className="ed-process ed-section ct-scroll-chapter"><div className="ed-wrap"><div className="ed-section-head"><div><span className="ed-label">{home.sections.process.eyebrow}</span><h2>{home.sections.process.title[0]}<br/>{home.sections.process.title[1]}</h2></div><p>{home.sections.process.description}</p></div><div className="ed-process-grid"><div className="ed-stage-list" aria-label="Procurement stages">{home.stages.map((x,i)=><button type="button" key={x.number} onClick={()=>setStage(i)} aria-pressed={stage===i} className={stage===i?'selected':''}><span>{x.number}</span><b>{x.title}</b><span>→</span>{stage===i&&<motion.i layoutId="ed-stage-indicator"/>}</button>)}</div><div className="ed-stage-card"><AnimatePresence mode="wait" initial={false}><motion.div key={stage} initial={reduce?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={reduce?undefined:{opacity:0,y:-8}} transition={{duration:.25}}><div className="ed-stage-visual"><UiIcon name={s.icon} size={76}/><span>{s.number}</span></div><span className="ed-label">{s.detail}</span><h3>{s.label}</h3><p>{s.text}</p></motion.div></AnimatePresence><div className="ed-stage-progress" aria-hidden="true">{home.stages.map((x,i)=><span key={x.number} className={i<=stage?'filled':''}/>)}</div></div></div></div></section>
 <section className="ed-wrap ed-section ct-scroll-chapter" id="opportunities"><div className="ed-section-head"><div><span className="ed-label">{home.sections.market.eyebrow}</span><h2>{home.sections.market.title[0]}<br/>{home.sections.market.title[1]}</h2></div><div><p>{rows&&!error?`${active.length}${rows.length===24?'+':''} open opportunities in this view.`:home.sections.market.description}</p><Link className="ed-inline" href="/tenders">{home.sections.market.action} <span>↗</span></Link></div></div><div aria-live="polite">{error?<div className="ed-empty" role="status"><UiIcon name="refresh" size={28}/><h3>Marketplace unavailable</h3><p>Live records could not be retrieved. No figures are shown.</p><button className="dash-secondary" onClick={()=>setRevision(v=>v+1)}>Try again</button></div>:rows===null?<div className="ed-market-grid">{[1,2,3].map(i=><div className="dash-skeleton" key={i} aria-label="Loading opportunities"/>)}</div>:!active.length?<div className="ed-empty"><UiIcon name="search" size={32}/><h3>No open opportunities right now</h3><p>Explore other published records, or check again later.</p><Link className="dash-secondary" href="/tenders">Browse the directory</Link></div>:<div className="ed-market-grid">{active.slice(0,3).map(t=><Link href={`/tenders/${t.id}`} className="ed-market-card" key={t.id}><div className="ed-market-top"><span>{t.category||'General'}</span><span className="dash-status status-open">Open</span></div><div className="ed-market-art"><UiIcon name="tenders" size={44}/><span>#{t.id}</span></div><h3>{t.title}</h3><p>{t.description}</p><div className="ed-market-money"><div><small>Budget</small><b>{(t.budget_lovelace/1e6).toLocaleString(undefined,{maximumFractionDigits:6})} ADA</b></div><div><small>Closes</small><b>{new Date(t.bidding_end).toLocaleDateString()}</b></div></div><span className="ed-inline">View opportunity <span>↗</span></span></Link>)}</div>}</div></section>
 <section className="ed-wrap ed-network ct-scroll-chapter"><div><span className="ed-label">{home.sections.technology.eyebrow}</span><h2>{home.sections.technology.title[0]}<br/>{home.sections.technology.title[1]}</h2><p>{home.limits}</p><Link className="ed-inline" href="/privacy">{home.sections.technology.action} <span>↗</span></Link></div><div className="ed-network-list">{home.networks.map(n=><a key={n.name} href={n.href} target="_blank" rel="noreferrer"><span className="ed-network-icon"><UiIcon name={n.name==='Midnight'?'lock':'payments'} size={30}/></span><div><h3>{n.name}</h3><p>{n.description}</p></div><span>↗</span></a>)}</div></section>
 <section className="ed-wrap ed-section ed-help ct-scroll-chapter"><span className="ed-label">{home.sections.help.eyebrow}</span><h2>{home.help.title}</h2><p>{home.help.text}</p><div className="ed-actions"><Link className="ed-primary" href="/guide">{home.sections.help.primary} <span>↗</span></Link><Link className="dash-secondary" href="/help">{home.sections.help.secondary}</Link></div></section>
 </main></>
}
>>>>>>> fix-backend
