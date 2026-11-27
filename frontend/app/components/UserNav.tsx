"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/authContext";

const ROLE_BADGES = {
  buyer: { icon: "🏛", label: "Buyer", style: { background: "rgba(255,127,30,.15)", color: "#c2410c" } },
  vendor: { icon: "💼", label: "Vendor", style: { background: "rgba(16,185,129,.15)", color: "#047857" } },
  auditor: { icon: "🔍", label: "Auditor", style: { background: "rgba(99,102,241,.15)", color: "#4338ca" } },
  admin: { icon: "⚙️", label: "Admin", style: { background: "rgba(46,42,92,.15)", color: "var(--ink)" } },
};

export default function UserNav() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  // Signed-out visitors see Sign in / Register from AccountControls instead.
  if (!user) return null;

  const badge = ROLE_BADGES[user.role] ?? ROLE_BADGES.buyer;

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "5px 12px",
          borderRadius: 99,
          border: "1.5px solid rgba(46,42,92,.18)",
          background: "#fff",
          cursor: "pointer",
          fontSize: ".78rem",
          fontWeight: 700,
        }}
      >
        <span>{badge.icon}</span>
        <span className="user-nav-name" style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {user.organization || user.full_name}
        </span>
        <span
          style={{
            ...badge.style,
            padding: "2px 8px",
            borderRadius: 99,
            fontSize: ".66rem",
            textTransform: "uppercase",
            fontWeight: 800,
          }}
        >
          {badge.label}
        </span>
      </button>

      {open && (
        <div
          className="card"
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: 250,
            padding: 16,
            zIndex: 70,
            boxShadow: "0 12px 36px rgba(0,0,0,0.18)",
            textAlign: "left",
          }}
        >
          <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid rgba(46,42,92,.08)" }}>
            <span className="eyebrow" style={{ display: "block", marginBottom: 2 }}>
              {badge.icon} {badge.label} Profile
            </span>
            <b style={{ fontSize: ".92rem", display: "block" }}>{user.full_name}</b>
            <small className="muted" style={{ display: "block", fontSize: ".75rem" }}>
              {user.email}
            </small>
            {user.organization && (
              <small className="muted sm" style={{ display: "block", marginTop: 4, fontWeight: 600 }}>
                🏢 {user.organization}
              </small>
            )}
          </div>

          <Link href={`/dashboard/${user.role}`} className="menu-link" onClick={()=>setOpen(false)}>Workspace</Link>
          {(user.role === "buyer" || user.role === "admin") && (
            <Link href="/tenders?view=mine" className="menu-link" onClick={() => setOpen(false)}>
              📋 My tenders
            </Link>
          )}
          <button
            type="button"
            className="link sm"
            onClick={() => {
              logout();
              setOpen(false);
            }}
            style={{
              color: "#dc2626",
              border: 0,
              background: "none",
              cursor: "pointer",
              padding: 0,
              width: "100%",
              textAlign: "left",
              fontWeight: 700,
            }}
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
