export const APP_LOCK_STORAGE_KEY = "showsignal:v1:app-lock";

/** Relock after the app has been in the background at least this long. */
export const BACKGROUND_LOCK_MS = 5 * 60 * 1000;

export type AppLockRecord = {
  enabledUserIds: string[];
  promptedUserIds: string[];
};

export const EMPTY_APP_LOCK: AppLockRecord = {
  enabledUserIds: [],
  promptedUserIds: [],
};

function uniqueIds(ids: readonly string[], userId: string) {
  const next = ids.filter((id) => id && id !== userId);
  next.push(userId);
  return next;
}

export function parseAppLockRecord(raw: string | null): AppLockRecord {
  if (!raw) {
    return { ...EMPTY_APP_LOCK, enabledUserIds: [], promptedUserIds: [] };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<AppLockRecord>;
    const enabledUserIds = Array.isArray(parsed.enabledUserIds)
      ? parsed.enabledUserIds.filter((id): id is string => typeof id === "string" && id.length > 0)
      : [];
    const promptedUserIds = Array.isArray(parsed.promptedUserIds)
      ? parsed.promptedUserIds.filter((id): id is string => typeof id === "string" && id.length > 0)
      : [];
    return { enabledUserIds, promptedUserIds };
  } catch {
    return { ...EMPTY_APP_LOCK, enabledUserIds: [], promptedUserIds: [] };
  }
}

export function isAppLockEnabled(record: AppLockRecord, userId: string | null | undefined) {
  return Boolean(userId) && record.enabledUserIds.includes(userId ?? "");
}

export function wasAppLockPrompted(record: AppLockRecord, userId: string | null | undefined) {
  return Boolean(userId) && record.promptedUserIds.includes(userId ?? "");
}

export function enableAppLock(record: AppLockRecord, userId: string): AppLockRecord {
  return {
    enabledUserIds: uniqueIds(record.enabledUserIds, userId),
    promptedUserIds: uniqueIds(record.promptedUserIds, userId),
  };
}

export function disableAppLock(record: AppLockRecord, userId: string): AppLockRecord {
  return {
    enabledUserIds: record.enabledUserIds.filter((id) => id !== userId),
    promptedUserIds: record.promptedUserIds,
  };
}

export function markAppLockPrompted(record: AppLockRecord, userId: string): AppLockRecord {
  return {
    enabledUserIds: record.enabledUserIds,
    promptedUserIds: uniqueIds(record.promptedUserIds, userId),
  };
}

export function shouldRequireAppLock(input: {
  signedIn: boolean;
  enabled: boolean;
  biometricsAvailable: boolean;
}) {
  return input.signedIn && input.enabled && input.biometricsAvailable;
}

export function shouldOfferAppLock(input: {
  signedIn: boolean;
  biometricsAvailable: boolean;
  enabled: boolean;
  prompted: boolean;
}) {
  return (
    input.signedIn &&
    input.biometricsAvailable &&
    !input.enabled &&
    !input.prompted
  );
}

export function shouldLockAfterBackground(
  backgroundedAt: number | null,
  now: number,
  timeoutMs = BACKGROUND_LOCK_MS,
) {
  if (backgroundedAt == null) {
    return false;
  }
  return now - backgroundedAt >= timeoutMs;
}
