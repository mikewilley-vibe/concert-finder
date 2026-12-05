import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { useAppLock } from "@/components/AppLockGate";
import { Button } from "@/components/Button";
import { Body, Strong } from "@/components/Typography";
import { colors } from "@/constants/theme";
import { fontScaleCap } from "@/lib/text-scale";

export function FaceUnlockSetting() {
  const lock = useAppLock();
  const [notice, setNotice] = useState<string | null>(null);

  if (!lock.available) {
    return null;
  }

  const name = lock.methodLabel;
  const cap = fontScaleCap("dialog");

  return (
    <View style={styles.card}>
      <Strong maxFontSizeMultiplier={cap}>{name} unlock</Strong>
      <Body maxFontSizeMultiplier={cap}>
        {lock.enabled
          ? `ShowSignal asks for ${name} when you open it, and after it has been in the background for a few minutes. Your device passcode still works as a backup.`
          : `Turn on ${name} to keep this account signed in and unlock ShowSignal without typing your password.`}
      </Body>
      <Button
        label={
          lock.busy
            ? "Waiting…"
            : lock.enabled
              ? `Turn off ${name}`
              : `Turn on ${name}`
        }
        variant={lock.enabled ? "secondary" : "action"}
        disabled={lock.busy}
        fullWidth
        accessibilityLabel={
          lock.enabled ? `Turn off ${name} unlock` : `Turn on ${name} unlock`
        }
        onPress={() => {
          void (async () => {
            setNotice(null);
            const message = await lock.setEnabled(!lock.enabled);
            setNotice(message);
          })();
        }}
      />
      {notice ? <Body maxFontSizeMultiplier={cap}>{notice}</Body> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    padding: 16,
  },
});
