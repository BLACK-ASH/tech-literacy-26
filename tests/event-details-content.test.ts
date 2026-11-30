import assert from "node:assert/strict";
import test from "node:test";

const CANONICAL_SLUGS = [
  "bug-hunt",
  "code-rush",
  "keyboard-ninjas",
  "lackathon",
  "tech-quiz-arena",
  "ui-battle",
];

const REQUIRED_PHRASES: Record<string, string[]> = {
  "bug-hunt": ["independent debugging challenges", "Monaco Editor", "Judge0 CE"],
  "code-rush": ["built-in code editor", "Monaco Editor", "Judge0 CE"],
  "keyboard-ninjas": ["same passages in the same order", "Words per minute (WPM)"],
  lackathon: ["problem statement one day before", "teams of 2–4", "30-minute presentation"],
  "tech-quiz-arena": ["Multiple-choice questions (MCQs) only", "one overall session timer"],
  "ui-battle": ["surprise design brief", "30 minutes", "manually"],
};

test("event details content covers every canonical slug with ordered sections", async () => {
  const { eventDetailsContent } = await import("../lib/event-details-content");

  assert.deepEqual(Object.keys(eventDetailsContent).sort(), CANONICAL_SLUGS);

  for (const slug of CANONICAL_SLUGS) {
    const sections = eventDetailsContent[slug as keyof typeof eventDetailsContent];
    assert.ok(sections.length >= 4, `${slug} has too few sections`);
    for (const section of sections) {
      assert.ok(section.heading.length > 0, `${slug} has an empty heading`);
      const itemCount =
        (section.paragraphs?.length ?? 0) +
        (section.steps?.length ?? 0) +
        (section.bullets?.length ?? 0);
      assert.ok(itemCount > 0, `${slug} section ${section.heading} has no content`);
    }
    const text = JSON.stringify(sections);
    for (const phrase of REQUIRED_PHRASES[slug]) {
      assert.ok(text.includes(phrase), `${slug} is missing documented detail: ${phrase}`);
    }
  }
});

test("event details content has no placeholders or invented fixed scoring values", async () => {
  const { eventDetailsContent } = await import("../lib/event-details-content");
  const text = JSON.stringify(eventDetailsContent);

  assert.doesNotMatch(text, /TODO|TBD|placeholder|coming soon/i);
  assert.doesNotMatch(text, /\b\d+\s*points\b/i);
  assert.doesNotMatch(text, /\b\d+%/);
  assert.doesNotMatch(text, /\bOrganizer preparation\b/);
  assert.doesNotMatch(text, /\bThe event host creates the session\b/);
});
