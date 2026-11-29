"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { BugHuntArt } from "@/components/public/event-art/bug-hunt-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration, type HomeEvent } from "@/lib/home-content";

export function BugHuntSection({ event }: { event: HomeEvent }) {
  const rootRef = useRef<HTMLElement>(null);
  const design = getEventDesign("bug-hunt")!;

  useScopedMotion(rootRef, (media) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-trace]", {
        opacity: 0,
        x: -28,
        duration: 0.8,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: rootRef.current, start: "top 72%" },
      });
      gsap.fromTo(
        ".art-scanner",
        { scale: 0.85, rotate: -20 },
        {
          scale: 1,
          rotate: 0,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 65%" },
        },
      );
      gsap.to(".art-target", {
        scale: 1.15,
        transformOrigin: "center",
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });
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
