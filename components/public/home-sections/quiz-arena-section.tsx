"use client";

import Link from "next/link";
import { QuizArenaArt } from "@/components/public/event-art/quiz-arena-art";
import { usePinnedEventMotion } from "@/components/public/motion/pinned-event-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function QuizArenaSection({ event }: { event: HomeEvent }) {
  const design = getEventDesign("tech-quiz-arena")!;
  const rootRef = usePinnedEventMotion<HTMLElement>((timeline, root) => {
    timeline
      .from(root.querySelectorAll("[data-signal]"), { opacity: 0, scale: 0.7, stagger: 0.05, duration: 0.35 }, 0)
      .fromTo(root.querySelectorAll(".art-pulse"), { scale: 0.7, opacity: 0.9, transformOrigin: "center" }, { scale: 1.3, opacity: 0, stagger: 0.3, duration: 0.7 }, 0.1)
      .fromTo(root.querySelector(".art-clock"), { rotation: 0, transformOrigin: "320px 240px" }, { rotation: 90, duration: 1 }, 0);
  });

  return (
    <section
      ref={rootRef}
      data-section="event-tech-quiz-arena"
      data-detail-index={design.number}
      style={eventAccentStyle(design)}
      className="event-world event-world--quiz-arena"
      aria-labelledby="quiz-arena-title"
    >
      <span className="quiz-watermark" aria-hidden="true">{design.number}</span>
      <div className="event-world__inner">
        <QuizArenaArt variant="home" />
        <div className="event-world__copy">
          <span className="event-world__number">SIGNAL {design.number} / LIVE</span>
          <p data-signal className="event-world__eyebrow">{event.category ?? "Technical Knowledge"}</p>
          <h2 data-signal id="quiz-arena-title" className="event-world__title">{event.name}</h2>
          <p data-signal className="event-world__tagline">{design.tagline}</p>
          <p data-signal className="event-world__description">{event.description}</p>
          <div className="event-world__facts quiz-facts">
            <span data-signal>{formatDuration(event.durationMinutes)}</span>
            <span data-signal>{event.participationType}</span>
            <span data-signal>{event.mode}</span>
          </div>
          <Link href={`/events/${event.slug}`} className="event-world__cta">Enter Arena <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
