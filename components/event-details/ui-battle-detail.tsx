"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { EventRegistration } from "@/components/event-registration";
import { UiBattleArt } from "@/components/public/event-art/ui-battle-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { EventFact, instructionSteps } from "@/components/event-details/event-fact";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";

export function UiBattleDetail({ data }: { data: EventDetailData }) {
  const { event, authenticated, registered, announcements } = data;
  const design = getEventDesign("ui-battle")!;
  const rootRef = useRef<HTMLElement>(null);

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        y: 28,
        duration: 0.7,
        stagger: 0.09,
        ease: "power2.out",
        once: true,
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });
      gsap.from(root.querySelectorAll(".art-handles circle"), {
        scale: 0,
        transformOrigin: "center",
        duration: 0.5,
        stagger: 0.1,
        ease: "back.out(2)",
        once: true,
        scrollTrigger: { trigger: root, start: "top 60%", once: true },
      });
    });
  });

  const schedule = event.scheduleStart
    ? `${new Date(event.scheduleStart).toLocaleString()}${event.scheduleEnd ? ` – ${new Date(event.scheduleEnd).toLocaleString()}` : ""}`
    : null;

  return (
    <main
      ref={rootRef}
      data-detail="ui-battle"
      className="event-detail event-detail--brief"
      style={eventAccentStyle(design)}
    >
      <header className="detail-hero--brief">
        <div data-reveal className="brief-masthead">
          <span>{design.number} / DESIGN BRIEF</span>
          <span>{event.category}</span>
        </div>
        <h1 data-reveal>{event.name}</h1>
        <p data-reveal className="detail-tagline">{design.tagline}</p>
        <UiBattleArt variant="detail" />
      </header>

      <div className="detail-grid--brief">
        <section data-reveal className="detail-panel--description">
          <p className="detail-section-label">The challenge</p>
          <p>{event.description}</p>
          <div className="detail-fact-strip">
            <EventFact label="Duration" value={formatDuration(event.durationMinutes)} />
            <EventFact label="Entry" value={event.participationType} />
            <EventFact label="Format" value={event.mode} />
          </div>
        </section>

        <section data-reveal className="detail-panel--briefsheet">
          <p className="detail-section-label">Delivery checklist</p>
          <ol className="detail-steps">
            {instructionSteps(event.instructions).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="detail-section-label">Judging constraints</p>
          <p>{event.rules}</p>
          {event.prepDescription && <p className="detail-meta">Preparation: {event.prepDescription}</p>}
          {schedule && <p className="detail-meta">Schedule: {schedule}</p>}
          {event.venue && <p className="detail-meta">Venue: {event.venue}</p>}
        </section>

        <section data-reveal className="detail-panel--approval">
          <p className="detail-section-label">Entry status</p>
          <p>{event.registrationOpen ? "Registration open" : "Registration closed"}</p>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-register-link">Login to register</Link>
          )}
        </section>
      </div>

      <section data-reveal className="detail-announcements">
        <h2>Brief revisions</h2>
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
