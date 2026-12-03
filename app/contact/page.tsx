import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="landing-page min-h-screen">
      <section className="landing-section">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Archive</p>
          <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">CONTACT</h1>
          <div className="mt-8 space-y-4 text-text-secondary">
            <p>
              This archive does not publish personal contact details, email addresses or phone numbers
              from the original event records.
            </p>
            <p>
              For questions about TECH LITERACY DAY, use the communication channels the organizers used
              to announce the event. No contact form or message service runs on this site.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/about" className="hero-cta">About the Archive</Link>
            <Link href="/" className="hero-cta hero-cta--ghost">Back Home</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
