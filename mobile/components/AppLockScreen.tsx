import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { Field, PasswordField } from "@/components/Field";
import { Body, Eyebrow, Title } from "@/components/Typography";
import { colors } from "@/constants/theme";
import { signInMessage, verifiedEmail } from "@/lib/account";
import { signInWithEmailPassword } from "@/lib/auth";
import { promptBiometricUnlock, type BiometricSupport } from "@/lib/biometrics";
import { getSupabaseClient } from "@/lib/supabase";

export function AppLockScreen({
  methodLabel,
  biometricsAvailable,
  onUnlocked,
}: {
  methodLabel: BiometricSupport["label"];
  biometricsAvailable: boolean;
  onUnlocked: () => void;
}) {
  const { user } = useAuth();
  const accountEmail = verifiedEmail(user) ?? user?.email ?? "";
  const [passwordMode, setPasswordMode] = useState(!biometricsAvailable);
  const [email, setEmail] = useState(accountEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const onUnlockedRef = useRef(onUnlocked);
  const unlockLabel =
    methodLabel === "biometrics" ? "Unlock" : `Unlock with ${methodLabel}`;

  useEffect(() => {
    onUnlockedRef.current = onUnlocked;
  }, [onUnlocked]);

  useEffect(() => {
    if (!biometricsAvailable || passwordMode) {
      return;
    }
    let cancelled = false;
    void (async () => {
      const result = await promptBiometricUnlock(methodLabel);
      if (cancelled) {
        return;
      }
      if (result.success) {
        onUnlockedRef.current();
        return;
      }
      if (
        result.error === "not_available" ||
        result.error === "not_enrolled" ||
        result.error === "passcode_not_set"
      ) {
        setPasswordMode(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [biometricsAvailable, methodLabel, passwordMode]);

  async function onPassword() {
    const nextEmail = email.trim().toLowerCase();
    if (!nextEmail || !password) {
      setError("Enter the email and password for your account.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      await signInWithEmailPassword(getSupabaseClient(), nextEmail, password);
      setPassword("");
      onUnlocked();
    } catch (signInError) {
      setError(signInMessage(signInError));
    } finally {
      setPending(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.copy}>
        <Eyebrow>ShowSignal</Eyebrow>
        <Title>Locked</Title>
        <Body>
          {biometricsAvailable
            ? `Use ${methodLabel} to continue. If that fails, you can use your device passcode, or sign in with your password.`
            : "Biometrics are not available on this device right now. Sign in with your password to continue."}
        </Body>
      </View>
      {passwordMode ? (
        <View style={styles.form}>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="username"
            textContentType="username"
          />
          <PasswordField
            label="Password"
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!pending) void onPassword();
            }}
          />
          {error ? <Body>{error}</Body> : null}
          <Button
            label={pending ? "Signing in…" : "Sign in with password"}
            disabled={pending}
            onPress={() => {
              void onPassword();
            }}
          />
          {biometricsAvailable ? (
            <Button
              label={unlockLabel}
              variant="secondary"
              disabled={pending}
              onPress={() => {
                setPasswordMode(false);
                setError(null);
              }}
            />
          ) : null}
        </View>
      ) : (
        <View style={styles.form}>
          {error ? <Body>{error}</Body> : null}
          <Button
            label={unlockLabel}
            onPress={() => {
              void (async () => {
                const result = await promptBiometricUnlock(methodLabel);
                if (result.success) {
                  onUnlocked();
                  return;
                }
                if (
                  result.error === "not_available" ||
                  result.error === "not_enrolled" ||
                  result.error === "passcode_not_set"
                ) {
                  setPasswordMode(true);
                }
              })();
            }}
          />
          <Button
            label="Sign in with password instead"
            variant="secondary"
            onPress={() => {
              setPasswordMode(true);
              setError(null);
            }}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingBottom: 24,
    justifyContent: "center",
    gap: 28,
  },
  copy: {
    gap: 10,
  },
  form: {
    gap: 12,
  },
});
