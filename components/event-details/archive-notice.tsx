import Link from "next/link";

export function ArchiveNotice() {
  return (
    <section className="detail-panel detail-panel--actions">
      <h2>Event concluded</h2>
      <p className="detail-state">REGISTRATION CLOSED</p>
      <p>
        TECH LITERACY DAY has ended. Registration, sign-in and live arena access are closed.
      </p>
      <Link href="/results" className="detail-action">
        View results
      </Link>
    </section>
  );
}
