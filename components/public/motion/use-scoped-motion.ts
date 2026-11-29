"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type ScopedMotionSetup<T extends HTMLElement = HTMLElement> = (
  media: gsap.MatchMedia,
  element: T,
) => void;

export function useScopedMotion<T extends HTMLElement>(
  ref: RefObject<T | null>,
  setup: ScopedMotionSetup<T>,
) {
  const setupRef = useRef(setup);

  useEffect(() => {
    setupRef.current = setup;
  }, [setup]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      setupRef.current(media, element);
      return () => media.revert();
    }, element);

    return () => context.revert();
  }, [ref]);
}
