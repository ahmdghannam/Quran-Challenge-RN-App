import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { ChevronListRow } from "../components/ChevronListRow";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { loadChallengeConfig, loadUserProgress } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { ChallengeConfig, UserProgress } from "../types/challenge";
import { layout } from "../theme/layout";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const { colors, t } = useAppPreferences();
  const [challengeConfig, setChallengeConfig] = useState<ChallengeConfig | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadChallengeConfig().then(setChallengeConfig);
      void loadUserProgress().then(setProgress);
    }, [])
  );

  const scheduledLine =
    challengeConfig?.scheduled.enabled === true
      ? t("home.configScheduled").replace("{times}", challengeConfig.scheduled.times.join(", "))
      : null;
  const randomLine =
    challengeConfig?.random.enabled === true
      ? t("home.configRandom")
          .replace("{count}", String(challengeConfig.random.triggersPerDay))
          .replace("{start}", challengeConfig.random.windowStart)
          .replace("{end}", challengeConfig.random.windowEnd)
      : null;
  const hasReminderCopy = Boolean(scheduledLine ?? randomLine);
  const streakLine = t("home.streakLine").replace("{count}", String(progress?.streakDays ?? 0));
  const completedLine = t("home.completedLine").replace("{count}", String(progress?.completedCount ?? 0));

  return (
    <Screen
      respectBottomInset={false}
      contentTopPadding={layout.homeHeroAdditionalTop}
      fixedFooter={
        <HomeBottomNav
          labels={{ play: t("home.play"), history: t("home.history"), settings: t("home.settings") }}
          onPlay={() => navigation.navigate("Challenge", { mode: "instant" })}
          onHistory={() => navigation.navigate("History")}
          onSettings={() => navigation.navigate("Settings")}
        />
      }
      padded
    >
        <View>
          <View style={styles.hero}>
            <Text style={[styles.greeting, { color: colors.textPrimary }]}>{t("home.title")}</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>{t("home.subtitle")}</Text>
          </View>

          <SectionEyebrow>{t("home.today")}</SectionEyebrow>

          <AnimatedCard variant="featured" delay={40} style={styles.todayCard}>
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="book-open-page-variant-outline" size={48} color={colors.primary} style={styles.emptyIcon} />
              <Text style={[styles.streakLine, { color: colors.textPrimary }]}>{streakLine}</Text>
              <Text style={[styles.completedLine, { color: colors.textSecondary }]}>{completedLine}</Text>
              {hasReminderCopy ? (
                <View style={styles.statusLines}>
                  {scheduledLine ? (
                    <Text style={[styles.statusLine, { color: colors.textPrimary }]}>{scheduledLine}</Text>
                  ) : null}
                  {randomLine ? (
                    <Text style={[styles.statusLine, { color: colors.textPrimary }]}>{randomLine}</Text>
                  ) : null}
                </View>
              ) : (
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>{t("home.noChallenge")}</Text>
              )}
            </View>
          </AnimatedCard>

          <SectionEyebrow style={styles.schedulingEyebrowExtra}>{t("home.scheduling")}</SectionEyebrow>
          <View style={styles.listBlock}>
            <ChevronListRow
              icon="calendar-clock"
              label={t("home.scheduledRow")}
              onPress={() => navigation.navigate("ScheduledSetup")}
            />
            <ChevronListRow icon="shuffle-variant" label={t("home.randomRow")} onPress={() => navigation.navigate("RandomSetup")} />
          </View>
          <SectionEyebrow style={styles.schedulingEyebrowExtra}>{t("home.sessionMode")}</SectionEyebrow>
          <View style={styles.listBlock}>
            <ChevronListRow icon="numeric-5-circle-outline" label={t("home.session5")} onPress={() => navigation.navigate("Challenge", { mode: "instant", sessionTotal: 5 })} />
            <ChevronListRow icon="numeric-10-circle-outline" label={t("home.session10")} onPress={() => navigation.navigate("Challenge", { mode: "instant", sessionTotal: 10 })} />
          </View>
        </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "500",
  },
  schedulingEyebrowExtra: {
    marginTop: 4,
  },
  todayCard: {
    minHeight: 200,
    marginBottom: 16,
  },
  emptyState: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 8,
    minHeight: 160,
  },
  emptyIcon: {
    marginBottom: 12,
    opacity: 0.9,
  },
  streakLine: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 4,
  },
  completedLine: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    textAlign: "center",
    maxWidth: 300,
  },
  statusLines: {
    gap: 8,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  statusLine: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    textAlign: "center",
    maxWidth: 320,
  },
  listBlock: {
    marginBottom: 8,
  },
});
