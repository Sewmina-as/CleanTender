"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { formatCardanoAddress } from "./bech32";

export type WalletInfo = {
  key: string;
  name: string;
  icon?: string;
  isInstalled: boolean;
};

type WalletContextType = {
  isConnected: boolean;
  walletKey: string | null;
  walletName: string | null;
  address: string | null;
  shortAddress: string;
  network: string;
  balanceAda: string;
  isConnecting: boolean;
  error: string | null;
  isModalOpen: boolean;
  availableWallets: WalletInfo[];
  openModal: () => void;
  closeModal: () => void;
  connect: (walletKey: string) => Promise<void>;
  disconnect: () => void;
};

const DEMO_WALLET = {
  key: "demo",
  name: "Preprod Testnet Demo",
  address: "addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp",
  network: "Cardano Preprod",
  balanceAda: "8,420.00",
};

const KNOWN_WALLETS = [
  { key: "lace", name: "Lace Wallet", storeUrl: "https://www.lace.io/" },
  { key: "eternl", name: "Eternl", storeUrl: "https://eternl.io/" },
  { key: "nami", name: "Nami", storeUrl: "https://namiwallet.io/" },
];

const WalletContext = createContext<WalletContextType | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [walletKey, setWalletKey] = useState<string | null>(null);
  const [walletName, setWalletName] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [network, setNetwork] = useState<string>("Cardano Preprod");
  const [balanceAda, setBalanceAda] = useState<string>("0");
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [availableWallets, setAvailableWallets] = useState<WalletInfo[]>([]);

  // Scan window.cardano for CIP-30 injected wallets
  function scanWallets(): WalletInfo[] {
    const cardano = typeof window !== "undefined" ? (window as unknown as { cardano?: Record<string, { name?: string; icon?: string }> }).cardano : undefined;
    return KNOWN_WALLETS.map((w) => {
      const injected = cardano?.[w.key];
      return {
        key: w.key,
        name: injected?.name ?? w.name,
        icon: injected?.icon,
        isInstalled: Boolean(injected),
      };
    });
  }

  useEffect(() => {
    setAvailableWallets(scanWallets());
    const saved = localStorage.getItem("cleantender_wallet");
    if (saved === "demo") {
      connect("demo");
    } else if (saved) {
      connect(saved).catch(() => localStorage.removeItem("cleantender_wallet"));
    }
  }, []);

  async function connect(key: string) {
    setIsConnecting(true);
    setError(null);

    if (key === "demo") {
      setIsConnected(true);
      setWalletKey("demo");
      setWalletName(DEMO_WALLET.name);
      setAddress(DEMO_WALLET.address);
      setNetwork(DEMO_WALLET.network);
      setBalanceAda(DEMO_WALLET.balanceAda);
      setIsConnecting(false);
      setIsModalOpen(false);
      localStorage.setItem("cleantender_wallet", "demo");
      return;
    }

    try {
      const cardano = (window as unknown as { cardano?: Record<string, { enable: () => Promise<unknown> }> }).cardano;
      const walletObj = cardano?.[key];
      if (!walletObj) {
        throw new Error(`${key.toUpperCase()} extension is not installed. Please install it or use the Demo Wallet.`);
      }

      const api = (await walletObj.enable()) as {
        getChangeAddress?: () => Promise<string>;
        getUsedAddresses?: () => Promise<string[]>;
        getNetworkId?: () => Promise<number>;
      };

      let rawAddress = "";
      if (api.getChangeAddress) {
        rawAddress = await api.getChangeAddress();
      } else if (api.getUsedAddresses) {
        const addrs = await api.getUsedAddresses();
        rawAddress = addrs[0] ?? "";
      }

      const formatted = formatCardanoAddress(rawAddress);
      let net = "Cardano Preprod";
      if (api.getNetworkId) {
        const netId = await api.getNetworkId();
        net = netId === 1 ? "Cardano Mainnet" : "Cardano Preprod";
      }

      setIsConnected(true);
      setWalletKey(key);
      const wInfo = KNOWN_WALLETS.find((w) => w.key === key);
      setWalletName(wInfo ? wInfo.name : key);
      setAddress(formatted);
      setNetwork(net);
      setBalanceAda("1,250.00");
      setIsModalOpen(false);
      localStorage.setItem("cleantender_wallet", key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet.");
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }

  function disconnect() {
    setIsConnected(false);
    setWalletKey(null);
    setWalletName(null);
    setAddress(null);
    setBalanceAda("0");
    localStorage.removeItem("cleantender_wallet");
  }

  const shortAddress = address ? `${address.slice(0, 10)}…${address.slice(-6)}` : "";

  return (
    <WalletContext.Provider
      value={{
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
        openModal: () => {
          setAvailableWallets(scanWallets());
          setError(null);
          setIsModalOpen(true);
        },
        closeModal: () => setIsModalOpen(false),
        connect,
        disconnect,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within a WalletProvider");
  return ctx;
}
