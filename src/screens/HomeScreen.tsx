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
  const streakShort = t("home.streakStatShort");
  const correctShort = t("home.correctStatShort");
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
        <View style={styles.hero}>
          <View style={[styles.heroRow, { direction }]}>
            <View style={styles.heroCopy}>
              <Text style={[styles.greeting, { color: colors.textPrimary }]}>{t("home.title")}</Text>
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
              <MaterialCommunityIcons name="cog-outline" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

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
              <Text style={[styles.progressCaption, { color: colors.textSecondary }]}>{streakShort}</Text>
            </View>
            <View style={[styles.progressDivider, { backgroundColor: colors.outline }]} />
            <View style={styles.progressMetric} accessible accessibilityLabel={correctA11y}>
              <Text style={[styles.progressNumber, { color: colors.textPrimary }]}>{String(correctCount)}</Text>
              <Text style={[styles.progressCaption, { color: colors.textSecondary }]}>{correctShort}</Text>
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
  hero: {
    marginBottom: 24,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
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
  greeting: {
    fontSize: 30,
    lineHeight: 40,
    fontWeight: "600",
    marginBottom: 4,
  },
  tagline: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: "400",
  },
  progressSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600",
    marginBottom: 12,
  },
  progressPanel: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  progressMetric: {
    flex: 1,
    alignItems: "flex-start",
    gap: 2,
  },
  progressNumber: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "600",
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
    fontWeight: "600",
  },
  modeHint: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
  },
});
