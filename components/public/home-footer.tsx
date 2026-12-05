import Link from "next/link";
import { EVENT_DATE, NAV_LINKS } from "@/lib/home-content";

export function HomeFooter() {
  return (
    <footer data-section="footer" className="landing-footer">
      <div className="footer-frame">
        <div>
          <p className="text-lg font-black tracking-[0.18em]">TECH LITERACY DAY</p>
          <p className="mt-2 text-sm text-text-secondary">{EVENT_DATE}</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-accent-highlight">
              {link.label}
            </Link>
          ))}
          <Link href="/about" className="hover:text-accent-highlight">About</Link>
          <Link href="/contact" className="hover:text-accent-highlight">Contact</Link>
          <Link href="/register" className="hover:text-accent-highlight">Register</Link>
        </nav>
      </div>
    </footer>
  );
}
