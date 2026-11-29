"use client";

import Link from "next/link";
import { BugHuntArt } from "@/components/public/event-art/bug-hunt-art";
import { usePinnedEventMotion } from "@/components/public/motion/pinned-event-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function BugHuntSection({ event }: { event: HomeEvent }) {
  const design = getEventDesign("bug-hunt")!;
  const rootRef = usePinnedEventMotion<HTMLElement>((timeline, root) => {
    timeline
      .from(root.querySelectorAll("[data-trace]"), { opacity: 0, x: -28, stagger: 0.08, duration: 0.35 }, 0)
      .fromTo(root.querySelector(".art-scanner"), { scale: 0.8, rotate: -25, transformOrigin: "center" }, { scale: 1, rotate: 0, duration: 1 }, 0)
      .fromTo(root.querySelector(".art-target"), { scale: 0.8, transformOrigin: "center" }, { scale: 1.15, duration: 0.8 }, 0.2);
  });

  return (
    <section
      ref={rootRef}
      data-section="event-bug-hunt"
      data-detail-index={design.number}
      style={eventAccentStyle(design)}
      className="event-world event-world--bug-hunt"
      aria-labelledby="bug-hunt-title"
    >
      <div className="event-world__inner">
        <div className="event-world__copy case-file">
          <div data-trace className="case-file__head">
            <span className="event-world__number">CASE {design.number}</span>
            <span className="case-file__stamp">OPEN</span>
          </div>
          <h2 data-trace id="bug-hunt-title" className="event-world__title">{event.name}</h2>
          <p data-trace className="event-world__tagline">{design.tagline}</p>
          <p data-trace className="event-world__description">{event.description}</p>
          <div className="event-world__facts case-file__facts">
            <div data-trace className="event-world__fact"><span>Duration</span>{formatDuration(event.durationMinutes)}</div>
            <div data-trace className="event-world__fact"><span>Entry</span>{event.participationType}</div>
            <div data-trace className="event-world__fact"><span>Mode</span>{event.mode}</div>
          </div>
          <Link href={`/events/${event.slug}`} className="event-world__cta">Open Case File <span aria-hidden="true">→</span></Link>
        </div>
        <BugHuntArt variant="home" />
      </div>
    </section>
  );
}
