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
      <HomeReveal className="mx-auto max-w-4xl text-center">
        <p data-home-reveal-item className="text-accent-highlight font-bold tracking-[0.18em]">
          {FUN_EVENTS_EYEBROW}
        </p>
        <h2
          data-home-reveal-item
          id="fun-events-title"
          className="font-black tracking-[-0.05em]"
        >
          {FUN_EVENTS_HEADLINE}
        </h2>
        <p data-home-reveal-item className="text-text-secondary">{FUN_EVENTS_BODY}</p>
        <p data-home-reveal-item className="font-bold">{FUN_EVENTS_NUDGE}</p>
      </HomeReveal>
    </section>
  );
}
