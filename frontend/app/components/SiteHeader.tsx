"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AccountControls from "./AccountControls";
import WalletModal from "./WalletModal";

const DEFAULT_LINKS: [string, string][] = [
  ["Home", "/"],
  ["Tenders", "/tenders"],
  ["Audit Portal", "/admin"],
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
  const pathname = usePathname() ?? "/";
  const solid = stuck === undefined ? "solid" : stuck ? "stuck" : "";
  const isActive = (href: string) =>
    !href.startsWith("#") && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <div className={`nav-bar ${solid}`}>
        <nav className="nav container" aria-label="Main">
          <Link className="logo" href="/">
            <span className="logo-mark" />
            CleanTender
          </Link>
          <ul>
            {links.map(([label, href]) => (
              <li key={label}>
                {href.startsWith("#") ? (
                  <a href={href}>{label}</a>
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
