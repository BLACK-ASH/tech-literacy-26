"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { featuredEvents, scheduleRows, type HomeEvent } from "@/lib/home-content";

gsap.registerPlugin(ScrollTrigger);

const SHOWCASE_COPY: Record<string, string> = {
  "code-rush": "Think fast. Write code. Beat the clock.",
  "bug-hunt": "Find the problem. Fix the code. Prove your skills.",
  "tech-quiz-arena": "Test your technical knowledge under pressure.",
  "keyboard-ninjas": "Speed, precision and accuracy. Every keystroke counts.",
};

export function HomeFeatured({ events }: { events: HomeEvent[] }) {
  const featured = featuredEvents(events);
  const rows = scheduleRows(featured);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray<HTMLElement>("[data-featured-panel]", stage);
        if (panels.length < 2) return;
        gsap.set(panels.slice(1), { opacity: 0.18, y: 40 });
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * panels.length}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        panels.slice(1).forEach((panel, index) => {
          timeline
            .to(panels[index], { opacity: 0.18, y: -40, duration: 0.6 }, index)
            .to(panel, { opacity: 1, y: 0, duration: 0.6 }, index)
            .to(panel.querySelector("[data-featured-visual]"), { rotate: 12, scale: 1.08, duration: 0.6 }, index);
        });
      });
      return () => media.revert();
    }, section);

    return () => {
      ScrollTrigger.getAll()
        .filter((trigger) => trigger.trigger instanceof Element && stage.contains(trigger.trigger))
        .forEach((trigger) => trigger.kill());
      context.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="featured" data-section="featured" data-pinned="true" className="landing-section" aria-labelledby="featured-title">
      <div ref={stageRef} className="mx-auto flex min-h-svh max-w-7xl items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent-highlight">Featured events</p>
          <h2 id="featured-title" className="mt-3 text-4xl font-black tracking-[-0.05em] md:text-6xl">
            Built for the arena.
          </h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {rows.map((row, index) => (
              <article key={row.slug} data-featured-panel className="rounded-3xl border border-white/10 bg-background-secondary/80 p-8">
                <div data-featured-visual aria-hidden="true" className="relative mb-6 h-24 w-24">
                  <span className="hero-ring" />
                  <span className="hero-ring" />
                  <span className="hero-ring" />
                </div>
                <p className="font-mono text-xs text-accent-highlight">
                  {String(index + 1).padStart(2, "0")} · {row.meta.split(" · ")[1]}
                </p>
                <h3 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">{row.name}</h3>
                <p className="mt-3 text-text-secondary">{SHOWCASE_COPY[row.slug] ?? row.duration}</p>
                <p className="mt-2 text-sm text-text-secondary">{row.meta} · {row.duration}</p>
                <Link href={`/events/${row.slug}`} className="mt-6 inline-block rounded-full border border-white/25 px-5 py-2 text-sm font-semibold hover:border-accent-highlight hover:text-accent-highlight">
                  View Details
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
