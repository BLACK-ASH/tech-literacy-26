"use client";

import Link from "next/link";
import { LackathonArt } from "@/components/public/event-art/lackathon-art";
import { usePinnedEventMotion } from "@/components/public/motion/pinned-event-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function LackathonSection({ event }: { event: HomeEvent }) {
  const design = getEventDesign("lackathon")!;
  const rootRef = usePinnedEventMotion<HTMLElement>((timeline, root) => {
    timeline
      .from(root.querySelectorAll("[data-build-node]"), { opacity: 0, y: 32, stagger: 0.08, duration: 0.35 }, 0)
      .fromTo(root.querySelectorAll(".art-blueprint path"), { strokeDashoffset: 520 }, { strokeDashoffset: 0, duration: 0.8 }, 0.2)
      .fromTo(root.querySelectorAll(".art-build text"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.4 }, 0.3);
  });

  return (
    <section
      ref={rootRef}
      data-section="event-lackathon"
      data-detail-index={design.number}
      style={eventAccentStyle(design)}
      className="event-world event-world--lackathon"
      aria-labelledby="lackathon-title"
    >
      <div className="event-world__inner">
        <div className="event-world__copy blueprint-copy">
          <span className="event-world__number">{design.number} / BUILD</span>
          <h2 data-build-node id="lackathon-title" className="event-world__title">{event.name}</h2>
          <p data-build-node className="event-world__tagline">{design.tagline}</p>
          <p data-build-node className="event-world__description">{event.description}</p>
          <div className="event-world__facts blueprint-facts">
            <div data-build-node className="event-world__fact"><span>Total</span>{formatDuration(event.durationMinutes)}</div>
            <div data-build-node className="event-world__fact"><span>Team</span>{event.participationType}</div>
            <div data-build-node className="event-world__fact"><span>Format</span>{event.mode}</div>
          </div>
          <Link href={`/events/${event.slug}`} className="event-world__cta">View Project <span aria-hidden="true">→</span></Link>
        </div>
        <LackathonArt variant="home" />
      </div>
    </section>
  );
}
