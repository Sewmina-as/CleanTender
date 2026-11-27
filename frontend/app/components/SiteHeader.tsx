"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/authContext";
import AccountControls from "./AccountControls";
import WalletModal from "./WalletModal";

const DEFAULT_LINKS: [string, string][] = [
  ["Home", "/"],
  ["Tenders", "/tenders"],
  ["Transparency", "/transparency"],

];

/**
 * The one header used by every page.
 * Inner pages get a solid bar. The home page passes `stuck` so the bar is transparent over the hero
 * and turns solid once the visitor scrolls.
 */
export default function SiteHeader({
  links = DEFAULT_LINKS,
  stuck,
}: {
  links?: [string, string][];
  stuck?: boolean;
}) {
  const {user}=useAuth();
  const [menuOpen,setMenuOpen]=useState(false);
  const visibleLinks: [string,string][] = [...links.filter(([,href])=>href!=="/admin"&&href!=="/dashboard"), ...(!links.some(([,href])=>href==="/transparency")?[["Transparency","/transparency"] as [string,string]]:[]), ...(user?[["Workspace", `/dashboard/${user.role}`] as [string,string]]:[])];
  const pathname = usePathname() ?? "/";
  useEffect(()=>setMenuOpen(false),[pathname]);
  const solid = stuck === undefined ? "solid" : stuck ? "stuck" : "";
  const isActive = (href: string) =>
    !href.startsWith("#") && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <div className={`nav-bar ${solid}`}>
        <nav className="nav container" aria-label="Main">
          <Link className="logo" href="/">
            <span className="logo-mark" />
            <span className="brand-wordmark">CleanTender<small>BY HOROSYX</small></span>
          </Link>
          <button className="nav-mobile-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} aria-controls="main-nav-links" onClick={()=>setMenuOpen(v=>!v)}>{menuOpen?"Close":"Menu"}</button>
          <ul id="main-nav-links" className={menuOpen?"mobile-open":""}>
            {visibleLinks.map(([label, href]) => (
              <li key={label}>
                {href.startsWith("#") ? (
                  <a href={href} onClick={()=>setMenuOpen(false)}>{label}</a>
                ) : (
                  <Link href={href} className={isActive(href) ? "active" : undefined}>
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <AccountControls />
        </nav>
      </div>
      <WalletModal />
    </>
  );
}
