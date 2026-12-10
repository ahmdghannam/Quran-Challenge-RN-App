import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { loadUserProgress } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import type { UserProgress } from "../types/challenge";
import { layout } from "../theme/layout";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const { colors, direction, t } = useAppPreferences();
  const [progress, setProgress] = useState<UserProgress | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadUserProgress().then(setProgress);
    }, [])
  );

  const streakDays = progress?.streakDays ?? 0;
  const correctCount = progress?.completedCount ?? 0;
  const streakA11y = t("home.streakLine").replace("{count}", String(streakDays));
  const correctA11y = t("home.completedLine").replace("{count}", String(correctCount));
  const modes = [
    {
      id: "competition",
      icon: "trophy-outline" as const,
      title: t("home.competitionCardTitle"),
      hint: t("home.competitionCardHint"),
      onPress: () => navigation.navigate("CompetitionSetup"),
    },
    {
      id: "word-recall",
      icon: "alphabetical-variant" as const,
      title: t("home.wordRecall"),
      hint: t("home.wordRecallHint"),
      onPress: () => navigation.navigate("WordRecall"),
    },
    {
      id: "session",
      icon: "format-list-numbered" as const,
      title: t("home.sessionPlayCardTitle"),
      hint: t("home.sessionPlayCardHint"),
      onPress: () => navigation.navigate("SessionSetup"),
    },
  ];

  return (
    <Screen
      respectBottomInset={false}
      contentTopPadding={layout.homeHeroAdditionalTop}
      fixedFooter={
        <HomeBottomNav
          labels={{ schedule: t("home.schedule"), play: t("home.playFab"), history: t("home.history") }}
          onSchedule={() => navigation.navigate("Scheduling")}
          onPlay={() => navigation.navigate("Challenge", { mode: "instant" })}
          onHistory={() => navigation.navigate("History")}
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

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("home.playFab")}. ${t("home.quickPracticeDescription")}`}
          onPress={() => navigation.navigate("Challenge", { mode: "instant" })}
          style={({ pressed }) => [
            styles.quickPractice,
            { backgroundColor: pressed ? colors.primaryPressed : colors.primary, direction },
          ]}
        >
          <MaterialCommunityIcons name="book-open-page-variant" size={30} color={colors.onPrimary} />
          <View style={styles.quickPracticeCopy}>
            <Text style={[styles.quickPracticeEyebrow, { color: colors.onPrimary }]}>{t("home.quickPractice")}</Text>
            <Text style={[styles.quickPracticeTitle, { color: colors.onPrimary }]}>{t("home.playFab")}</Text>
            <Text style={[styles.quickPracticeDescription, { color: colors.onPrimary }]}>
              {t("home.quickPracticeDescription")}
            </Text>
          </View>
          <MaterialCommunityIcons
            name={direction === "rtl" ? "arrow-left" : "arrow-right"}
            size={20}
            color={colors.onPrimary}
          />
        </Pressable>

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
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t("home.challengeModes")}</Text>
          <Text style={[styles.challengeIntro, { color: colors.textSecondary }]}>{t("home.challengeIntro")}</Text>
          <View style={[styles.modeList, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            {modes.map((mode, index) => (
              <Pressable
                key={mode.id}
                accessibilityRole="button"
                accessibilityLabel={mode.title}
                accessibilityHint={mode.hint}
                onPress={mode.onPress}
                style={({ pressed }) => [
                  styles.modeRow,
                  {
                    direction,
                    backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                    borderBottomColor: colors.outline,
                    borderBottomWidth: index === modes.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <MaterialCommunityIcons name={mode.icon} size={20} color={colors.textSecondary} />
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
            ))}
          </View>
        </View>
      </View>
    </Screen>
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
  quickPractice: {
    minHeight: 144,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 18,
    marginBottom: 24,
  },
  quickPracticeCopy: {
    flex: 1,
    minWidth: 0,
  },
  quickPracticeEyebrow: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "400",
    marginBottom: 2,
  },
  quickPracticeTitle: {
    fontSize: 19,
    lineHeight: 28,
    fontWeight: "500",
  },
  quickPracticeDescription: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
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
  challengeIntro: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
    marginBottom: 12,
  },
  modeList: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
  },
  modeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 76,
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    fontWeight: "400",
  },
});
