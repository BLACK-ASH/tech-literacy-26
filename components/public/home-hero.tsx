"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useScopedMotion } from "@/components/public/motion/use-scoped-motion";
import { EVENT_DATE, TAGLINE } from "@/lib/home-content";

export function HomeHero() {
  const rootRef = useRef<HTMLElement>(null);

  useScopedMotion(rootRef, (media) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-hero-item]", {
        opacity: 0,
        y: 40,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
      });
      gsap.fromTo(
        ".hero-scan",
        { y: "-20%", opacity: 0 },
        { y: "120%", opacity: 1, duration: 3.6, repeat: -1, ease: "sine.inOut" },
      );
      gsap.to(".hero-wordmark", {
        y: -24,
        rotate: -3,
        duration: 6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });
  });

  return (
    <section ref={rootRef} data-section="hero" className="landing-hero hero-frame" aria-labelledby="home-hero-title">
      <span className="hero-wordmark" data-hero-token aria-hidden="true">TLD.</span>
      <span className="hero-scan" aria-hidden="true" />
      <div className="hero-content">
        <p data-hero-item className="hero-kicker">{TAGLINE}</p>
        <h1 data-hero-item id="home-hero-title" className="hero-title">
          TECH<br />LITERACY<br /><span>DAY</span>
        </h1>
        <p data-hero-item className="hero-date">{EVENT_DATE}</p>
        <p data-hero-item className="hero-copy">
          Six challenges across code, debugging, knowledge, typing, design and innovation. One place to explore them all.
        </p>
        <div data-hero-item className="hero-actions">
          <Link href="/register" className="hero-cta">Register Now <span aria-hidden="true">→</span></Link>
          <Link href="/events" className="hero-cta hero-cta--ghost">Explore Events</Link>
        </div>
      </div>
      <div className="hero-rail" aria-hidden="true"><span>SCROLL / DISCOVER</span><span className="hero-rail__line" /></div>
    </section>
  );
}
