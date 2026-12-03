import Link from "next/link";
import { EVENT_DATE, NAV_LINKS } from "@/lib/home-content";

export function HomeFooter() {
  return (
    <footer data-section="footer" className="landing-footer">
      <div className="footer-frame">
        <div>
          <p className="text-lg font-black tracking-[0.18em]">TECH LITERACY DAY</p>
          <p className="mt-2 text-sm text-text-secondary">{EVENT_DATE}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-text-secondary">
            Read-only archive
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-accent-highlight">
              {link.label}
            </Link>
          ))}
          <Link href="/dashboard" className="hover:text-accent-highlight">Dashboard snapshot</Link>
        </nav>
      </div>
    </footer>
  );
}
