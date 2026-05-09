import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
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
          <View style={styles.heroRow}>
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
              <MaterialCommunityIcons name="cog-outline" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <SectionEyebrow marginBottom={8}>{t("home.today")}</SectionEyebrow>

        <View style={[styles.statsRow, { direction }]}>
          <View
            style={[
              styles.statPill,
              {
                backgroundColor: colors.primaryContainer,
                borderColor: colors.outline,
              },
            ]}
            accessible
            accessibilityLabel={streakA11y}
          >
            <View style={[styles.statIconRing, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <MaterialCommunityIcons name="fire" size={20} color={colors.warning} />
            </View>
            <Text style={[styles.statNumber, { color: colors.onPrimaryContainer }]}>{String(streakDays)}</Text>
            <Text style={[styles.statCaption, { color: colors.onPrimaryContainer }]} numberOfLines={1}>
              {streakShort}
            </Text>
          </View>
          <View
            style={[
              styles.statPill,
              {
                backgroundColor: colors.primaryContainer,
                borderColor: colors.outline,
              },
            ]}
            accessible
            accessibilityLabel={correctA11y}
          >
            <View style={[styles.statIconRing, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <MaterialCommunityIcons name="check-decagram" size={20} color={colors.success} />
            </View>
            <Text style={[styles.statNumber, { color: colors.onPrimaryContainer }]}>{String(correctCount)}</Text>
            <Text style={[styles.statCaption, { color: colors.onPrimaryContainer }]} numberOfLines={1}>
              {correctShort}
            </Text>
          </View>
        </View>

        <SectionEyebrow style={styles.challengeEyebrow}>{t("home.challengeModes")}</SectionEyebrow>
        <Text style={[styles.challengeIntro, { color: colors.textSecondary }]}>{t("home.challengeIntro")}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("home.competitionCardTitle")}
          onPress={() => navigation.navigate("CompetitionSetup")}
          style={({ pressed }) => [styles.competitionCardPressable, { opacity: pressed ? 0.92 : 1 }]}
        >
          <AnimatedCard delay={16}>
            <View style={[styles.competitionCardRow, { direction }]}>
              <View style={[styles.competitionIconWrap, { backgroundColor: colors.primaryContainer, borderColor: colors.outline }]}>
                <MaterialCommunityIcons name="trophy-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.competitionCardCopy}>
                <Text style={[styles.competitionCardTitle, { color: colors.textPrimary }]}>{t("home.competitionCardTitle")}</Text>
                <Text style={[styles.competitionCardHint, { color: colors.textSecondary }]}>{t("home.competitionCardHint")}</Text>
              </View>
              <MaterialCommunityIcons
                name={direction === "rtl" ? "chevron-left" : "chevron-right"}
                size={22}
                color={colors.textSecondary}
              />
            </View>
          </AnimatedCard>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("home.wordRecall")}
          onPress={() => navigation.navigate("WordRecall")}
          style={({ pressed }) => [styles.competitionCardPressable, { opacity: pressed ? 0.92 : 1 }]}
        >
          <AnimatedCard delay={18}>
            <View style={[styles.competitionCardRow, { direction }]}>
              <View style={[styles.competitionIconWrap, { backgroundColor: colors.primaryContainer, borderColor: colors.outline }]}>
                <MaterialCommunityIcons name="alphabetical-variant" size={24} color={colors.primary} />
              </View>
              <View style={styles.competitionCardCopy}>
                <Text style={[styles.competitionCardTitle, { color: colors.textPrimary }]}>{t("home.wordRecall")}</Text>
                <Text style={[styles.competitionCardHint, { color: colors.textSecondary }]}>{t("home.wordRecallHint")}</Text>
              </View>
              <MaterialCommunityIcons
                name={direction === "rtl" ? "chevron-left" : "chevron-right"}
                size={22}
                color={colors.textSecondary}
              />
            </View>
          </AnimatedCard>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("home.sessionPlayCardTitle")}
          onPress={() => navigation.navigate("SessionSetup")}
          style={({ pressed }) => [styles.competitionCardPressable, { opacity: pressed ? 0.92 : 1 }]}
        >
          <AnimatedCard delay={20}>
            <View style={[styles.competitionCardRow, { direction }]}>
              <View style={[styles.competitionIconWrap, { backgroundColor: colors.primaryContainer, borderColor: colors.outline }]}>
                <MaterialCommunityIcons name="format-list-numbered" size={24} color={colors.primary} />
              </View>
              <View style={styles.competitionCardCopy}>
                <Text style={[styles.competitionCardTitle, { color: colors.textPrimary }]}>{t("home.sessionPlayCardTitle")}</Text>
                <Text style={[styles.competitionCardHint, { color: colors.textSecondary }]}>{t("home.sessionPlayCardHint")}</Text>
              </View>
              <MaterialCommunityIcons
                name={direction === "rtl" ? "chevron-left" : "chevron-right"}
                size={22}
                color={colors.textSecondary}
              />
            </View>
          </AnimatedCard>
        </Pressable>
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
    marginBottom: 20,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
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
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginBottom: 22,
    width: "100%",
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: "100%",
  },
  statCaption: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.2,
    opacity: 0.88,
    flexShrink: 1,
  },
  statIconRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.8,
    minWidth: 28,
    flexShrink: 0,
  },
  challengeEyebrow: {
    marginTop: 4,
    marginBottom: 8,
  },
  challengeIntro: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500",
    marginBottom: 12,
  },
  competitionCardPressable: {
    width: "100%",
  },
  competitionCardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  competitionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  competitionCardCopy: {
    flex: 1,
    minWidth: 0,
  },
  competitionCardTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 4,
  },
  competitionCardHint: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
});
