"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { CodeRushArt } from "@/components/public/event-art/code-rush-art";
import { EventRegistration } from "@/components/event-registration";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";
import { EventFact, instructionSteps } from "./event-fact";

export function CodeRushDetail({ data }: { data: EventDetailData }) {
  const rootRef = useRef<HTMLElement>(null);
  const { event, authenticated, registered, announcements } = data;
  const design = getEventDesign("code-rush")!;

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        y: 28,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });
      gsap.fromTo(
        root.querySelectorAll(".art-code-fragments text"),
        { opacity: 0, x: -18 },
        {
          opacity: 0.72,
          x: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 70%", once: true },
        },
      );
    });
  });

  return (
    <main ref={rootRef} data-detail="code-rush" className="event-detail event-detail--terminal" style={eventAccentStyle(design)}>
      <header className="detail-hero detail-hero--terminal">
        <div className="detail-terminal-copy">
          <p data-reveal className="detail-kicker">01 / EXECUTABLE BRIEF</p>
          <h1 data-reveal className="detail-title detail-title--mono">{event.name}</h1>
          <p data-reveal className="detail-tagline">{design.tagline}</p>
          <p data-reveal className="detail-description">{event.description}</p>
          <div data-reveal className="detail-facts">
            <EventFact label="Duration" value={formatDuration(event.durationMinutes)} />
            <EventFact label="Entry" value={event.participationType} />
            <EventFact label="Arena" value={event.mode} />
          </div>
        </div>
        <div className="detail-terminal-art">
          <CodeRushArt variant="detail" />
          <div data-reveal className="detail-terminal-bar">
            <span>{event.category}</span>
            <span>{event.registrationOpen ? "REGISTRATION OPEN" : "REGISTRATION CLOSED"}</span>
          </div>
        </div>
      </header>

      <div className="detail-grid detail-grid--terminal">
        <section className="detail-panel detail-panel--console">
          <h2>Run sheet</h2>
          <ol>
            {instructionSteps(event.instructions).map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
        <section className="detail-panel detail-panel--rules">
          <h2>Execution rules</h2>
          <p>{event.rules}</p>
          {event.prepDescription && <p className="detail-prep">{event.prepDescription}</p>}
          {(event.scheduleStart || event.venue) && (
            <p className="detail-meta">
              {event.scheduleStart && <span>{new Date(event.scheduleStart).toLocaleString()}</span>}
              {event.venue && <span>{event.venue}</span>}
            </p>
          )}
        </section>
        <section className="detail-panel detail-panel--actions">
          <h2>Enter the arena</h2>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-action">Login to register</Link>
          )}
        </section>
      </div>

      <section className="detail-announcements">
        <h2>Signal log</h2>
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
