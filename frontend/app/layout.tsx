import type { Metadata } from "next";
import { Nunito, Fraunces } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/authContext";
import { WalletProvider } from "@/lib/walletContext";
import WalletModal from "./components/WalletModal";

const body = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800"] });
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz"] });

export const metadata: Metadata = {
  title: "CleanTender – Sealed-Bid Procurement & Grant Escrow",
  description: "Sealed bids on Midnight. Milestone escrow on Cardano. Tenders nobody can leak and funds nobody can divert.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${body.className} ${display.variable}`} suppressHydrationWarning>
        <AuthProvider>
          <WalletProvider>
            {children}
            <WalletModal />
          </WalletProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
