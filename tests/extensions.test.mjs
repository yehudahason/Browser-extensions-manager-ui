import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { filterExtensions, removeExtension, toggleExtension } from "../src/lib/extensions.ts";

const extensions = JSON.parse(readFileSync(new URL("../public/data.json", import.meta.url), "utf8"));

test("all, active and inactive filters preserve data order", () => {
  assert.equal(filterExtensions(extensions, "all").length, 12);
  assert.equal(filterExtensions(extensions, "active").length, 8);
  assert.equal(filterExtensions(extensions, "inactive").length, 4);
  assert.deepEqual(
    filterExtensions(extensions, "inactive").map(({ name }) => name),
    ["SpeedBoost", "ViewportBuddy", "GridGuides", "DOM Snapshot"],
  );
});

test("toggling an extension changes only its active state without mutating data", () => {
  const result = toggleExtension(extensions, "DevLens");
  assert.equal(result[0].isActive, false);
  assert.equal(extensions[0].isActive, true);
  assert.equal(result[1], extensions[1]);
  assert.deepEqual(toggleExtension(result, "DevLens"), extensions);
});

test("removing an extension keeps the order and original data intact", () => {
  const result = removeExtension(extensions, "DevLens");
  assert.deepEqual(result, extensions.slice(1));
  assert.equal(extensions.length, 12);
  assert.deepEqual(removeExtension(result, "DevLens"), result);
});
