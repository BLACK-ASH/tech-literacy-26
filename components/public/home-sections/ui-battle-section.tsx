"use client";

import Link from "next/link";
import { UiBattleArt } from "@/components/public/event-art/ui-battle-art";
import { usePinnedEventMotion } from "@/components/public/motion/pinned-event-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function UiBattleSection({ event }: { event: HomeEvent }) {
  const design = getEventDesign("ui-battle")!;
  const rootRef = usePinnedEventMotion<HTMLElement>((timeline, root) => {
    timeline
      .from(root.querySelectorAll("[data-ui-layer]"), { opacity: 0, y: 24, stagger: 0.08, duration: 0.35 }, 0)
      .fromTo(root.querySelector(".art-canvas"), { rotate: -4, scale: 0.92, transformOrigin: "center" }, { rotate: 0, scale: 1, duration: 1 }, 0)
      .fromTo(root.querySelector(".art-align"), { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.7 }, 0.3);
  });

  return (
    <section
      ref={rootRef}
      data-section="event-ui-battle"
      data-detail-index={design.number}
      style={eventAccentStyle(design)}
      className="event-world event-world--ui-battle"
      aria-labelledby="ui-battle-title"
    >
      <div className="event-world__inner">
        <div className="event-world__copy brief-sheet">
          <div data-ui-layer className="brief-sheet__head">
            <span className="event-world__number">BRIEF {design.number}</span>
            <span className="brief-sheet__rule" aria-hidden="true" />
          </div>
          <h2 data-ui-layer id="ui-battle-title" className="event-world__title">{event.name}</h2>
          <p data-ui-layer className="event-world__tagline">{design.tagline}</p>
          <p data-ui-layer className="event-world__description">{event.description}</p>
          <div className="event-world__facts brief-sheet__facts">
            <div data-ui-layer className="event-world__fact"><span>Time</span>{formatDuration(event.durationMinutes)}</div>
            <div data-ui-layer className="event-world__fact"><span>Work</span>{event.participationType}</div>
            <div data-ui-layer className="event-world__fact"><span>Format</span>{event.mode}</div>
          </div>
          <Link href={`/events/${event.slug}`} className="event-world__cta">View Brief <span aria-hidden="true">→</span></Link>
        </div>
        <UiBattleArt variant="home" />
      </div>
    </section>
  );
}
