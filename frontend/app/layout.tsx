import type { Metadata } from "next";
import "./globals.css";
import "./design-system.css";
import SiteFooter from "./components/SiteFooter";
import { AuthProvider } from "@/lib/authContext";
import { WalletProvider } from "@/lib/walletContext";

export const metadata: Metadata = {
  title: { default: "CleanTender | Horosyx", template: "%s | CleanTender" },
  applicationName: "CleanTender",
  creator: "Team Horous",
  authors: [{ name: "Team Horous" }],
  description: "Confidential bidding on Midnight, milestone escrow on Cardano, and independent procurement oversight.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AuthProvider>
          <WalletProvider>
            <div className="product-app">{children}</div>
            <SiteFooter/>
          </WalletProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
