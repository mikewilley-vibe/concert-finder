import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors } from "@/constants/theme";
import { useFontScale } from "@/lib/use-font-scale";
import { Body } from "./Typography";

export function LoadingBlock({ label }: { label: string }) {
  const { isLargeText } = useFontScale();
  return (
    <View
      style={[styles.row, isLargeText && styles.rowStacked]}
      accessibilityLabel={label}
      accessibilityRole="progressbar"
    >
      <ActivityIndicator color={colors.accent} />
      <Body style={styles.label}>{label}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
    minHeight: 44,
  },
  rowStacked: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  label: {
    flexShrink: 1,
  },
});
