"use client";
import { useState } from "react";
import { useWallet } from "@/lib/walletContext";

export default function WalletButton() {
  const { isConnected, shortAddress, walletName, balanceAda, walletKey, openModal, disconnect } = useWallet();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  if (!isConnected) {
    return (
      <button
        type="button"
        className="btn btn-sm"
        onClick={openModal}
        style={{ border: 0, cursor: "pointer" }}
      >
        Connect Wallet
      </button>
    );
  }

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "6px 14px",
          borderRadius: 99,
          border: "1.5px solid rgba(46,42,92,.18)",
          background: "#fff",
          color: "var(--ink)",
          fontSize: ".78rem",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981" }} />
        <span>{walletKey === "demo" ? "Display only" : shortAddress}</span>
        <span className="pill2 approved" style={{ padding: "1px 8px" }}>
          {walletKey === "demo" ? "Demo" : `${balanceAda} ₳`}
        </span>
      </button>

      {dropdownOpen && (
        <div
          className="card"
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: 240,
            padding: 14,
            zIndex: 60,
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
          }}
        >
          <div style={{ marginBottom: 10, paddingBottom: 8, borderBottom: "1px solid rgba(46,42,92,.08)" }}>
            <span className="eyebrow" style={{ display: "block" }}>Connected Wallet</span>
            <b style={{ fontSize: ".88rem" }}>{walletName}</b>
          </div>
          <button
            type="button"
            className="link sm"
            onClick={() => {
              disconnect();
              setDropdownOpen(false);
            }}
            style={{
              color: "#dc2626",
              border: 0,
              background: "none",
              cursor: "pointer",
              padding: 0,
              width: "100%",
              textAlign: "left",
            }}
          >
            Disconnect Wallet
          </button>
        </div>
      )}
    </div>
  );
}
