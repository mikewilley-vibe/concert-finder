import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { colors } from "@/constants/theme";
import { fontScaleCap } from "@/lib/text-scale";
import { Body, Strong } from "./Typography";

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  const cap = fontScaleCap("dialog");
  return (
    <View style={styles.card}>
      <Strong maxFontSizeMultiplier={cap}>{title}</Strong>
      <Body maxFontSizeMultiplier={cap}>{body}</Body>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 8,
  },
});
