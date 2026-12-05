import assert from "node:assert/strict";
import test from "node:test";

import {
  fontScaleCap,
  isLargeText,
  LARGE_TEXT_SCALE,
  tabBarContentHeight,
} from "../mobile/lib/text-scale.ts";

test("default text keeps the current layout and accessibility sizes stack", () => {
  assert.equal(LARGE_TEXT_SCALE, 1.3);
  assert.equal(isLargeText(1), false);
  assert.equal(isLargeText(1.2), false);
  assert.equal(isLargeText(1.3), true);
  assert.equal(isLargeText(3.1), true);
});

test("body text is not capped and dialogs stay readable", () => {
  assert.equal(fontScaleCap("body"), undefined);
  assert.equal(fontScaleCap("dialog"), 1.8);
  assert.ok((fontScaleCap("dialog") ?? 0) >= 1.5);
  assert.ok((fontScaleCap("dialog") ?? 0) <= 2);
  assert.equal(fontScaleCap("nav"), 1.5);
  assert.ok((fontScaleCap("tab") ?? 0) > 1);
});

test("the tab bar stays the same at default size and grows for larger text", () => {
  assert.equal(tabBarContentHeight(1), 50);
  assert.ok(tabBarContentHeight(1.2) > tabBarContentHeight(1));
  assert.ok(tabBarContentHeight(3.1) > tabBarContentHeight(1.3));
});
