"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { CodeRushArt } from "@/components/public/event-art/code-rush-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function CodeRushSection({ event }: { event: HomeEvent }) {
  const rootRef = useRef<HTMLElement>(null);
  const design = getEventDesign("code-rush")!;

  useScopedMotion(rootRef, (media) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-code-line]", {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
      });
      gsap.to(".art-sweep", {
        x: 180,
        duration: 1.6,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });
      gsap.fromTo(
        ".art-code-fragments",
        { opacity: 0.25, x: -24 },
        {
          opacity: 1,
          x: 0,
          ease: "none",
          scrollTrigger: { trigger: rootRef.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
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
