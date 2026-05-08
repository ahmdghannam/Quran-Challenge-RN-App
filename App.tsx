import { useEffect, useState } from "react";
import { Platform, StatusBar, StyleSheet, Text, View } from "react-native";
import type { InitialState } from "@react-navigation/native";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { isEdgeToEdge } from "react-native-is-edge-to-edge";
import * as Notifications from "expo-notifications";
import { PaperProvider } from "react-native-paper";
import * as NavigationBar from "expo-navigation-bar";
import * as SystemUI from "expo-system-ui";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { linking } from "./src/navigation/linking";
import { navigationRef } from "./src/navigation/navigationRef";
import { NotificationResponseBridge } from "./src/navigation/NotificationResponseBridge";
import { registerForPushNotificationsAsync } from "./src/services/notificationService";
import { OnboardingPanel } from "./src/screens/OnboardingScreen";
import { hydrateStorage, loadOnboardingComplete, setOnboardingComplete } from "./src/services/storageService";
import { AppPreferencesProvider, useAppPreferences } from "./src/state/appPreferences";
import { createAppTheme, createPaperTheme } from "./src/theme/theme";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function App() {
  return (
    <AppPreferencesProvider>
      <AppContent />
    </AppPreferencesProvider>
  );
}

type AppBootstrap = "loading" | "onboarding" | "main";

function AppContent() {
  const { themeMode, colors, direction, t } = useAppPreferences();
  const appTheme = createAppTheme(themeMode);
  const paperTheme = createPaperTheme(themeMode);
  const [bootstrap, setBootstrap] = useState<AppBootstrap>("loading");

  const mainInitialState: InitialState = {
    routes: [{ name: "Home" }],
    index: 0,
  };

  useEffect(() => {
    void (async () => {
      try {
        await hydrateStorage();
        setBootstrap((await loadOnboardingComplete()) ? "main" : "onboarding");
      } catch {
        setBootstrap("onboarding");
      }
    })();
  }, []);

  useEffect(() => {
    void registerForPushNotificationsAsync();
  }, []);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync("transparent");

    if (Platform.OS === "android") {
      void NavigationBar.setButtonStyleAsync(themeMode === "dark" ? "light" : "dark");
      if (!isEdgeToEdge()) {
        void NavigationBar.setBackgroundColorAsync(colors.surface);
      }
    }
  }, [colors.surface, themeMode]);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <View style={[styles.appRoot, { direction }]}>
          <StatusBar
            translucent
            backgroundColor="transparent"
            barStyle={themeMode === "dark" ? "light-content" : "dark-content"}
          />
          {bootstrap === "loading" ? (
            <View style={styles.loadingShell}>
              <Text style={[styles.loadingTitle, { color: colors.textPrimary }]}>{t("onboarding.appName")}</Text>
              <Text style={[styles.loadingBody, { color: colors.textSecondary }]}>{t("app.loading")}</Text>
            </View>
          ) : bootstrap === "onboarding" ? (
            <OnboardingPanel
              onContinue={async () => {
                await setOnboardingComplete();
                setBootstrap("main");
              }}
            />
          ) : (
            <NavigationContainer
              ref={navigationRef}
              theme={appTheme}
              linking={linking}
              initialState={mainInitialState}
            >
              <NotificationResponseBridge />
              <RootNavigator />
            </NavigationContainer>
          )}
        </View>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
  },
  loadingShell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  loadingBody: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    textAlign: "center",
  },
});
