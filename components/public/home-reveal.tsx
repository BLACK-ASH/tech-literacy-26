"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function HomeReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(element, {
          opacity: 0,
          y: 32,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 85%", once: true },
        });
        gsap.utils.toArray<HTMLElement>("[data-home-reveal-item]").forEach((item, index) => {
          gsap.from(item, {
            opacity: 0,
            y: 24,
            duration: 0.6,
            delay: index * 0.05,
            ease: "power2.out",
            scrollTrigger: { trigger: item, start: "top 90%", once: true },
          });
        });
      });
      return () => media.revert();
    }, element);

    return () => context.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
