"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { QuizArenaArt } from "@/components/public/event-art/quiz-arena-art";
import { EventRegistration } from "@/components/event-registration";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";
import { EventFact, instructionSteps } from "./event-fact";

export function QuizArenaDetail({ data }: { data: EventDetailData }) {
  const rootRef = useRef<HTMLElement>(null);
  const { event, authenticated, registered, announcements } = data;
  const design = getEventDesign("tech-quiz-arena")!;

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        scale: 0.94,
        duration: 0.6,
        stagger: 0.07,
        ease: "power2.out",
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });
      gsap.fromTo(
        root.querySelectorAll(".art-pulse"),
        { scale: 0.7, opacity: 0.9 },
        { scale: 1.2, opacity: 0, duration: 0.8, stagger: 0.2, ease: "power1.out", scrollTrigger: { trigger: root, start: "top 70%", once: true } },
      );
    });
  });

  return (
    <main ref={rootRef} data-detail="tech-quiz-arena" className="event-detail event-detail--signal" style={eventAccentStyle(design)}>
      <header className="detail-hero detail-hero--signal">
        <span aria-hidden="true" className="detail-signal-number">{design.number}</span>
        <div className="detail-signal-copy">
          <p data-reveal className="detail-kicker">SIGNAL {design.number} / {event.category}</p>
          <h1 data-reveal className="detail-title">{event.name}</h1>
          <p data-reveal className="detail-tagline">{design.tagline}</p>
          <p data-reveal className="detail-description">{event.description}</p>
          <div data-reveal className="detail-facts detail-facts--signal">
            <EventFact label="Time" value={formatDuration(event.durationMinutes)} />
            <EventFact label="Entry" value={event.participationType} />
            <EventFact label="Format" value={event.mode} />
          </div>
        </div>
        <QuizArenaArt variant="detail" />
      </header>

      <div className="detail-grid detail-grid--signal">
        <section className="detail-panel detail-panel--broadcast">
          <h2>On air</h2>
          <ol>
            {instructionSteps(event.instructions).map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
        <section className="detail-panel detail-panel--rules">
          <h2>Broadcast rules</h2>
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
          <p className="detail-state">{event.registrationOpen ? "REGISTRATION OPEN" : "REGISTRATION CLOSED"}</p>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-action">Login to register</Link>
          )}
        </section>
      </div>

      <section className="detail-announcements detail-announcements--signal">
        <h2>Signal updates</h2>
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
