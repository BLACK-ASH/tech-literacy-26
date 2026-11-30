import Link from "next/link";
import { BugHuntArt } from "@/components/public/event-art/bug-hunt-art";
import { CodequestArt } from "@/components/public/event-art/codequest-art";
import { CodeRushArt } from "@/components/public/event-art/code-rush-art";
import { KeyboardNinjasArt } from "@/components/public/event-art/keyboard-ninjas-art";
import { LackathonArt } from "@/components/public/event-art/lackathon-art";
import { QuizArenaArt } from "@/components/public/event-art/quiz-arena-art";
import { UiBattleArt } from "@/components/public/event-art/ui-battle-art";
import { EVENT_DESIGNS, eventAccentStyle } from "@/lib/event-design";
import { EVENT_DATE, TAGLINE, formatEventDuration, type HomeEvent } from "@/lib/home-content";

const ART: Record<string, typeof CodeRushArt> = {
  "code-rush": CodeRushArt,
  "bug-hunt": BugHuntArt,
  "tech-quiz-arena": QuizArenaArt,
  "keyboard-ninjas": KeyboardNinjasArt,
  "ui-battle": UiBattleArt,
  lackathon: LackathonArt,
  codequest: CodequestArt,
};

export function EventsIndex({ events }: { events: HomeEvent[] }) {
  const bySlug = new Map(events.map((event) => [event.slug, event]));

  return (
    <div className="events-index" data-page="events-index">
      <section className="events-index__hero" aria-labelledby="events-title">
        <p className="events-index__date">{EVENT_DATE}</p>
        <h1 id="events-title">EVENTS</h1>
        <p className="events-index__tagline">{TAGLINE}</p>
        <p className="events-index__note">Each event has its own detail page.</p>
        <div className="events-index__rail" aria-hidden="true">SEVEN CHALLENGES / ONE DAY</div>
      </section>

      <section className="events-index__program" aria-label="Event program">
        <div className="events-index__program-head">
          <p>THE PROGRAM</p>
          <p>01 — 07</p>
        </div>
        <ol className="events-index__list">
          {EVENT_DESIGNS.map((design) => {
            const event = bySlug.get(design.slug);
            if (!event) return null;
            const Art = ART[design.slug];

            return (
              <li
                key={design.slug}
                className={`events-index__row events-index__row--${design.slug}`}
                data-event-row={design.slug}
                data-accent={design.accent}
                style={eventAccentStyle(design)}
              >
                <span className="events-index__number" aria-hidden="true">{design.number}</span>
                <div className="events-index__art">
                  <Art variant="detail" />
                </div>
                <div className="events-index__body">
                  <p className="events-index__category">{event.category}</p>
                  <h2 className="events-index__name">{event.name}</h2>
                  <p className="events-index__description">{event.description}</p>
                  <div className="events-index__facts">
                    <span>{formatEventDuration(event)}</span>
                    <span>{event.participationType}</span>
                    <span>{event.mode}</span>
                  </div>
                </div>
                <Link className="events-index__link" href={`/events/${event.slug}`}>
                  View Details <span aria-hidden="true">↗</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
