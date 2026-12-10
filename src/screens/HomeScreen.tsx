import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Screen } from "../components/Screen";
import { DirectionalText as Text } from "../components/DirectionalText";
import type { HomeTabScreenProps } from "../navigation/types";
import { loadPinnedPracticeMode, loadUserProgress } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import type { PracticeMode, UserProgress } from "../types/challenge";
import { layout } from "../theme/layout";

type Props = HomeTabScreenProps<"Home">;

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
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEntries = (progress?.history ?? []).filter((entry) => {
    const endedAt = new Date(entry.endedAt);
    return !Number.isNaN(endedAt.getTime()) && endedAt >= todayStart;
  });
  const todayCorrectCount = todayEntries.filter((entry) => entry.outcome === "correct").length;
  const todayAccuracy = todayEntries.length > 0
    ? Math.round((todayCorrectCount / todayEntries.length) * 100)
    : 0;
  const todayPractice = t("home.todayPractice")
    .replace("{rounds}", String(todayEntries.length))
    .replace("{accuracy}", String(todayAccuracy));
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
  const pinnedDetails = pinnedMode ? modeDetails(pinnedMode) : null;

  return (
    <Screen
      respectBottomInset={false}
      contentTopPadding={layout.homeHeroAdditionalTop}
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

        <View style={[styles.metricsRow, { direction }]}>
          <View
            style={[
              styles.metricCard,
              {
                backgroundColor: colors.streakSurface,
                borderColor: colors.outline,
              },
            ]}
            accessible
            accessibilityLabel={streakA11y}
          >
            <View style={[styles.metricValueRow, { direction }]}>
              <MaterialCommunityIcons name="fire" size={20} color={colors.streakAccent} />
              <Text style={[styles.metricNumber, { color: colors.textPrimary }]}>{String(streakDays)}</Text>
            </View>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>{t("home.streakStatShort")}</Text>
          </View>

          <View
            style={[
              styles.metricCard,
              {
                backgroundColor: colors.correctSurface,
                borderColor: colors.outline,
              },
            ]}
            accessible
            accessibilityLabel={correctA11y}
          >
            <View style={[styles.metricValueRow, { direction }]}>
              <MaterialCommunityIcons name="check-circle-outline" size={20} color={colors.correctAccent} />
              <Text style={[styles.metricNumber, { color: colors.textPrimary }]}>{String(correctCount)}</Text>
            </View>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>{t("home.correctStatShort")}</Text>
          </View>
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
            <Text
              style={[styles.todayPractice, { color: colors.textPrimary }]}
              accessible
              accessibilityLabel={todayPractice}
            >
              {todayPractice}
            </Text>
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
                : navigation.jumpTo("GameModes")
            }
          />
        </View>
      </View>
    </Screen>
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
    marginBottom: 16,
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
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 4,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 84,
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 4,
    borderWidth: 1,
    borderRadius: 12,
  },
  metricValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metricNumber: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  metricLabel: {
    fontSize: 13,
    lineHeight: 18,
  },
  todayPractice: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  progressCaption: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
  },
});
