import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { HomeBottomNav, type HomeTab } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { TabSwipeContainer } from "../components/TabSwipeContainer";
import { RootStackParamList } from "../navigation/types";
import { getTabAnimation, type TabAnimation } from "../navigation/tabNavigation";
import { loadPinnedPracticeMode, loadUserProgress } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import type { PracticeMode, UserProgress } from "../types/challenge";
import { layout } from "../theme/layout";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const { colors, direction, isRtl, t } = useAppPreferences();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [pinnedMode, setPinnedMode] = useState<PracticeMode | null>(null);

  useFocusEffect(
    useCallback(() => {
      void Promise.all([loadUserProgress(), loadPinnedPracticeMode()]).then(([nextProgress, nextPinnedMode]) => {
        setProgress(nextProgress);
        setPinnedMode(nextPinnedMode);
      });
    }, [])
  );

  const streakDays = progress?.streakDays ?? 0;
  const correctCount = progress?.completedCount ?? 0;
  const streakA11y = t("home.streakLine").replace("{count}", String(streakDays));
  const correctA11y = t("home.completedLine").replace("{count}", String(correctCount));
  const modeDetails = (mode: PracticeMode) => {
    switch (mode) {
      case "guessSurah":
        return {
          icon: "book-open-page-variant" as const,
          title: t("home.playFab"),
          hint: t("home.quickPracticeDescription"),
        };
      case "missingWord":
        return {
          icon: "alphabetical-variant" as const,
          title: t("home.wordRecall"),
          hint: t("home.wordRecallHint"),
        };
      case "session":
        return {
          icon: "format-list-numbered" as const,
          title: t("home.sessionPlayCardTitle"),
          hint: t("home.sessionPlayCardHint"),
        };
      case "competition":
        return {
          icon: "trophy-outline" as const,
          title: t("home.competitionCardTitle"),
          hint: t("home.competitionCardHint"),
        };
    }
  };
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
  const navigateTab = (tab: HomeTab, tabAnimation: TabAnimation | "none") => {
    if (tab === "home") return;
    if (tab === "games") navigation.popTo("GameModes", { tabAnimation });
    if (tab === "schedule") navigation.popTo("Scheduling", { tabAnimation });
    if (tab === "history") navigation.popTo("History", { tabAnimation });
  };
  const pinnedDetails = pinnedMode ? modeDetails(pinnedMode) : null;

  return (
    <TabSwipeContainer
      currentTab="home"
      isRtl={isRtl}
      onNavigate={(tab) => navigateTab(tab, getTabAnimation("home", tab, isRtl))}
    >
      <Screen
        respectBottomInset={false}
        contentTopPadding={layout.homeHeroAdditionalTop}
        fixedFooter={
          <HomeBottomNav
            activeTab="home"
            labels={{
              home: t("home.tabHome"),
              games: t("home.tabGames"),
              schedule: t("home.schedule"),
              history: t("home.history"),
            }}
            onTabPress={(tab) => navigateTab(tab, "none")}
          />
        }
        padded
      >
      <View style={styles.page}>
        <View style={[styles.heroRow, { direction }]}>
          <View style={styles.heroCopy}>
            <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>{t("home.title")}</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>{t("home.subtitle")}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("home.settings")}
            onPress={() => navigation.navigate("Settings")}
            style={({ pressed }) => [
              styles.settingsButton,
              {
                borderColor: colors.outline,
                backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
              },
            ]}
          >
            <MaterialCommunityIcons name="cog-outline" size={20} color={colors.textSecondary} />
          </Pressable>
        </View>

        <HomeActionCard
          eyebrow={t("home.suggestedMode")}
          title={t("home.playFab")}
          subtitle={t("home.quickPracticeDescription")}
          icon="book-open-page-variant"
          featured
          onPress={() => startMode("guessSurah")}
        />

        <View style={styles.progressSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t("home.today")}</Text>
          <View
            style={[
              styles.progressPanel,
              {
                backgroundColor: colors.surface,
                borderColor: colors.outline,
                direction,
              },
            ]}
          >
            <View style={styles.progressMetric} accessible accessibilityLabel={streakA11y}>
              <Text style={[styles.progressNumber, { color: colors.textPrimary }]}>{String(streakDays)}</Text>
              <Text style={[styles.progressCaption, { color: colors.textSecondary }]}>{t("home.streakStatShort")}</Text>
            </View>
            <View style={[styles.progressDivider, { backgroundColor: colors.outline }]} />
            <View style={styles.progressMetric} accessible accessibilityLabel={correctA11y}>
              <Text style={[styles.progressNumber, { color: colors.textPrimary }]}>{String(correctCount)}</Text>
              <Text style={[styles.progressCaption, { color: colors.textSecondary }]}>{t("home.correctStatShort")}</Text>
            </View>
          </View>
        </View>

        <View>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t("home.pinnedMode")}</Text>
          <HomeActionCard
            eyebrow={pinnedDetails ? t("home.pinnedMode") : undefined}
            title={pinnedDetails?.title ?? t("home.choosePinnedMode")}
            subtitle={pinnedDetails?.hint ?? t("home.pinnedModeHint")}
            icon={pinnedDetails?.icon ?? "pin-outline"}
            onPress={() =>
              pinnedMode
                ? startMode(pinnedMode)
                : navigateTab("games", getTabAnimation("home", "games", isRtl))
            }
          />
        </View>
      </View>
      </Screen>
    </TabSwipeContainer>
  );
}

function HomeActionCard({
  eyebrow,
  title,
  subtitle,
  icon,
  onPress,
  featured = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  icon: "book-open-page-variant" | "alphabetical-variant" | "format-list-numbered" | "trophy-outline" | "pin-outline";
  onPress: () => void;
  featured?: boolean;
}) {
  const { colors, direction, isRtl } = useAppPreferences();
  const foreground = featured ? colors.onPrimary : colors.textPrimary;
  const secondary = featured ? colors.onPrimary : colors.textSecondary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionCard,
        {
          direction,
          backgroundColor: featured
            ? pressed
              ? colors.primaryPressed
              : colors.primary
            : pressed
              ? colors.surfaceAlt
              : colors.surface,
          borderColor: featured ? "transparent" : colors.outline,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={26} color={secondary} />
      <View style={styles.actionCopy}>
        {eyebrow ? <Text style={[styles.actionEyebrow, { color: secondary }]}>{eyebrow}</Text> : null}
        <Text style={[styles.actionTitle, { color: foreground }]}>{title}</Text>
        <Text style={[styles.actionSubtitle, { color: secondary }]}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons
        name={isRtl ? "arrow-left" : "arrow-right"}
        size={20}
        color={secondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    flexGrow: 1,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pageTitle: {
    fontSize: 28,
    lineHeight: 40,
    fontWeight: "500",
    marginBottom: 4,
  },
  tagline: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: "400",
  },
  actionCard: {
    minHeight: 116,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  actionCopy: {
    flex: 1,
    minWidth: 0,
  },
  actionEyebrow: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "400",
    marginBottom: 4,
  },
  actionTitle: {
    fontSize: 19,
    lineHeight: 28,
    fontWeight: "500",
  },
  actionSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
    marginTop: 2,
  },
  progressSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "500",
    marginBottom: 12,
  },
  progressPanel: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  progressMetric: {
    flex: 1,
    alignItems: "flex-start",
    gap: 4,
  },
  progressNumber: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  progressCaption: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
  },
  progressDivider: {
    width: StyleSheet.hairlineWidth,
    height: 40,
    marginHorizontal: 16,
  },
});
