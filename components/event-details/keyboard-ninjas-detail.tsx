"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { EventRegistration } from "@/components/event-registration";
import { KeyboardNinjasArt } from "@/components/public/event-art/keyboard-ninjas-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { EventFact, instructionSteps } from "@/components/event-details/event-fact";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";

function scheduleText(start: string | null, end: string | null) {
  if (!start) return null;
  const from = new Date(start).toLocaleString();
  return end ? `${from} – ${new Date(end).toLocaleString()}` : from;
}

export function KeyboardNinjasDetail({ data }: { data: EventDetailData }) {
  const { event, authenticated, registered, announcements } = data;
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
        once: true,
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });
      gsap.from(root.querySelectorAll(".art-key-trail text"), {
        opacity: 0,
        y: 12,
        duration: 0.5,
        stagger: 0.15,
        ease: "none",
        once: true,
        scrollTrigger: { trigger: root, start: "top 60%", once: true },
      });
    });
  });

  const schedule = scheduleText(event.scheduleStart, event.scheduleEnd);

  return (
    <main
      ref={rootRef}
      data-detail="keyboard-ninjas"
      className="event-detail event-detail--cadence"
      style={eventAccentStyle(design)}
    >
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

      <div className="detail-grid--cadence">
        <section data-reveal className="detail-panel--tempo">
          <p className="detail-section-label">Run sequence</p>
          <ol className="detail-steps">
            {instructionSteps(event.instructions).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <section data-reveal className="detail-panel--note">
          <p className="detail-section-label">Scoring rules</p>
          <p>{event.rules}</p>
          {event.prepDescription && <p className="detail-prep">Preparation: {event.prepDescription}</p>}
          {schedule && <p className="detail-meta">Schedule: {schedule}</p>}
          {event.venue && <p className="detail-meta">Venue: {event.venue}</p>}
        </section>
        <section data-reveal className="detail-panel--register">
          <p className="detail-section-label">Registration</p>
          <p>{event.registrationOpen ? "Registration open" : "Registration closed"}</p>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-register-link">Login to register</Link>
          )}
        </section>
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
