import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const STYLE_PATH = "styles/app-stage.css";
const LAYOUT_PATH = "app/layout.tsx";

const STAGE_CONTRACT = [
  ".app-stage",
  ".app-stage--arena",
  ".app-stage--dashboard",
  ".app-stage--admin",
  ".app-stage__eyebrow",
  ".app-stage__title",
  ".app-stage__panel",
  ".app-stage__chip",
  ".app-stage__actions",
  ".app-stage__dialog",
  ".app-stage__art",
  "--stage-accent",
];

test("app stage stylesheet defines the authenticated surface contract", () => {
  assert.ok(existsSync(STYLE_PATH), `${STYLE_PATH} is missing`);
  const css = readFileSync(STYLE_PATH, "utf8");
  for (const token of STAGE_CONTRACT) {
    assert.ok(css.includes(token), `app stage is missing: ${token}`);
  }
});

test("app stage adds no decorative animation", () => {
  assert.ok(existsSync(STYLE_PATH), `${STYLE_PATH} is missing`);
  const css = readFileSync(STYLE_PATH, "utf8");
  assert.ok(!css.includes("animation:"), "app stage must not declare animation");
  assert.ok(!css.includes("@keyframes"), "app stage must not declare keyframes");
});

test("root layout loads app stage without moving the skip target", () => {
  const layout = readFileSync(LAYOUT_PATH, "utf8");
  assert.ok(layout.includes('import "@/styles/app-stage.css"'), "layout does not import app stage");
  assert.equal(
    layout.match(/id="main-content"/g)?.length ?? 0,
    1,
    "layout must own exactly one main-content id",
  );
});
