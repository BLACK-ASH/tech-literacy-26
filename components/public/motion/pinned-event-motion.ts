"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScopedMotion } from "./use-scoped-motion";

// Each event section pins, and the animation starts as the pin engages.
export function usePinnedEventMotion<T extends HTMLElement>(
  build: (timeline: gsap.core.Timeline, root: T) => void,
) {
  const rootRef = useRef<T>(null);

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ paused: true });
      const inner = root.querySelector(".event-world__inner");
      if (inner) {
        timeline.fromTo(inner, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.35 }, 0);
      }
      build(timeline, root);
      if (inner) {
        timeline.to(inner, { opacity: 0.75, y: -32, duration: 0.25 });
      }

      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "+=100%",
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => timeline.restart(),
        onEnterBack: () => timeline.restart(),
      });
    });
  });

  return rootRef;
}
