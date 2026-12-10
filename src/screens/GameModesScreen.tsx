import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppDialog } from "../components/AppDialog";
import { HomeBottomNav, type HomeTab } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { TabSwipeContainer } from "../components/TabSwipeContainer";
import type { RootStackParamList } from "../navigation/types";
import { getTabAnimation, type TabAnimation } from "../navigation/tabNavigation";
import { loadPinnedPracticeMode, savePinnedPracticeMode } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import type { PracticeMode } from "../types/challenge";

type Props = NativeStackScreenProps<RootStackParamList, "GameModes">;

export function GameModesScreen({ navigation }: Props) {
  const { colors, direction, isRtl, t } = useAppPreferences();
  const [pinnedMode, setPinnedMode] = useState<PracticeMode | null>(null);
  const [pinningMode, setPinningMode] = useState<PracticeMode | null>(null);
  const [pinErrorVisible, setPinErrorVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void loadPinnedPracticeMode().then(setPinnedMode);
    }, [])
  );

  const startMode = (mode: PracticeMode) => {
    switch (mode) {
      case "guessSurah":
        navigation.navigate("Challenge", { mode: "instant" });
        break;
      case "missingWord":
        navigation.navigate("WordRecall");
        break;
      case "session":
        navigation.navigate("SessionSetup");
        break;
      case "competition":
        navigation.navigate("CompetitionSetup");
        break;
    }
  };

  const togglePinnedMode = async (mode: PracticeMode) => {
    const nextMode = pinnedMode === mode ? null : mode;
    setPinningMode(mode);
    try {
      await savePinnedPracticeMode(nextMode);
      setPinnedMode(nextMode);
    } catch {
      setPinErrorVisible(true);
    } finally {
      setPinningMode(null);
    }
  };

  const navigateTab = (tab: HomeTab, tabAnimation: TabAnimation | "none") => {
    if (tab === "games") return;
    if (tab === "home") navigation.popTo("Home", { tabAnimation });
    if (tab === "schedule") navigation.popTo("Scheduling", { tabAnimation });
    if (tab === "history") navigation.popTo("History", { tabAnimation });
  };

  const modes: {
    id: PracticeMode;
    title: string;
    hint: string;
    icon: "book-open-page-variant" | "alphabetical-variant" | "format-list-numbered" | "trophy-outline";
  }[] = [
    {
      id: "guessSurah",
      title: t("home.playFab"),
      hint: t("home.quickPracticeDescription"),
      icon: "book-open-page-variant",
    },
    {
      id: "missingWord",
      title: t("home.wordRecall"),
      hint: t("home.wordRecallHint"),
      icon: "alphabetical-variant",
    },
    {
      id: "session",
      title: t("home.sessionPlayCardTitle"),
      hint: t("home.sessionPlayCardHint"),
      icon: "format-list-numbered",
    },
    {
      id: "competition",
      title: t("home.competitionCardTitle"),
      hint: t("home.competitionCardHint"),
      icon: "trophy-outline",
    },
  ];

  return (
    <>
      <TabSwipeContainer
        currentTab="games"
        isRtl={isRtl}
        onNavigate={(tab) => navigateTab(tab, getTabAnimation("games", tab, isRtl))}
      >
        <Screen
          title={t("modes.title")}
          fixedFooter={
            <HomeBottomNav
              activeTab="games"
              labels={{
                home: t("home.tabHome"),
                games: t("home.tabGames"),
                schedule: t("home.schedule"),
                history: t("home.history"),
              }}
              onTabPress={(tab) => navigateTab(tab, "none")}
            />
          }
        >
          <Text style={[styles.intro, { color: colors.textSecondary }]}>{t("modes.subtitle")}</Text>
          <View style={styles.modeList}>
          {modes.map((mode) => {
            const selected = pinnedMode === mode.id;
            const isSaving = pinningMode !== null;
            return (
              <View
                key={mode.id}
                style={[
                  styles.modeCard,
                  {
                    direction,
                    backgroundColor: colors.surface,
                    borderColor: colors.outline,
                  },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={mode.title}
                  accessibilityHint={mode.hint}
                  onPress={() => startMode(mode.id)}
                  style={({ pressed }) => [
                    styles.modeAction,
                    { backgroundColor: pressed ? colors.surfaceAlt : "transparent" },
                  ]}
                >
                  <View style={[styles.modeIcon, { backgroundColor: colors.surfaceAlt }]}>
                    <MaterialCommunityIcons name={mode.icon} size={22} color={colors.primary} />
                  </View>
                  <View style={styles.modeCopy}>
                    <Text style={[styles.modeTitle, { color: colors.textPrimary }]}>{mode.title}</Text>
                    <Text style={[styles.modeHint, { color: colors.textSecondary }]}>{mode.hint}</Text>
                  </View>
                  <MaterialCommunityIcons
                    name={direction === "rtl" ? "chevron-left" : "chevron-right"}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t(selected ? "modes.unpin" : "modes.pin").replace("{mode}", mode.title)}
                  accessibilityState={{ selected, disabled: isSaving }}
                  disabled={isSaving}
                  onPress={() => void togglePinnedMode(mode.id)}
                  style={({ pressed }) => [
                    styles.pinButton,
                    {
                      backgroundColor: selected
                        ? pressed
                          ? colors.primaryContainerPressed
                          : colors.primaryContainer
                        : pressed
                          ? colors.surfaceAlt
                          : colors.surfaceAlt,
                      opacity: isSaving && pinningMode !== mode.id ? 0.45 : 1,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={selected ? "pin" : "pin-outline"}
                    size={20}
                    color={selected ? colors.primary : colors.textSecondary}
                  />
                </Pressable>
              </View>
            );
          })}
          </View>
        </Screen>
      </TabSwipeContainer>
      <AppDialog
        visible={pinErrorVisible}
        onDismiss={() => setPinErrorVisible(false)}
        title={t("common.error")}
        message={t("modes.pinError")}
        actions={[{ label: t("common.ok"), onPress: () => setPinErrorVisible(false), variant: "primary" }]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },
  modeList: {
    gap: 12,
  },
  modeCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 18,
    padding: 8,
  },
  modeAction: {
    flex: 1,
    minWidth: 0,
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 14,
  },
  modeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  modeCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  modeTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "500",
  },
  modeHint: {
    fontSize: 14,
    lineHeight: 22,
  },
  pinButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
});
