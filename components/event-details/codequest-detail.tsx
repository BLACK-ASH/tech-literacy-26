"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { EventRegistration } from "@/components/event-registration";
import { CodequestArt } from "@/components/public/event-art/codequest-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { EventFact } from "@/components/event-details/event-fact";
import { EventDetailSections } from "./event-detail-sections";
import { EventRoster } from "./event-roster";
import { eventDetailsContent } from "@/lib/event-details-content";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import type { EventDetailData } from "@/lib/event-page-data";
import { formatEventDuration } from "@/lib/home-content";

export function CodequestDetail({ data }: { data: EventDetailData }) {
  const rootRef = useRef<HTMLElement>(null);
  const design = getEventDesign("codequest")!;
  const { event, authenticated, registered, announcements, registeredPlayers } = data;
  const teamEvent = event.participationType.toLowerCase().includes("team");

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.09,
        ease: "power2.out",
        scrollTrigger: { trigger: root, start: "top 75%", toggleActions: "play none none none" },
      });
      gsap.fromTo(
        root.querySelectorAll(".art-chip--codequest"),
        { scale: 0.8, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: "power2.out",
          scrollTrigger: { trigger: root, start: "top 70%", toggleActions: "play none none none" },
        },
      );
    });
  });

  return (
    <main ref={rootRef} data-detail="codequest" className="event-detail event-detail--case" style={eventAccentStyle(design)}>
      <Link href="/events" className="detail-back-link">← Back to events</Link>
      <header className="detail-hero detail-hero--case">
        <div className="case-stamp" data-reveal>CASE {design.number}</div>
        <div className="case-summary">
          <p data-reveal className="detail-kicker">{event.category} / INVESTIGATION FILE</p>
          <h1 data-reveal className="detail-title detail-title--mono">{event.name}</h1>
          <p data-reveal className="detail-tagline">{design.tagline}</p>
          <p data-reveal className="detail-description">{event.description}</p>
          <div data-reveal className="detail-fact-strip detail-fact-strip--summary">
            <EventFact label="Expected time" value={formatEventDuration(event)} />
            <EventFact label="Team" value={event.participationType} />
            <EventFact label="Format" value={event.mode} />
          </div>
        </div>
        <CodequestArt variant="detail" />
      </header>

      <div className="detail-content">
        <EventDetailSections sections={eventDetailsContent[event.slug] ?? []} />
        <section className="detail-panel detail-panel--actions">
          <p className="detail-panel__eyebrow">Registration</p>
          <h2>Join the relay</h2>
          <p className="detail-state">{event.registrationOpen ? "Registration open" : "Registration closed"}</p>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-login">Login to register</Link>
          )}
          {teamEvent && (
            <Link href="/dashboard/teams" className="detail-link">Manage your team →</Link>
          )}
        </section>
        <EventRoster players={registeredPlayers} />
      </div>

      <section className="detail-announcements">
        <p className="detail-panel__eyebrow">Investigation updates</p>
        <h2>Field reports</h2>
        {announcements.length > 0 ? (
          <ul>
            {announcements.map((item) => (
              <li key={item.id}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <time dateTime={item.publishedAt}>{new Date(item.publishedAt).toLocaleDateString("en-GB")}</time>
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
