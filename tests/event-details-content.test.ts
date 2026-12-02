import assert from "node:assert/strict";
import test from "node:test";

const CANONICAL_SLUGS = [
  "bug-hunt",
  "code-rush",
  "codequest",
  "keyboard-ninjas",
  "lackathon",
  "tech-quiz-arena",
  "ui-battle",
];

const REQUIRED_PHRASES: Record<string, string[]> = {
  "bug-hunt": ["30-minute", "sample cases", "hidden cases"],
  "code-rush": ["30-minute", "sample tests", "hidden test cases"],
  codequest: ["station-based treasure hunt", "one active investigator", "will be announced"],
  "keyboard-ninjas": ["effective WPM", "Accuracy"],
  lackathon: ["one day before", "teams of 2–4", "30-minute presentation"],
  "tech-quiz-arena": ["multiple-choice", "one overall session timer"],
  "ui-battle": ["surprise design brief", "manually"],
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

test("keyboard ninjas rules state the implemented tie-break", async () => {
  const { eventDetailsContent } = await import("../lib/event-details-content");
  const text = JSON.stringify(eventDetailsContent["keyboard-ninjas"]);

  assert.match(text, /earlier completion/i);
  assert.doesNotMatch(text, /higher accuracy used as a tie-breaker/i);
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

test("codequest copy does not publish unconfirmed operational details", async () => {
  const { eventDetailsContent } = await import("../lib/event-details-content");
  const sections = eventDetailsContent.codequest;

  assert.doesNotMatch(
    JSON.stringify(sections),
    /team of 3|3–4|\bTBA\b|fixed scoring/i,
  );
  for (const section of sections) {
    assert.doesNotMatch(
      JSON.stringify(section),
      /reporting time[^.]{0,80}\d{1,2}:\d{2}\b/i,
      `${section.heading} publishes a reporting clock time`,
    );
  }
});
