import Link from "next/link";
import { HomeReveal } from "@/components/public/home-reveal";
import { EVENT_DATE, FINAL_CTA_HEADLINE } from "@/lib/home-content";

export function HomeFinalCta() {
  return (
    <section id="register" data-section="cta" className="landing-section final-frame" aria-labelledby="final-cta-title">
      <HomeReveal>
        <p data-home-reveal-item className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">
          {EVENT_DATE}
        </p>
        <h2 id="final-cta-title" data-home-reveal-item className="mx-auto mt-4 max-w-4xl text-4xl font-black leading-none tracking-[-0.06em] md:text-7xl">
          {FINAL_CTA_HEADLINE}
        </h2>
        <div data-home-reveal-item className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/register" className="hero-cta">
            Register Now
          </Link>
          <Link href="/events" className="hero-cta hero-cta--ghost">
            Explore Events
          </Link>
        </div>
      </HomeReveal>
    </section>
  );
}
