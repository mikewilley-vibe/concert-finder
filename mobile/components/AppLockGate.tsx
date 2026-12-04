import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, StyleSheet, View } from "react-native";

import { useAuth } from "@/components/AuthProvider";
import { AppLockScreen } from "@/components/AppLockScreen";
import { Button } from "@/components/Button";
import { Body, Title } from "@/components/Typography";
import { colors } from "@/constants/theme";
import {
  disableAppLock,
  enableAppLock,
  isAppLockEnabled,
  markAppLockPrompted,
  shouldLockAfterBackground,
  shouldOfferAppLock,
  shouldRequireAppLock,
  wasAppLockPrompted,
  type AppLockRecord,
} from "@/lib/app-lock";
import { loadAppLockRecord, saveAppLockRecord } from "@/lib/app-lock-store";
import { isPermanentUser } from "@/lib/auth";
import {
  promptBiometricUnlock,
  readBiometricSupport,
  type BiometricSupport,
} from "@/lib/biometrics";

type AppLockContextValue = {
  available: boolean;
  enabled: boolean;
  methodLabel: BiometricSupport["label"];
  busy: boolean;
  setEnabled: (next: boolean) => Promise<string | null>;
};

const AppLockContext = createContext<AppLockContextValue>({
  available: false,
  enabled: false,
  methodLabel: "biometrics",
  busy: false,
  setEnabled: async () => null,
});

export function useAppLock() {
  return useContext(AppLockContext);
}

export function AppLockGate({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const signedIn = isPermanentUser(user);
  const userId = signedIn ? user?.id ?? null : null;
  const [support, setSupport] = useState<BiometricSupport>({
    available: false,
    label: "biometrics",
  });
  const [record, setRecord] = useState<AppLockRecord | null>(null);
  const [unlockedUserId, setUnlockedUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [offerError, setOfferError] = useState<string | null>(null);
  const backgroundedAt = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [nextSupport, nextRecord] = await Promise.all([
        readBiometricSupport(),
        loadAppLockRecord(),
      ]);
      if (cancelled) {
        return;
      }
      setSupport(nextSupport);
      setRecord(nextRecord);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const enabled = isAppLockEnabled(record ?? { enabledUserIds: [], promptedUserIds: [] }, userId);
  const prompted = wasAppLockPrompted(
    record ?? { enabledUserIds: [], promptedUserIds: [] },
    userId,
  );
  const requireLock = shouldRequireAppLock({
    signedIn,
    enabled,
    biometricsAvailable: support.available,
  });
  const locked = requireLock && unlockedUserId !== userId;
  const offer =
    ready &&
    record !== null &&
    !locked &&
    shouldOfferAppLock({
      signedIn,
      biometricsAvailable: support.available,
      enabled,
      prompted,
    });

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "background") {
        backgroundedAt.current = Date.now();
        return;
      }
      if (next !== "active") {
        return;
      }
      if (shouldLockAfterBackground(backgroundedAt.current, Date.now())) {
        setUnlockedUserId(null);
      }
      backgroundedAt.current = null;
    });
    return () => subscription.remove();
  }, []);

  async function persist(next: AppLockRecord) {
    setRecord(next);
    await saveAppLockRecord(next);
  }

  function unlock() {
    setUnlockedUserId(userId);
    backgroundedAt.current = null;
  }

  async function setEnabled(next: boolean) {
    if (!userId || !record) {
      return "Sign in before changing this.";
    }
    setBusy(true);
    try {
      if (next) {
        const result = await promptBiometricUnlock(support.label);
        if (!result.success) {
          return `${support.label === "biometrics" ? "Biometrics" : support.label} was not confirmed.`;
        }
      }
      const updated = next
        ? enableAppLock(record, userId)
        : disableAppLock(record, userId);
      await persist(updated);
      setUnlockedUserId(userId);
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function dismissOffer() {
    if (!userId || !record) {
      return;
    }
    await persist(markAppLockPrompted(record, userId));
  }

  async function acceptOffer() {
    setOfferError(null);
    const message = await setEnabled(true);
    setOfferError(message);
  }

  const checkingSignedInUser = ready && signedIn && record === null;
  const value = {
    available: support.available && signedIn,
    enabled,
    methodLabel: support.label,
    busy,
    setEnabled,
  };

  return (
    <AppLockContext.Provider value={value}>
      <View style={styles.frame}>
        {children}
        {checkingSignedInUser ? <View style={styles.cover} /> : null}
        {locked ? (
          <AppLockScreen
            methodLabel={support.label}
            biometricsAvailable={support.available}
            onUnlocked={unlock}
          />
        ) : null}
        {offer && !locked ? (
          <View style={styles.offer}>
            <View style={styles.offerCard}>
              <Title>Unlock with {support.label}?</Title>
              <Body>
                ShowSignal can ask for {support.label} when you open the app,
                and fall back to your device passcode. Your account stays
                signed in on this device.
              </Body>
              {offerError ? <Body>{offerError}</Body> : null}
              <Button
                label={busy ? "Waiting…" : `Turn on ${support.label}`}
                disabled={busy}
                onPress={() => {
                  void acceptOffer();
                }}
              />
              <Button
                label="Not now"
                variant="secondary"
                disabled={busy}
                onPress={() => {
                  void dismissOffer();
                }}
              />
            </View>
          </View>
        ) : null}
      </View>
    </AppLockContext.Provider>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
  },
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
  },
  offer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    justifyContent: "center",
    padding: 24,
  },
  offerCard: {
    gap: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    padding: 20,
  },
});
