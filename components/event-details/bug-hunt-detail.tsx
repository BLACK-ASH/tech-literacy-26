"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { BugHuntArt } from "@/components/public/event-art/bug-hunt-art";
import { EventRegistration } from "@/components/event-registration";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";
import { EventFact, instructionSteps } from "./event-fact";

export function BugHuntDetail({ data }: { data: EventDetailData }) {
  const rootRef = useRef<HTMLElement>(null);
  const { event, authenticated, registered, announcements } = data;
  const design = getEventDesign("bug-hunt")!;

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        x: -24,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });
      gsap.fromTo(
        root.querySelectorAll(".art-scanner"),
        { scale: 0.8, rotate: -18 },
        { scale: 1, rotate: 0, duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: root, start: "top 70%", once: true } },
      );
    });
  });

  return (
    <main ref={rootRef} data-detail="bug-hunt" className="event-detail event-detail--case" style={eventAccentStyle(design)}>
      <header className="detail-hero detail-hero--case">
        <div className="case-stamp" data-reveal>CASE {design.number}</div>
        <div className="case-summary">
          <p data-reveal className="detail-kicker">{event.category} / INVESTIGATION FILE</p>
          <h1 data-reveal className="detail-title detail-title--mono">{event.name}</h1>
          <p data-reveal className="detail-tagline">{design.tagline}</p>
          <p data-reveal className="detail-description">{event.description}</p>
        </div>
        <BugHuntArt variant="detail" />
      </header>

      <div className="detail-grid detail-grid--case">
        <section className="detail-panel detail-panel--evidence">
          <h2>Evidence log</h2>
          <ol>
            {instructionSteps(event.instructions).map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
        <section className="detail-panel detail-panel--finding">
          <h2>Finding</h2>
          <p>{event.rules}</p>
          {event.prepDescription && <p className="detail-prep">{event.prepDescription}</p>}
          {(event.scheduleStart || event.venue) && (
            <p className="detail-meta">
              {event.scheduleStart && <span>{new Date(event.scheduleStart).toLocaleString()}</span>}
              {event.venue && <span>{event.venue}</span>}
            </p>
          )}
        </section>
        <section className="detail-panel detail-panel--facts">
          <h2>Case data</h2>
          <EventFact label="Duration" value={formatDuration(event.durationMinutes)} />
          <EventFact label="Entry" value={event.participationType} />
          <EventFact label="Mode" value={event.mode} />
          <p className="detail-state">{event.registrationOpen ? "CASE OPEN" : "CASE CLOSED"}</p>
        </section>
        <section className="detail-panel detail-panel--actions">
          <h2>Join the investigation</h2>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-action">Login to register</Link>
          )}
        </section>
      </div>

      <section className="detail-announcements detail-announcements--case">
        <h2>Field notes</h2>
        {announcements.length > 0 ? (
          <ul>
            {announcements.map((item) => (
              <li key={item.id}><strong>{item.title}</strong><span>{item.body}</span></li>
            ))}
          </ul>
        ) : (
          <p>No announcements yet.</p>
        )}
      </section>
    </main>
  );
}
