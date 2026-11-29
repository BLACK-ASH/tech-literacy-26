"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useScopedMotion } from "./use-scoped-motion";

// Each event section pins, plays on entry, and replays on the next visit.
export function usePinnedEventMotion<T extends HTMLElement>(
  build: (timeline: gsap.core.Timeline, root: T) => void,
) {
  const rootRef = useRef<T>(null);

  useScopedMotion(rootRef, (media) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const root = rootRef.current;
      if (!root) return;
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=100%",
          pin: true,
          toggleActions: "restart none restart reset",
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      const inner = root.querySelector(".event-world__inner");
      if (inner) {
        timeline.fromTo(inner, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.35 }, 0);
      }
      build(timeline, root);
      if (inner) {
        timeline.to(inner, { opacity: 0.75, y: -32, duration: 0.25 });
      }
    });
  });

  return rootRef;
}
