"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { KeyboardNinjasArt } from "@/components/public/event-art/keyboard-ninjas-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function KeyboardNinjasSection({ event }: { event: HomeEvent }) {
  const rootRef = useRef<HTMLElement>(null);
  const design = getEventDesign("keyboard-ninjas")!;

  useScopedMotion(rootRef, (media) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-key-row]", {
        opacity: 0,
        y: 30,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
      });
      gsap.from(".art-key-trail text", {
        opacity: 0,
        y: 14,
        duration: 0.5,
        stagger: 0.15,
        ease: "none",
        scrollTrigger: { trigger: rootRef.current, start: "top 60%" },
      });
      gsap.fromTo(
        ".art-key-streak",
        { strokeDashoffset: 420 },
        { strokeDashoffset: 0, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: rootRef.current, start: "top 55%" } },
      );
    });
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
