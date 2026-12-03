import Link from "next/link";
import { EVENT_DATE } from "@/lib/home-content";

export default function AboutPage() {
  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">{EVENT_DATE}</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">ABOUT THE ARCHIVE</h1>
          <div className="mt-8 space-y-4 text-text-secondary">
            <p>
              TECH LITERACY DAY brought together seven events: Code Rush, Bug Hunt, Tech Quiz Arena,
              Keyboard Ninjas, UI Battle, Lackathon and CODEQUEST.
            </p>
            <p>
              This website is a permanent, read-only proof of work. It preserves the original event
              pages, artwork and motion design, along with historical snapshots of the player and admin
              dashboards built for the day.
            </p>
            <p>
              Registration, sign-in, live arena sessions and code execution are no longer running. The
              archived data shown here comes from the original production records; private fields such
              as email addresses, roll numbers, credentials and unpublished results are not published.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/events" className="hero-cta">Explore Events</Link>
            <Link href="/results" className="hero-cta hero-cta--ghost">Published Results</Link>
            <Link href="/contact" className="hero-cta hero-cta--ghost">Contact</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
