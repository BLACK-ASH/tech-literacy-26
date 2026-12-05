import Link from "next/link";
import { EVENT_DATE } from "@/lib/home-content";

export default function AboutPage() {
  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">{EVENT_DATE}</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">ABOUT</h1>
          <div className="mt-8 space-y-4 text-text-secondary">
            <p>
              TECH LITERACY DAY brought together seven events: Code Rush, Bug Hunt, Tech Quiz Arena,
              Keyboard Ninjas, UI Battle, Lackathon and CODEQUEST.
            </p>
            <p>
              The day combined individual challenges with team competitions, covering programming,
              debugging, technical trivia, typing, design, innovation and puzzle solving.
            </p>
            <p>
              This website presents the event lineup, published standings and the participant and
              administration dashboards built for the day.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/events" className="hero-cta">Explore Events</Link>
            <Link href="/results" className="hero-cta hero-cta--ghost">Results</Link>
            <Link href="/contact" className="hero-cta hero-cta--ghost">Contact</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
