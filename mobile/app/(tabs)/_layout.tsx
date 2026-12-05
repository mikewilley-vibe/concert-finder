import { SymbolView, type AndroidSymbol } from "expo-symbols";
import { router, Tabs } from "expo-router";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  type ColorValue,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SFSymbol } from "sf-symbols-typescript";

import { colors, fonts } from "@/constants/theme";
import { fontScaleCap, iconSizeForFontScale, tabBarContentHeight } from "@/lib/text-scale";

function TabIcon({
  ios,
  android,
  color,
}: {
  ios: SFSymbol;
  android: AndroidSymbol;
  color: ColorValue;
}) {
  const { fontScale } = useWindowDimensions();
  return (
    <SymbolView
      name={{ ios, android, web: android }}
      tintColor={color}
      size={iconSizeForFontScale(fontScale)}
    />
  );
}

function TabLabel({
  color,
  children,
}: {
  color: ColorValue;
  children: string;
}) {
  return (
    <Text
      maxFontSizeMultiplier={fontScaleCap("tab")}
      numberOfLines={2}
      style={{
        color,
        fontFamily: fonts.medium,
        fontSize: 11,
        lineHeight: 14,
        textAlign: "center",
      }}
    >
      {children}
    </Text>
  );
}

function HeaderTitle({
  children,
  tintColor,
}: {
  children: string;
  tintColor?: ColorValue;
}) {
  return (
    <Text
      maxFontSizeMultiplier={fontScaleCap("nav")}
      numberOfLines={2}
      style={{
        color: tintColor,
        fontFamily: fonts.display,
        fontSize: 17,
        lineHeight: 22,
        textAlign: "center",
      }}
    >
      {children}
    </Text>
  );
}

export default function TabLayout() {
  const { fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tabBarHeight = tabBarContentHeight(fontScale) + insets.bottom;
  const gear = iconSizeForFontScale(fontScale);
  const settingsSize = Math.max(44, gear + 16);

  return (
    <Tabs
      screenListeners={{
        tabPress: () => {
          Keyboard.dismiss();
        },
      }}
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerTitle: ({ children, tintColor }) => (
          <HeaderTitle tintColor={tintColor}>{String(children)}</HeaderTitle>
        ),
        headerShadowVisible: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.mute,
        tabBarLabel: ({ color, children }) => (
          <TabLabel color={color}>{String(children)}</TabLabel>
        ),
        tabBarStyle: {
          backgroundColor: colors.panel,
          borderTopColor: colors.line,
          height: tabBarHeight,
        },
        sceneStyle: { backgroundColor: colors.background },
        headerRight: () => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile and settings"
            hitSlop={8}
            onPress={() => router.push("/profile")}
            style={({ pressed }) => [
              styles.settings,
              { width: settingsSize, height: settingsSize, borderRadius: settingsSize / 2 },
              pressed && styles.settingsPressed,
            ]}
          >
            <TabIcon
              ios="gearshape"
              android="settings"
              color={colors.foreground}
            />
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Discover",
          tabBarIcon: ({ color }) => (
            <TabIcon ios="magnifyingglass" android="search" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="artists"
        options={{
          title: "Artists",
          tabBarIcon: ({ color }) => (
            <TabIcon ios="music.note" android="person" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="venues"
        options={{
          title: "Venues",
          tabBarIcon: ({ color }) => (
            <TabIcon ios="building.2" android="home" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "Find artists & venues",
          href: null,
          tabBarIcon: ({ color }) => (
            <TabIcon ios="magnifyingglass" android="search" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Locked",
          tabBarIcon: ({ color }) => (
            <TabIcon ios="bookmark" android="bookmark" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          href: null,
          headerRight: () => null,
          tabBarIcon: ({ color }) => (
            <TabIcon ios="person" android="person" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  settings: {
    width: 44,
    height: 44,
    marginRight: 8,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsPressed: {
    backgroundColor: colors.panelHover,
  },
});
