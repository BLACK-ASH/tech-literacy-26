"use client";

import Link from "next/link";
import { CodeRushArt } from "@/components/public/event-art/code-rush-art";
import { usePinnedEventMotion } from "@/components/public/motion/pinned-event-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function CodeRushSection({ event }: { event: HomeEvent }) {
  const design = getEventDesign("code-rush")!;
  const rootRef = usePinnedEventMotion<HTMLElement>((timeline, root) => {
    timeline
      .from(root.querySelectorAll("[data-code-line]"), { opacity: 0, y: 24, stagger: 0.08, duration: 0.3 }, 0)
      .fromTo(root.querySelector(".art-sweep"), { x: -120 }, { x: 180, duration: 1 }, 0)
      .fromTo(root.querySelector(".art-terminal"), { rotate: -2, transformOrigin: "center" }, { rotate: 0, duration: 1 }, 0)
      .fromTo(
        root.querySelectorAll(".art-code-fragments text"),
        { opacity: 0.2, x: -18 },
        { opacity: 1, x: 0, stagger: 0.1, duration: 0.5 },
        0.3,
      );
  });

  return (
    <section
      ref={rootRef}
      data-section="event-code-rush"
      data-detail-index={design.number}
      style={eventAccentStyle(design)}
      className="event-world event-world--code-rush"
      aria-labelledby="code-rush-title"
    >
      <div className="event-world__inner">
        <div className="event-world__copy">
          <span className="event-world__number">{design.number} / START</span>
          <div className="code-lines">
            <p data-code-line className="event-world__eyebrow">{event.category ?? "Competitive Programming"}</p>
            <h2 data-code-line id="code-rush-title" className="event-world__title">{event.name}</h2>
            <p data-code-line className="event-world__tagline">{design.tagline}</p>
            <p data-code-line className="event-world__description">{event.description}</p>
          </div>
          <div className="event-world__facts">
            <div data-code-line className="event-world__fact"><span>Duration</span>{formatDuration(event.durationMinutes)}</div>
            <div data-code-line className="event-world__fact"><span>Entry</span>{event.participationType}</div>
            <div data-code-line className="event-world__fact"><span>Arena</span>{event.mode}</div>
          </div>
          <Link href={`/events/${event.slug}`} className="event-world__cta">View Details <span aria-hidden="true">→</span></Link>
        </div>
        <CodeRushArt variant="home" />
      </div>
    </section>
  );
}
