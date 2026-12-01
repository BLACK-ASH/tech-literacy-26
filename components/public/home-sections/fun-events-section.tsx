import { HomeReveal } from "@/components/public/home-reveal";
import {
  FUN_EVENTS_BODY,
  FUN_EVENTS_EYEBROW,
  FUN_EVENTS_HEADLINE,
  FUN_EVENTS_NUDGE,
} from "@/lib/home-content";

export function FunEventsSection() {
  return (
    <section
      data-section="fun-events"
      className="landing-section"
      aria-labelledby="fun-events-title"
    >
      <HomeReveal className="intro-grid">
        <p data-home-reveal-item className="intro-rule">{FUN_EVENTS_EYEBROW}</p>
        <h2 data-home-reveal-item id="fun-events-title" className="intro-lead">
          {FUN_EVENTS_HEADLINE}
        </h2>
        <div data-home-reveal-item className="intro-note">
          <span className="intro-note__mark" aria-hidden="true">DROP IN</span>
          <p>{FUN_EVENTS_BODY}</p>
          <p>{FUN_EVENTS_NUDGE}</p>
        </div>
      </HomeReveal>
    </section>
  );
}
