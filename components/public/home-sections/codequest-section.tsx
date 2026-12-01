"use client";

import Link from "next/link";
import { CodequestArt } from "@/components/public/event-art/codequest-art";
import { usePinnedEventMotion } from "@/components/public/motion/pinned-event-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatEventDuration, type HomeEvent } from "@/lib/home-content";

export function CodequestSection({ event }: { event: HomeEvent }) {
  const design = getEventDesign("codequest")!;
  const rootRef = usePinnedEventMotion<HTMLElement>();

  return (
    <section
      ref={rootRef}
      data-section="event-codequest"
      data-detail-index={design.number}
      style={eventAccentStyle(design)}
      className="event-world event-world--codequest"
      aria-labelledby="codequest-title"
    >
      <div className="event-world__inner">
        <div className="event-world__copy">
          <span className="event-world__number">{design.number} / PLAY</span>
          <h2 data-build-node id="codequest-title" className="event-world__title">{event.name}</h2>
          <p data-build-node className="event-world__tagline">{design.tagline}</p>
          <p data-build-node className="event-world__description">{event.description}</p>
          <div className="event-world__facts">
            <div data-build-node className="event-world__fact"><span>Total</span>{formatEventDuration(event)}</div>
            <div data-build-node className="event-world__fact"><span>Team</span>{event.participationType}</div>
            <div data-build-node className="event-world__fact"><span>Format</span>{event.mode}</div>
          </div>
          <Link href={`/events/${event.slug}`} className="event-world__cta">View Challenge <span aria-hidden="true">→</span></Link>
        </div>
        <CodequestArt variant="home" />
      </div>
    </section>
  );
}
