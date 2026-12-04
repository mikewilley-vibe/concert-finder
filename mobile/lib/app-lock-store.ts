import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  APP_LOCK_STORAGE_KEY,
  parseAppLockRecord,
  type AppLockRecord,
} from "./app-lock";

export async function loadAppLockRecord(): Promise<AppLockRecord> {
  const raw = await AsyncStorage.getItem(APP_LOCK_STORAGE_KEY);
  return parseAppLockRecord(raw);
}

export async function saveAppLockRecord(record: AppLockRecord) {
  await AsyncStorage.setItem(APP_LOCK_STORAGE_KEY, JSON.stringify(record));
}
