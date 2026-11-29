"use client";

import Link from "next/link";
import { KeyboardNinjasArt } from "@/components/public/event-art/keyboard-ninjas-art";
import { usePinnedEventMotion } from "@/components/public/motion/pinned-event-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function KeyboardNinjasSection({ event }: { event: HomeEvent }) {
  const design = getEventDesign("keyboard-ninjas")!;
  const rootRef = usePinnedEventMotion<HTMLElement>((timeline, root) => {
    timeline
      .from(root.querySelectorAll("[data-key-row]"), { opacity: 0, y: 30, stagger: 0.08, duration: 0.35 }, 0)
      .fromTo(root.querySelectorAll(".art-key-trail text"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.4 }, 0.2)
      .fromTo(root.querySelector(".art-key-streak"), { strokeDashoffset: 420 }, { strokeDashoffset: 0, duration: 0.8 }, 0.2);
  });

  return (
    <section
      ref={rootRef}
      data-section="event-keyboard-ninjas"
      data-detail-index={design.number}
      style={eventAccentStyle(design)}
      className="event-world event-world--keyboard-ninjas"
      aria-labelledby="keyboard-title"
    >
      <div className="event-world__inner">
        <div className="event-world__copy">
          <span className="event-world__number">{design.number} / KEYSTROKE</span>
          <h2 data-key-row id="keyboard-title" className="event-world__title">{event.name}</h2>
          <p data-key-row className="event-world__tagline">{design.tagline}</p>
          <p data-key-row className="event-world__description">{event.description}</p>
          <dl data-key-row className="keyboard-metrics">
            <div><dt>Duration</dt><dd>{formatDuration(event.durationMinutes)}</dd></div>
            <div><dt>Entry</dt><dd>{event.participationType}</dd></div>
            <div><dt>Mode</dt><dd>{event.mode}</dd></div>
          </dl>
          <Link href={`/events/${event.slug}`} className="event-world__cta">View Details <span aria-hidden="true">→</span></Link>
        </div>
        <KeyboardNinjasArt variant="home" />
      </div>
    </section>
  );
}
