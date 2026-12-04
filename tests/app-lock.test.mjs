import assert from "node:assert/strict";
import test from "node:test";

import {
  BACKGROUND_LOCK_MS,
  disableAppLock,
  enableAppLock,
  EMPTY_APP_LOCK,
  isAppLockEnabled,
  markAppLockPrompted,
  parseAppLockRecord,
  shouldLockAfterBackground,
  shouldOfferAppLock,
  shouldRequireAppLock,
  wasAppLockPrompted,
} from "../mobile/lib/app-lock.ts";

test("app lock ignores bad stored data", () => {
  assert.deepEqual(parseAppLockRecord(null), EMPTY_APP_LOCK);
  assert.deepEqual(parseAppLockRecord("not-json"), EMPTY_APP_LOCK);
  assert.deepEqual(parseAppLockRecord("{}"), EMPTY_APP_LOCK);
});

test("app lock enable, prompt, and disable stay per account", () => {
  const enabled = enableAppLock(EMPTY_APP_LOCK, "user-a");
  assert.equal(isAppLockEnabled(enabled, "user-a"), true);
  assert.equal(wasAppLockPrompted(enabled, "user-a"), true);
  assert.equal(isAppLockEnabled(enabled, "user-b"), false);

  const both = enableAppLock(enabled, "user-b");
  const disabled = disableAppLock(both, "user-a");
  assert.equal(isAppLockEnabled(disabled, "user-a"), false);
  assert.equal(isAppLockEnabled(disabled, "user-b"), true);
  assert.equal(wasAppLockPrompted(disabled, "user-a"), true);

  const prompted = markAppLockPrompted(EMPTY_APP_LOCK, "user-a");
  assert.equal(isAppLockEnabled(prompted, "user-a"), false);
  assert.equal(wasAppLockPrompted(prompted, "user-a"), true);
});

test("Face ID is required only for a signed-in account that turned it on", () => {
  assert.equal(
    shouldRequireAppLock({
      signedIn: true,
      enabled: true,
      biometricsAvailable: true,
    }),
    true,
  );
  assert.equal(
    shouldRequireAppLock({
      signedIn: true,
      enabled: true,
      biometricsAvailable: false,
    }),
    false,
  );
  assert.equal(
    shouldRequireAppLock({
      signedIn: false,
      enabled: true,
      biometricsAvailable: true,
    }),
    false,
  );
  assert.equal(
    shouldRequireAppLock({
      signedIn: true,
      enabled: false,
      biometricsAvailable: true,
    }),
    false,
  );
});

test("the Face ID offer shows once, only when the device can use it", () => {
  assert.equal(
    shouldOfferAppLock({
      signedIn: true,
      biometricsAvailable: true,
      enabled: false,
      prompted: false,
    }),
    true,
  );
  assert.equal(
    shouldOfferAppLock({
      signedIn: true,
      biometricsAvailable: true,
      enabled: false,
      prompted: true,
    }),
    false,
  );
  assert.equal(
    shouldOfferAppLock({
      signedIn: true,
      biometricsAvailable: false,
      enabled: false,
      prompted: false,
    }),
    false,
  );
  assert.equal(
    shouldOfferAppLock({
      signedIn: false,
      biometricsAvailable: true,
      enabled: false,
      prompted: false,
    }),
    false,
  );
});

test("returning from the background locks only after the timeout", () => {
  const now = 1_000_000;
  assert.equal(shouldLockAfterBackground(null, now), false);
  assert.equal(
    shouldLockAfterBackground(now - BACKGROUND_LOCK_MS + 1, now),
    false,
  );
  assert.equal(shouldLockAfterBackground(now - BACKGROUND_LOCK_MS, now), true);
  assert.equal(
    shouldLockAfterBackground(now - BACKGROUND_LOCK_MS - 1, now),
    true,
  );
});
