import type { CSSProperties } from "react";

export type EventDesign = {
  slug: string;
  number: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  art: "code" | "bug" | "quiz" | "keyboard" | "ui" | "lackathon" | "codequest";
  detail: "terminal" | "investigation" | "signal" | "cascade" | "canvas" | "blueprint" | "relay";
};

export const EVENT_DESIGNS: EventDesign[] = [
  {
    slug: "code-rush",
    number: "01",
    tagline: "Think fast. Write code. Beat the clock.",
    accent: "#66E0FF",
    accentSoft: "rgb(102 224 255 / 14%)",
    art: "code",
    detail: "terminal",
  },
  {
    slug: "bug-hunt",
    number: "02",
    tagline: "Find the problem. Fix the code. Prove your skills.",
    accent: "#FF6B8A",
    accentSoft: "rgb(255 107 138 / 14%)",
    art: "bug",
    detail: "investigation",
  },
  {
    slug: "tech-quiz-arena",
    number: "03",
    tagline: "Test your technical knowledge under pressure.",
    accent: "#FFC857",
    accentSoft: "rgb(255 200 87 / 14%)",
    art: "quiz",
    detail: "signal",
  },
  {
    slug: "keyboard-ninjas",
    number: "04",
    tagline: "Speed, precision and accuracy. Every keystroke counts.",
    accent: "#4DE3C1",
    accentSoft: "rgb(77 227 193 / 14%)",
    art: "keyboard",
    detail: "cascade",
  },
  {
    slug: "ui-battle",
    number: "05",
    tagline: "Turn creativity into an interface.",
    accent: "#FF7AC6",
    accentSoft: "rgb(255 122 198 / 14%)",
    art: "ui",
    detail: "canvas",
  },
  {
    slug: "lackathon",
    number: "06",
    tagline: "Build an idea. Create a solution. Present your innovation.",
    accent: "#8FB8FF",
    accentSoft: "rgb(143 184 255 / 14%)",
    art: "lackathon",
    detail: "blueprint",
  },
  {
    slug: "codequest",
    number: "07",
    tagline: "Follow the clues. Crack the code. Pass the relay.",
    accent: "#C6A7FF",
    accentSoft: "rgb(198 167 255 / 14%)",
    art: "codequest",
    detail: "relay",
  },
];

export function getEventDesign(slug: string) {
  return EVENT_DESIGNS.find((design) => design.slug === slug);
}

export function eventAccentStyle(design: EventDesign): CSSProperties {
  return {
    "--event-accent": design.accent,
    "--event-accent-soft": design.accentSoft,
  } as CSSProperties;
}
