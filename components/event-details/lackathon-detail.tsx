"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { EventRegistration } from "@/components/event-registration";
import { LackathonArt } from "@/components/public/event-art/lackathon-art";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { EventFact, instructionSteps } from "@/components/event-details/event-fact";
import { eventAccentStyle, getEventDesign } from "@/lib/event-design";
import type { EventDetailData } from "@/lib/event-page-data";
import { formatDuration } from "@/lib/home-content";

export function LackathonDetail({ data }: { data: EventDetailData }) {
  const rootRef = useRef<HTMLElement>(null);
  const design = getEventDesign("lackathon")!;
  const { event, authenticated, registered, announcements } = data;
  const teamEvent = event.participationType.toLowerCase().includes("team");

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.querySelectorAll("[data-reveal]"), {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.09,
        ease: "power2.out",
        scrollTrigger: { trigger: root, start: "top 75%", once: true },
      });
      gsap.fromTo(
        root.querySelectorAll(".art-blueprint path"),
        { strokeDashoffset: 520 },
        {
          strokeDashoffset: 0,
          duration: 1.4,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 70%", once: true },
        },
      );
    });
  });

  return (
    <main ref={rootRef} data-detail="lackathon" className="event-detail event-detail--blueprint" style={eventAccentStyle(design)}>
      <header className="detail-hero--blueprint">
        <div className="detail-hero__copy">
          <p data-reveal className="detail-kicker">06 / BUILD LOG — {event.category}</p>
          <h1 data-reveal className="detail-title">{event.name}</h1>
          <p data-reveal className="detail-tagline">{design.tagline}</p>
          <p data-reveal className="detail-description">{event.description}</p>
          <div className="detail-facts detail-facts--blueprint">
            <EventFact label="Timeline" value={formatDuration(event.durationMinutes)} />
            <EventFact label="Team" value={event.participationType} />
            <EventFact label="Format" value={event.mode} />
          </div>
        </div>
        <LackathonArt variant="detail" />
      </header>

      <div className="detail-grid--blueprint">
        <section data-reveal className="detail-panel detail-panel--build">
          <p className="detail-panel__eyebrow">Build sequence</p>
          <h2>From brief to demo</h2>
          <ol className="detail-steps">
            {instructionSteps(event.instructions).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {teamEvent && (
            <Link href="/dashboard/teams" className="detail-link">Manage your team →</Link>
          )}
        </section>

        <section data-reveal className="detail-panel detail-panel--constraints">
          <p className="detail-panel__eyebrow">Judging constraints</p>
          <h2>Rules of the build</h2>
          <p>{event.rules}</p>
          {event.prepDescription && (
            <p className="detail-highlight">{event.prepDescription}</p>
          )}
          {event.scheduleStart && (
            <p className="detail-meta">
              Scheduled {new Date(event.scheduleStart).toLocaleString("en-GB")}
              {event.scheduleEnd ? ` — ${new Date(event.scheduleEnd).toLocaleString("en-GB")}` : ""}
            </p>
          )}
          {event.venue && <p className="detail-meta">Venue {event.venue}</p>}
        </section>

        <section data-reveal className="detail-panel detail-panel--handoff">
          <p className="detail-panel__eyebrow">Registration</p>
          <h2>Claim your slot</h2>
          <p className="detail-state">{event.registrationOpen ? "Registration open" : "Registration closed"}</p>
          {authenticated ? (
            <EventRegistration eventId={event.id} registered={registered} />
          ) : (
            <Link href="/login" className="detail-login">Login to register</Link>
          )}
        </section>
      </div>

      <section className="detail-announcements detail-announcements--blueprint">
        <p className="detail-panel__eyebrow">Build updates</p>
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
