import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import axe from "axe-core";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));
const base = "http://extensions.test/Browser-extensions-manager-ui/";
let browser;

before(async () => {
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
});

const button = (page, name) => page.getByRole("button", { name, exact: true });
const toggle = (page, name) => page.getByRole("switch", { name, exact: true });
const focused = (locator) => locator.evaluate((el) => document.activeElement === el);

async function open(t, options = {}, { failData = false } = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  t.after(() => page.close());
  // Serve production assets at their GitHub Pages base without an external server.
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const relative = new URL(url).pathname.slice(new URL(base).pathname.length);
    const path = resolve(dist, relative || "index.html");
    if (!path.startsWith(resolve(dist) + sep) || !existsSync(path)) return route.fulfill({ status: 404 });
    if (failData && relative === "data.json") return route.fulfill({ status: 500 });
    return route.fulfill({ path });
  });
  await page.goto(base);
  if (!failData) await toggle(page, "DevLens").waitFor();
  return page;
}

test("keyboard users can switch themes, filter, remove and toggle with visible focus", async (t) => {
  const page = await open(t);
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "Switch to light theme")));
  await page.keyboard.press("Space");
  assert.ok(await focused(button(page, "Switch to dark theme")));
  assert.equal(await page.locator("body").evaluate((el) => el.classList.contains("dark")), false);
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "All")));
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "Active")));
  await page.keyboard.press("Enter");
  assert.equal(await button(page, "Active").getAttribute("aria-pressed"), "true");
  assert.equal(await button(page, "All").getAttribute("aria-pressed"), "false");
  assert.equal(await page.getByRole("switch").count(), 8);
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "Inactive")));
  await page.keyboard.press("Tab");
  const remove = button(page, "Remove DevLens");
  assert.ok(await focused(remove));
  assert.equal(await remove.evaluate((el) => getComputedStyle(el).outlineStyle), "solid");
  await page.keyboard.press("Tab");
  assert.ok(await focused(toggle(page, "DevLens")));
  assert.equal(await toggle(page, "DevLens").evaluate((el) => getComputedStyle(el.nextElementSibling).outlineStyle), "solid");
  await page.keyboard.press("Space");
  assert.ok(await focused(toggle(page, "StyleSpy")));
  assert.equal(await page.getByRole("switch").count(), 7);
  assert.match(await page.getByRole("status").textContent(), /DevLens deactivated.*7 active extensions shown/);
});

test("removing cards restores focus to next, previous or selected filter", async (t) => {
  const page = await open(t);
  await button(page, "Remove DevLens").focus();
  await page.keyboard.press("Enter");
  assert.ok(await focused(button(page, "Remove StyleSpy")));
  assert.match(await page.getByRole("status").textContent(), /DevLens removed.*11 extensions shown/);
  await button(page, "Inactive").click();
  await button(page, "Remove DOM Snapshot").focus();
  await page.keyboard.press("Enter");
  assert.ok(await focused(button(page, "Remove GridGuides")));
  for (const name of ["GridGuides", "ViewportBuddy", "SpeedBoost"]) {
    await button(page, `Remove ${name}`).focus();
    await page.keyboard.press("Enter");
  }
  assert.ok(await focused(button(page, "Inactive")));
  assert.equal(await page.getByRole("switch").count(), 0);
  assert.match(await page.getByRole("status").textContent(), /0 inactive extensions shown/);
  assert.ok(await page.getByText("No inactive extensions to display.").isVisible());
});

test("toggling in All preserves focus and updates state; filters reflect changes", async (t) => {
  const page = await open(t);
  await toggle(page, "DevLens").focus();
  await page.keyboard.press("Space");
  assert.ok(await focused(toggle(page, "DevLens")));
  assert.equal(await toggle(page, "DevLens").isChecked(), false);
  await button(page, "Inactive").click();
  assert.equal(await page.getByRole("switch").count(), 5);
  assert.ok(await toggle(page, "DevLens").isVisible());
  await button(page, "Active").click();
  assert.equal(await page.getByRole("switch").count(), 7);
  assert.equal(await toggle(page, "DevLens").count(), 0);
});

test("load failures provide an accessible status message", async (t) => {
  const page = await open(t, {}, { failData: true });
  await page.getByText("Unable to load extensions. Please refresh the page to try again.", { exact: true }).last().waitFor();
  assert.match(await page.getByRole("status").textContent(), /Unable to load extensions/);
  assert.equal(await page.getByRole("switch").count(), 0);
});

test("responsive layout has no horizontal overflow and all images load", async (t) => {
  const page = await open(t);
  for (const width of [320, 375, 568, 768, 1024, 1200, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    assert.ok(dimensions.content <= dimensions.viewport, `Horizontal overflow at ${width}px`);
  }
  const images = await page.locator("img").evaluateAll((items) => items.every((img) => img.complete && img.naturalWidth > 0));
  assert.ok(images);
  assert.equal(await page.getByRole("main").count(), 1);
  assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
  assert.equal(await page.getByRole("heading", { level: 2 }).count(), 12);
});

test("switches, selected filters and focus remain discernible in forced colors", async (t) => {
  const page = await open(t, { forcedColors: "active", reducedMotion: "reduce" });
  const control = toggle(page, "DevLens");
  await control.focus();
  const before = await control.evaluate((el) => ({
    bg: getComputedStyle(el.nextElementSibling).backgroundColor,
    outline: getComputedStyle(el.nextElementSibling).outlineStyle,
    transition: getComputedStyle(el.nextElementSibling).transitionDuration,
  }));
  await page.keyboard.press("Space");
  const after = await control.evaluate((el) => getComputedStyle(el.nextElementSibling).backgroundColor);
  assert.notEqual(before.bg, after);
  assert.equal(before.outline, "solid");
  assert.equal(before.transition, "0s");
  const backgrounds = await Promise.all(["All", "Active"].map((name) => button(page, name).evaluate((el) => getComputedStyle(el).backgroundColor)));
  assert.notEqual(backgrounds[0], backgrounds[1]);
});

test("axe scans both themes and filters against WCAG A/AA rules", async (t) => {
  const page = await open(t);
  await page.addScriptTag({ content: axe.source });
  for (const theme of ["dark", "light"]) {
    if (theme === "light") await button(page, "Switch to light theme").click();
    for (const filter of ["All", "Active", "Inactive"]) {
      await button(page, filter).click();
      const { violations } = await page.evaluate(() => window.axe.run({
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      }));
      assert.deepEqual(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) })), [], `${theme} / ${filter}`);
    }
  }
});
