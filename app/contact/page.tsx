import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Get in touch</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">CONTACT</h1>
          <div className="mt-8 space-y-4 text-text-secondary">
            <p>
              For questions about TECH LITERACY DAY, use the communication channels the organizers used
              to announce the event.
            </p>
            <p>
              This website does not run a contact form or message service, and personal contact details
              from the event records are not published here.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/about" className="hero-cta">About</Link>
            <Link href="/" className="hero-cta hero-cta--ghost">Back Home</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
