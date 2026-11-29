"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { EVENT_DATE, TAGLINE } from "@/lib/home-content";

export function HomeHero() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-item]", {
          opacity: 0,
          y: 36,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
        });
        gsap.to(".hero-object", {
          rotate: 10,
          y: -12,
          duration: 4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
      return () => media.revert();
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section ref={rootRef} data-section="hero" className="landing-hero mx-auto max-w-7xl" aria-labelledby="home-hero-title">
      <div className="hero-object" aria-hidden="true">
        <span className="hero-ring" />
        <span className="hero-ring" />
        <span className="hero-ring" />
      </div>
      <div className="relative max-w-4xl">
        <p data-hero-item className="mb-6 text-sm font-semibold uppercase tracking-[0.28em] text-accent-highlight">
          {TAGLINE}
        </p>
        <h1 id="home-hero-title" data-hero-item className="text-6xl font-black leading-[0.9] tracking-[-0.06em] md:text-8xl">
          TECH <span className="text-accent-highlight">LITERACY</span> DAY
        </h1>
        <p data-hero-item className="mt-6 text-xl font-semibold text-text-primary md:text-2xl">
          {EVENT_DATE}
        </p>
        <p data-hero-item className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary md:text-lg">
          One day of code, quizzes, typing, design and innovation. Explore the events, register and compete.
        </p>
        <div data-hero-item className="mt-10 flex flex-wrap gap-4">
          <Link href="/register" className="rounded-full bg-accent px-6 py-3 text-sm font-bold text-white hover:bg-accent-highlight hover:text-background">
            Register Now
          </Link>
          <Link href="/events" className="rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-text-primary hover:border-accent-highlight hover:text-accent-highlight">
            Explore Events
          </Link>
        </div>
      </div>
    </section>
  );
}
