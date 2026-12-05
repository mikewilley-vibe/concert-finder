import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/constants/theme";
import { useFontScale } from "@/lib/use-font-scale";
import { Body, Eyebrow, Strong } from "./Typography";

export function ListRow({
  title,
  subtitle,
  kicker,
  badge,
  onPress,
  accessibilityLabel,
  trailing,
}: {
  title: string;
  subtitle?: string;
  kicker?: string;
  badge?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  trailing?: ReactNode;
}) {
  const { isLargeText } = useFontScale();
  const copy = (
    <View style={styles.copy}>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeLabel}>{badge}</Text>
        </View>
      ) : null}
      {kicker ? <Eyebrow>{kicker}</Eyebrow> : null}
      <Strong>{title}</Strong>
      {subtitle ? <Body style={styles.subtitle}>{subtitle}</Body> : null}
    </View>
  );

  return (
    <View style={[styles.row, isLargeText && styles.rowStacked]}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? title}
          onPress={onPress}
          style={({ pressed }) => [
            styles.main,
            isLargeText && styles.mainStacked,
            pressed && styles.pressed,
          ]}
        >
          {copy}
        </Pressable>
      ) : (
        <View style={[styles.main, isLargeText && styles.mainStacked]}>{copy}</View>
      )}
      {trailing ? (
        <View style={[styles.trailing, isLargeText && styles.trailingStacked]}>
          {trailing}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 12,
  },
  main: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: "60%",
    justifyContent: "center",
    minHeight: 44,
    minWidth: 0,
  },
  rowStacked: {
    flexDirection: "column",
  },
  mainStacked: {
    flexBasis: "auto",
    width: "100%",
  },
  trailing: {
    flexShrink: 1,
    maxWidth: "100%",
  },
  trailingStacked: {
    alignSelf: "stretch",
    width: "100%",
  },
  pressed: {
    backgroundColor: colors.panelHover,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    backgroundColor: "#252b1e",
    borderWidth: 1,
    borderColor: "#667637",
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeLabel: {
    color: colors.accent,
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
});
