"use client";
import { useState } from "react";
import { useAuth } from "@/lib/authContext";
import { useWallet } from "@/lib/walletContext";
import IdentityModal from "./IdentityModal";

const ROLE_ICONS: Record<string, string> = {
  buyer: "🏛",
  vendor: "💼",
  auditor: "🔍",
  admin: "⚙️",
};

export default function UnifiedIdentity() {
  const { user, logout } = useAuth();
  const { isConnected, shortAddress, address, balanceAda, disconnect } = useWallet();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const hasIdentity = Boolean(user || isConnected);

  function handleDisconnectAll() {
    logout();
    disconnect();
    setDropdownOpen(false);
  }

  return (
    <>
      {!hasIdentity ? (
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setIsModalOpen(true)}
          style={{
            border: 0,
            cursor: "pointer",
            background: "linear-gradient(135deg, var(--o1), var(--o2))",
            color: "#fff",
            padding: "8px 18px",
            fontSize: ".75rem",
            fontWeight: 800,
            letterSpacing: ".04em",
          }}
        >
          ⚡ Connect Identity
        </button>
      ) : (
        <div style={{ position: "relative", display: "inline-block" }}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "5px 14px",
              borderRadius: 99,
              border: "1.5px solid rgba(46,42,92,.18)",
              background: "#fff",
              cursor: "pointer",
              fontSize: ".78rem",
              fontWeight: 700,
              boxShadow: "0 2px 8px rgba(46,42,92,.06)",
            }}
          >
            <span>{user ? ROLE_ICONS[user.role] ?? "👤" : "💳"}</span>
            <span style={{ maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.organization || user?.full_name || shortAddress || "Connected"}
            </span>

            {isConnected && (
              <span
                className="pill2 approved"
                style={{
                  padding: "2px 8px",
                  fontSize: ".66rem",
                  fontWeight: 800,
                }}
              >
                {balanceAda} ₳
              </span>
            )}
          </button>

          {dropdownOpen && (
            <div
              className="card"
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                right: 0,
                width: 270,
                padding: 16,
                zIndex: 80,
                boxShadow: "0 16px 40px rgba(0,0,0,0.2)",
                textAlign: "left",
              }}
            >
              {user && (
                <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid rgba(46,42,92,.08)" }}>
                  <span className="eyebrow" style={{ display: "block", marginBottom: 2 }}>
                    {ROLE_ICONS[user.role]} {user.role.toUpperCase()} PROFILE
                  </span>
                  <b style={{ fontSize: ".92rem", display: "block" }}>{user.full_name}</b>
                  <small className="muted" style={{ display: "block", fontSize: ".74rem" }}>
                    {user.email}
                  </small>
                  {user.organization && (
                    <small className="muted sm" style={{ display: "block", marginTop: 4, fontWeight: 600 }}>
                      🏢 {user.organization}
                    </small>
                  )}
                </div>
              )}

              {isConnected && (
                <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid rgba(46,42,92,.08)", fontSize: ".76rem" }}>
                  <span className="eyebrow" style={{ display: "block", marginBottom: 2 }}>
                    Cardano Preprod Wallet
                  </span>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>{shortAddress}</span>
                    <b style={{ color: "#047857" }}>{balanceAda} ₳</b>
                  </div>
                  {address && (
                    <a
                      className="link sm"
                      href={`https://preprod.cardanoscan.io/address/${address}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ display: "inline-block", marginTop: 4, fontSize: ".72rem" }}
                    >
                      View on Cardanoscan ↗
                    </a>
                  )}
                </div>
              )}

              <div style={{ display: "grid", gap: 8 }}>
                <button
                  type="button"
                  className="link sm"
                  onClick={() => {
                    setDropdownOpen(false);
                    setIsModalOpen(true);
                  }}
                  style={{
                    background: "none",
                    border: 0,
                    cursor: "pointer",
                    textAlign: "left",
                    color: "var(--o2)",
                    fontWeight: 700,
                  }}
                >
                  🔄 Switch Role / Wallet
                </button>
                <button
                  type="button"
                  className="link sm"
                  onClick={handleDisconnectAll}
                  style={{
                    color: "#dc2626",
                    border: 0,
                    background: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    fontWeight: 700,
                  }}
                >
                  Disconnect
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <IdentityModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
