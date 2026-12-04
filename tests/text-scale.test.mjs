import assert from "node:assert/strict";
import test from "node:test";

import {
  fontScaleCap,
  tabBarContentHeight,
} from "../mobile/lib/text-scale.ts";

test("body text is not capped and chrome text scales only partway", () => {
  assert.equal(fontScaleCap("body"), undefined);
  assert.equal(fontScaleCap("tab"), 1.3);
  assert.equal(fontScaleCap("nav"), 1.5);
  assert.ok((fontScaleCap("tab") ?? 0) > 1);
});

test("the tab bar grows with text size and stops at the tab cap", () => {
  assert.equal(tabBarContentHeight(1), 50);
  assert.ok(tabBarContentHeight(1.2) > tabBarContentHeight(1));
  assert.equal(tabBarContentHeight(3), tabBarContentHeight(1.3));
});
