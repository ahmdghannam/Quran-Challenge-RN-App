import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createMaterialTopTabNavigator, type MaterialTopTabBarProps } from "@react-navigation/material-top-tabs";
import { useEffect, useLayoutEffect, useState } from "react";
import { AppState } from "react-native";
import { RootStackParamList, HomeTabParamList } from "./types";
import { HomeBottomNav, homeTabRouteNames, type HomeTab } from "../components/HomeBottomNav";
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
const Tabs = createMaterialTopTabNavigator<HomeTabParamList>();

const routeToHomeTab: Record<string, HomeTab> = {
  Home: "home",
  GameModes: "games",
  Scheduling: "schedule",
  History: "history",
};

function HomeTabsBar({ state, navigation, position }: MaterialTopTabBarProps) {
  const { t } = useAppPreferences();
  const routeTab = routeToHomeTab[state.routes[state.index]?.name] ?? "home";
  const [activeTab, setActiveTab] = useState(routeTab);

  useLayoutEffect(() => setActiveTab(routeTab), [routeTab]);

  return (
    <HomeBottomNav
      activeTab={activeTab}
      position={position}
      labels={{
        home: t("home.tabHome"),
        games: t("home.tabGames"),
        schedule: t("home.schedule"),
        history: t("home.history"),
      }}
      onTabPress={(tab) => {
        setActiveTab(tab);
        navigation.jumpTo(homeTabRouteNames[tab]);
      }}
    />
  );
}

function HomeTabsNavigator() {
  return (
    <Tabs.Navigator
      tabBarPosition="bottom"
      tabBar={(props) => <HomeTabsBar {...props} />}
      screenOptions={{
        swipeEnabled: true,
        animationEnabled: false,
        sceneStyle: { flex: 1 },
      }}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="GameModes" component={GameModesScreen} />
      <Tabs.Screen name="Scheduling" component={SchedulingScreen} />
      <Tabs.Screen name="History" component={HistoryScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const { colors, themeMode } = useAppPreferences();

  useEffect(() => {
    const sync = () => {
      void (async () => {
        try {
          const cfg = await loadChallengeConfig();
          await applyChallengeNotificationSchedule(cfg);
        } catch (error) {
          console.error("Failed to sync challenge notifications", error);
        }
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
      initialRouteName="MainTabs"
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
      <Stack.Screen name="MainTabs" component={HomeTabsNavigator} options={{ animation: "none" }} />
      <Stack.Screen name="ScheduledSetup" component={ScheduledSetupScreen} />
      <Stack.Screen name="RandomSetup" component={RandomSetupScreen} />
      <Stack.Screen name="SessionSetup" component={SessionSetupScreen} />
      <Stack.Screen name="Challenge" component={ChallengeScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="WordRecall" component={WordRecallScreen} />
      <Stack.Screen name="CompetitionSetup" component={CompetitionSetupScreen} />
      <Stack.Screen name="CompetitionPlay" component={CompetitionPlayScreen} />
    </Stack.Navigator>
  );
}
