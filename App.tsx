import { useEffect } from "react";
import { StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Notifications from "expo-notifications";
import { PaperProvider } from "react-native-paper";
import * as NavigationBar from "expo-navigation-bar";
import * as SystemUI from "expo-system-ui";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { linking } from "./src/navigation/linking";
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
    const chrome = colors.surface;
    void SystemUI.setBackgroundColorAsync(chrome);
    void NavigationBar.setBackgroundColorAsync(chrome);
    void NavigationBar.setButtonStyleAsync(themeMode === "dark" ? "light" : "dark");
  }, [colors.surface, themeMode]);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <NavigationContainer theme={appTheme} linking={linking}>
          <StatusBar
            barStyle={themeMode === "dark" ? "light-content" : "dark-content"}
            backgroundColor={colors.surface}
            translucent={false}
          />
          <RootNavigator />
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
