"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type ScopedMotionSetup = (media: gsap.MatchMedia) => void;

export function useScopedMotion<T extends HTMLElement>(
  ref: RefObject<T | null>,
  setup: ScopedMotionSetup,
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
      setupRef.current(media);
      return () => media.revert();
    }, element);

    return () => context.revert();
  }, [ref]);
}
