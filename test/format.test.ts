import test from "node:test";
import assert from "node:assert/strict";
import { buildPrefix, DEFAULTS } from "../src/format.ts";

const d = new Date(2025, 9, 12, 13, 24, 5); // 12 Oct 2025 13:24:05
const s = { ...DEFAULTS, locale: "en-US" };

test("journal default is time only", () => assert.equal(buildPrefix(d, true, s), "13:24 "));
test("other page default is date + time", () => assert.equal(buildPrefix(d, false, s), "12/10/2025 13:24 "));
test("custom separator + bold", () =>
  assert.equal(buildPrefix(d, true, { ...s, separator: " - ", textStyle: "bold" }), "**13:24** - "));
test("italic wraps timestamp only", () =>
  assert.equal(buildPrefix(d, true, { ...s, textStyle: "italic" }), "*13:24* "));
test("long date preset", () =>
  assert.equal(buildPrefix(d, false, { ...s, otherFormat: "{dateLong} [at] h:mm a", dateStyle: "long" }), "October 12, 2025 at 1:24 pm "));
test("{date} follows style", () =>
  assert.equal(buildPrefix(d, false, { ...s, otherFormat: "{date}", dateStyle: "long" }), "October 12, 2025 "));

import { hasPrefix, insertPrefix } from "../src/format.ts";
test("hasPrefix detects generated stamps", () => {
  assert.ok(hasPrefix("13:24 hi", true, s));
  assert.ok(!hasPrefix("hi 13:24", true, s));
  assert.ok(hasPrefix("12/10/2025 13:24 hi", false, s));
  assert.ok(hasPrefix("**13:24** hi", true, { ...s, textStyle: "bold" }));
  assert.ok(hasPrefix("October 12, 2025 at 1:24 pm x", false, { ...s, otherFormat: "{dateLong} [at] h:mm a" }));
});
test("insertPrefix respects task markers", () => {
  assert.equal(insertPrefix("TODO buy milk", "13:24 "), "TODO 13:24 buy milk");
  assert.equal(insertPrefix("## Title", "13:24 "), "## 13:24 Title");
  assert.equal(insertPrefix("plain", "13:24 "), "13:24 plain");
});
