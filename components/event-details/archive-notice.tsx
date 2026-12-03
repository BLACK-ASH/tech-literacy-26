import Link from "next/link";

export function ArchiveNotice() {
  return (
    <section className="detail-panel detail-panel--actions">
      <h2>Read-only archive</h2>
      <p className="detail-state">REGISTRATION CLOSED</p>
      <p>
        This event is preserved as a snapshot of TECH LITERACY DAY. Registration, sign-in,
        team management and live arena access are disabled.
      </p>
      <Link href="/results" className="detail-action">
        View published results
      </Link>
    </section>
  );
}
