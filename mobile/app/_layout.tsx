import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
} from "@expo-google-fonts/outfit";
import {
  Syne_500Medium,
  Syne_600SemiBold,
  Syne_700Bold,
} from "@expo-google-fonts/syne";
import { useFonts } from "expo-font";
import { DarkTheme, Stack, ThemeProvider, router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Text, type ColorValue } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import "react-native-reanimated";

import { AppLockGate } from "@/components/AppLockGate";
import { AuthProvider } from "@/components/AuthProvider";
import { colors, fonts } from "@/constants/theme";
import { fontScaleCap } from "@/lib/text-scale";
import { FollowBridge } from "@/hooks/useFollows";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.foreground,
    border: colors.line,
    notification: colors.accent,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Syne_500Medium,
    Syne_600SemiBold,
    Syne_700Bold,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <AuthProvider>
        <FollowBridge />
        <AppLockGate>
        <KeyboardProvider preload={false}>
          <PushNotificationBridge />
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.foreground,
              headerTitle: ({ children, tintColor }) => (
                <StackHeaderTitle tintColor={tintColor}>
                  {String(children)}
                </StackHeaderTitle>
              ),
              headerShadowVisible: false,
              headerBackTitle: "Back",
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="auth/callback"
              options={{ title: "Confirming", headerBackTitle: "Back" }}
            />
            <Stack.Screen name="concert/[id]" options={{ title: "Concert" }} />
            <Stack.Screen name="artist/[id]" options={{ title: "Artist" }} />
            <Stack.Screen name="venue/[id]" options={{ title: "Venue" }} />
            <Stack.Screen name="nearby" options={{ title: "Nearby this week" }} />
            <Stack.Screen
              name="your-artists"
              options={{ title: "Your artists" }}
            />
          </Stack>
        </KeyboardProvider>
        </AppLockGate>
      </AuthProvider>
    </ThemeProvider>
  );
}

function StackHeaderTitle({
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

function PushNotificationBridge() {
  useEffect(() => {
    let subscription: { remove: () => void } | undefined;
    void (async () => {
      try {
        const Notifications = await import("expo-notifications");
        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
          }),
        });
        subscription = Notifications.addNotificationResponseReceivedListener(
          () => {
            router.replace("/(tabs)");
          },
        );
      } catch {
        // Expo Go and web skip the native notifications module.
      }
    })();

    return () => {
      subscription?.remove();
    };
  }, []);

  return null;
}
