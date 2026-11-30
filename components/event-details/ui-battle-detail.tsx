"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { EventRegistration } from "@/components/event-registration";
import { UiBattleArt } from "@/components/public/event-art/ui-battle-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { EventFact } from "@/components/event-details/event-fact";
import { EventDetailSections } from "./event-detail-sections";
import { EventRoster } from "./event-roster";
import { eventDetailsContent } from "@/lib/event-details-content";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import { formatDuration } from "@/lib/home-content";
import type { EventDetailData } from "@/lib/event-page-data";

export function UiBattleDetail({ data }: { data: EventDetailData }) {
  const { event, authenticated, registered, announcements, registeredPlayers } = data;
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
        scrollTrigger: { trigger: root, start: "top 78%", toggleActions: "play none none none" },
      });
      gsap.from(root.querySelectorAll(".art-handles circle"), {
        scale: 0,
        transformOrigin: "center",
        duration: 0.5,
        stagger: 0.1,
        ease: "back.out(2)",
        scrollTrigger: { trigger: root, start: "top 60%", toggleActions: "play none none none" },
      });
    });
  });

  return (
    <main
      ref={rootRef}
      data-detail="ui-battle"
      className="event-detail event-detail--brief"
      style={eventAccentStyle(design)}
    >
      <Link href="/events" className="detail-back-link">← Back to events</Link>
      <header className="detail-hero--brief">
        <div data-reveal className="brief-masthead">
          <span>{design.number} / DESIGN BRIEF</span>
          <span>{event.category}</span>
        </div>
        <h1 data-reveal>{event.name}</h1>
        <p data-reveal className="detail-tagline">{design.tagline}</p>
        <UiBattleArt variant="detail" />
      </header>

      <div className="detail-content">
        <div className="detail-fact-strip detail-fact-strip--summary">
          <EventFact label="Duration" value={formatDuration(event.durationMinutes)} />
          <EventFact label="Entry" value={event.participationType} />
          <EventFact label="Format" value={event.mode} />
        </div>
        <EventDetailSections sections={eventDetailsContent[event.slug] ?? []} />
        <section className="detail-panel detail-panel--actions">
          <p className="detail-section-label">Entry status</p>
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
