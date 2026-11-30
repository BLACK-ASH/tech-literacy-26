"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { EventRegistration } from "@/components/event-registration";
import { KeyboardNinjasArt } from "@/components/public/event-art/keyboard-ninjas-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { EventFact } from "@/components/event-details/event-fact";
import { EventDetailSections } from "./event-detail-sections";
import { EventRoster } from "./event-roster";
import { eventDetailsContent } from "@/lib/event-details-content";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";

export function KeyboardNinjasDetail({ data }: { data: EventDetailData }) {
  const { event, authenticated, registered, announcements, registeredPlayers } = data;
  const design = getEventDesign("keyboard-ninjas")!;
  const rootRef = useRef<HTMLElement>(null);

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        y: 24,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 78%", toggleActions: "play none none none" },
      });
      gsap.from(root.querySelectorAll(".art-key-trail text"), {
        opacity: 0,
        y: 12,
        duration: 0.5,
        stagger: 0.15,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 60%", toggleActions: "play none none none" },
      });
    });
  });

  return (
    <main
      ref={rootRef}
      data-detail="keyboard-ninjas"
      className="event-detail event-detail--cadence"
      style={eventAccentStyle(design)}
    >
      <Link href="/events" className="detail-back-link">← Back to events</Link>
      <header className="detail-hero--cadence">
        <p data-reveal className="detail-kicker">{design.number} / CADENCE TEST</p>
        <h1 data-reveal>{event.name}</h1>
        <p data-reveal className="detail-tagline">{design.tagline}</p>
        <p data-reveal className="detail-description">{event.description}</p>
        <div data-reveal className="detail-fact-strip">
          <EventFact label="Duration" value={formatDuration(event.durationMinutes)} />
          <EventFact label="Entry" value={event.participationType} />
          <EventFact label="Mode" value={event.mode} />
        </div>
        <KeyboardNinjasArt variant="detail" />
      </header>

      <div className="detail-content">
        <EventDetailSections sections={eventDetailsContent[event.slug] ?? []} />
        <section className="detail-panel detail-panel--actions">
          <p className="detail-section-label">Registration</p>
          <p>{event.registrationOpen ? "Registration open" : "Registration closed"}</p>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-register-link">Login to register</Link>
          )}
        </section>
        <EventRoster players={registeredPlayers} />
      </div>

      <section data-reveal className="detail-announcements">
        <h2>Metronome notes</h2>
        {announcements.length ? (
          <ul>
            {announcements.map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong>
                <span>{item.body}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No announcements yet.</p>
        )}
      </section>
    </main>
  );
}
