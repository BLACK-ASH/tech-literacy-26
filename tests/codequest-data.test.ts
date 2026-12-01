import assert from "node:assert/strict";
import test from "node:test";
import { CODEQUEST_DURATION_LABEL, formatEventDuration, scheduleRows } from "../lib/home-content";

test("codequest duration is an expectation, not a fixed clock time", () => {
  assert.equal(CODEQUEST_DURATION_LABEL, "Expected 30 min");
  assert.equal(formatEventDuration({ slug: "codequest", durationMinutes: 30 }), "Expected 30 min");
  assert.equal(formatEventDuration({ slug: "code-rush", durationMinutes: 30 }), "30 minutes");
  assert.equal(scheduleRows([{ name: "CODEQUEST — Tech Treasure Relay", slug: "codequest", durationMinutes: 30, mode: "Indoor treasure hunt — computer lab", participationType: "Teams" }])[0].duration, "Expected 30 min");
});
