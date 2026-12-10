import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { AppState } from "react-native";
import { RootStackParamList } from "./types";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { GameModesScreen } from "../screens/GameModesScreen";
import { SchedulingScreen } from "../screens/SchedulingScreen";
import { ScheduledSetupScreen } from "../screens/ScheduledSetupScreen";
import { RandomSetupScreen } from "../screens/RandomSetupScreen";
import { ChallengeScreen } from "../screens/ChallengeScreen";
import { HistoryScreen } from "../screens/HistoryScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { WordRecallScreen } from "../screens/WordRecallScreen";
import { CompetitionSetupScreen } from "../screens/CompetitionSetupScreen";
import { CompetitionPlayScreen } from "../screens/CompetitionPlayScreen";
import { SessionSetupScreen } from "../screens/SessionSetupScreen";
import { applyChallengeNotificationSchedule } from "../services/notificationService";
import { loadChallengeConfig } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { colors, themeMode } = useAppPreferences();

  useEffect(() => {
    const sync = () => {
      void (async () => {
        const cfg = await loadChallengeConfig();
        await applyChallengeNotificationSchedule(cfg);
      })();
    };
    sync();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        sync();
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        contentStyle: { backgroundColor: colors.background },
        statusBarTranslucent: true,
        statusBarBackgroundColor: "transparent",
        statusBarStyle: themeMode === "dark" ? "light" : "dark",
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ route }) => ({ animation: route.params?.tabAnimation ?? "slide_from_right" })}
      />
      <Stack.Screen
        name="GameModes"
        component={GameModesScreen}
        options={({ route }) => ({ animation: route.params?.tabAnimation ?? "slide_from_right" })}
      />
      <Stack.Screen
        name="Scheduling"
        component={SchedulingScreen}
        options={({ route }) => ({ animation: route.params?.tabAnimation ?? "slide_from_right" })}
      />
      <Stack.Screen name="ScheduledSetup" component={ScheduledSetupScreen} />
      <Stack.Screen name="RandomSetup" component={RandomSetupScreen} />
      <Stack.Screen name="SessionSetup" component={SessionSetupScreen} />
      <Stack.Screen name="Challenge" component={ChallengeScreen} />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={({ route }) => ({ animation: route.params?.tabAnimation ?? "slide_from_right" })}
      />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="WordRecall" component={WordRecallScreen} />
      <Stack.Screen name="CompetitionSetup" component={CompetitionSetupScreen} />
      <Stack.Screen name="CompetitionPlay" component={CompetitionPlayScreen} />
    </Stack.Navigator>
  );
}
