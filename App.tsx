import { useEffect } from "react";
import { Platform, StatusBar } from "react-native";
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

function AppContent() {
  const { themeMode, colors } = useAppPreferences();
  const appTheme = createAppTheme(themeMode);
  const paperTheme = createPaperTheme(themeMode);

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
        <NavigationContainer ref={navigationRef} theme={appTheme} linking={linking}>
          <NotificationResponseBridge />
          <StatusBar
            translucent
            backgroundColor="transparent"
            barStyle={themeMode === "dark" ? "light-content" : "dark-content"}
          />
          <RootNavigator />
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
