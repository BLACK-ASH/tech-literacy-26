"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useScopedMotion } from "./use-scoped-motion";

// Each event section pins, and the animation starts as the pin engages.
export function usePinnedEventMotion<T extends HTMLElement>() {
  const rootRef = useRef<T>(null);

  useScopedMotion(rootRef, (media, root) => {
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=100%",
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          toggleActions: "restart none restart reset",
        },
      });
      const inner = root.querySelector(".event-world__inner");
      if (inner) {
        timeline.fromTo(inner, { opacity: 0.7, y: 48 }, { opacity: 1, y: 0, duration: 0.35 }, 0);
      }
      const copy = root.querySelectorAll(".event-world__copy > *");
      if (copy.length) {
        timeline.from(copy, { y: 24, stagger: 0.06, duration: 0.35 }, 0);
      }
      const art = root.querySelector(".event-art");
      if (art) {
        timeline.fromTo(art, { x: 64 }, { x: 0, duration: 0.5 }, 0);
      }
      if (inner) {
        timeline.to(inner, { opacity: 0.75, y: -32, duration: 0.25 });
      }
    });
  });

  return rootRef;
}
