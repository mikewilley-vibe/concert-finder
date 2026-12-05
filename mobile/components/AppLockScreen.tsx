import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/Button";
import { DialogSheet } from "@/components/DialogSheet";
import { Field, PasswordField } from "@/components/Field";
import { Body } from "@/components/Typography";
import { signInMessage, verifiedEmail } from "@/lib/account";
import { signInWithEmailPassword } from "@/lib/auth";
import { promptBiometricUnlock, type BiometricSupport } from "@/lib/biometrics";
import { fontScaleCap } from "@/lib/text-scale";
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
  const cap = fontScaleCap("dialog");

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

  const body = biometricsAvailable
    ? `Use ${methodLabel} to continue. If that fails, you can use your device passcode, or sign in with your password.`
    : "Biometrics are not available on this device right now. Sign in with your password to continue.";

  return (
    <DialogSheet
      fill
      eyebrow="ShowSignal"
      title="Locked"
      body={body}
      footer={
        passwordMode ? (
          <>
            {error ? <Body maxFontSizeMultiplier={cap}>{error}</Body> : null}
            <Button
              label={pending ? "Signing in…" : "Sign in with password"}
              disabled={pending}
              fullWidth
              onPress={() => {
                void onPassword();
              }}
            />
            {biometricsAvailable ? (
              <Button
                label={unlockLabel}
                variant="secondary"
                disabled={pending}
                fullWidth
                onPress={() => {
                  setPasswordMode(false);
                  setError(null);
                }}
              />
            ) : null}
          </>
        ) : (
          <>
            <Button
              label={unlockLabel}
              fullWidth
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
              fullWidth
              onPress={() => {
                setPasswordMode(true);
                setError(null);
              }}
            />
          </>
        )
      }
    >
      {passwordMode ? (
        <>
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
        </>
      ) : null}
    </DialogSheet>
  );
}
