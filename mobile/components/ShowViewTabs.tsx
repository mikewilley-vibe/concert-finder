import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/constants/theme";
import { useFontScale } from "@/lib/use-font-scale";
import {
  FAVORITE_SHOW_VIEWS,
  type FavoriteShowView,
} from "@/lib/favorite-show-views";

export function ShowViewTabs({
  selected,
  onSelect,
}: {
  selected: FavoriteShowView;
  onSelect: (view: FavoriteShowView) => void;
}) {
  const { isLargeText } = useFontScale();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Show time range"
      style={[styles.frame, isLargeText && styles.frameStacked]}
    >
      {FAVORITE_SHOW_VIEWS.map((item) => {
        const active = selected === item.id;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${item.label} shows`}
            onPress={() => onSelect(item.id)}
            style={({ pressed }) => [
              styles.tab,
              isLargeText && styles.tabStacked,
              active && styles.activeTab,
              pressed && styles.pressedTab,
            ]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    minHeight: 48,
    padding: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  frameStacked: {
    flexDirection: "column",
  },
  tab: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: "40%",
    minHeight: 40,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  tabStacked: {
    flexBasis: "auto",
    width: "100%",
  },
  activeTab: {
    backgroundColor: colors.accent,
  },
  pressedTab: {
    opacity: 0.78,
  },
  label: {
    color: colors.mute,
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 18,
    textAlign: "center",
  },
  activeLabel: {
    color: colors.onAccent,
  },
});
