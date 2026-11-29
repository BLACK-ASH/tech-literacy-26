import { HomeReveal } from "@/components/public/home-reveal";
import { INTRO_HEADLINE, TAGLINE } from "@/lib/home-content";

const DISCIPLINES = ["Programming", "Debugging", "Technical knowledge", "Typing", "Design", "Innovation"];

export function HomeIntro() {
  return (
    <section id="intro" data-section="intro" className="landing-section" aria-labelledby="intro-title">
      <HomeReveal className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p data-home-reveal-item className="mb-4 text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">
            {TAGLINE}
          </p>
          <h2 id="intro-title" data-home-reveal-item className="text-4xl font-black leading-[0.95] tracking-[-0.05em] md:text-6xl">
            {INTRO_HEADLINE}
          </h2>
        </div>
        <div data-home-reveal-item className="space-y-6">
          <p className="text-lg leading-relaxed text-text-secondary">
            TECH LITERACY DAY brings programming, debugging, technical knowledge, typing, design and
            innovation competitions together in one place. Compete in the Digital Arena or join the
            offline challenges.
          </p>
          <ul className="grid grid-cols-2 gap-3 text-sm font-semibold uppercase tracking-[0.12em] text-text-primary">
            {DISCIPLINES.map((discipline) => (
              <li key={discipline} data-home-reveal-item className="rounded-xl border border-white/10 bg-background-secondary px-4 py-3">
                {discipline}
              </li>
            ))}
          </ul>
        </div>
      </HomeReveal>
    </section>
  );
}
