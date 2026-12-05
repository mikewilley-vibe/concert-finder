import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Body, Title } from "@/components/Typography";
import { colors } from "@/constants/theme";
import { fontScaleCap } from "@/lib/text-scale";

export function DialogSheet({
  eyebrow,
  title,
  body,
  children,
  footer,
  fill = false,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  children?: ReactNode;
  footer: ReactNode;
  fill?: boolean;
}) {
  const cap = fontScaleCap("dialog");

  return (
    <SafeAreaView
      style={[styles.screen, fill ? styles.fill : styles.sheet]}
      edges={["top", "bottom", "left", "right"]}
    >
      <KeyboardAvoidingView
        style={styles.avoid}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.copy}>
            {eyebrow ? (
              <Body maxFontSizeMultiplier={cap} style={styles.eyebrow}>
                {eyebrow}
              </Body>
            ) : null}
            <Title maxFontSizeMultiplier={cap}>{title}</Title>
            {body ? <Body maxFontSizeMultiplier={cap}>{body}</Body> : null}
            {children}
          </View>
          <View style={styles.footer}>{footer}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
  },
  fill: {
    backgroundColor: colors.background,
  },
  sheet: {
    backgroundColor: "rgba(0, 0, 0, 0.72)",
  },
  avoid: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 20,
  },
  copy: {
    flexGrow: 1,
    gap: 12,
  },
  eyebrow: {
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  footer: {
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
});
