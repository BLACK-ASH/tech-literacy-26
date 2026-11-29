import Link from "next/link";
import { HomeReveal } from "@/components/public/home-reveal";
import { EVENT_DATE, FINAL_CTA_HEADLINE } from "@/lib/home-content";

export function HomeFinalCta() {
  return (
    <section id="register" data-section="cta" className="landing-section text-center" aria-labelledby="final-cta-title">
      <HomeReveal>
        <p data-home-reveal-item className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">
          {EVENT_DATE}
        </p>
        <h2 id="final-cta-title" data-home-reveal-item className="mx-auto mt-4 max-w-4xl text-4xl font-black leading-none tracking-[-0.06em] md:text-7xl">
          {FINAL_CTA_HEADLINE}
        </h2>
        <div data-home-reveal-item className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/register" className="rounded-full bg-accent px-7 py-3 text-sm font-bold text-white hover:bg-accent-highlight hover:text-background">
            Register Now
          </Link>
          <Link href="/events" className="rounded-full border border-white/25 px-7 py-3 text-sm font-bold text-text-primary hover:border-accent-highlight hover:text-accent-highlight">
            Explore Events
          </Link>
        </div>
      </HomeReveal>
    </section>
  );
}
