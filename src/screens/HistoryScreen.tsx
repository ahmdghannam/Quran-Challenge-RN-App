import { useCallback, useMemo, useState } from "react";
import { FlatList, ListRenderItem, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { loadUserProgress } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { ChallengeMode, ChallengeOutcome, ChallengeSessionRecord } from "../types/challenge";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

function formatDate(iso: string, locale: string) {
  try {
    return new Date(iso).toLocaleString(locale === "ar" ? "ar" : undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function HistoryScreen({ navigation }: Props) {
  const { colors, t, language } = useAppPreferences();
  const [sessions, setSessions] = useState<ChallengeSessionRecord[]>([]);

  const refresh = useCallback(async () => {
    const progress = await loadUserProgress();
    setSessions(progress.history);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  const correctInList = useMemo(() => sessions.filter((s) => s.outcome === "correct").length, [sessions]);

  const modeLabel = (mode: ChallengeMode) => {
    switch (mode) {
      case "instant":
        return t("history.modeInstant");
      case "scheduled":
        return t("history.modeScheduled");
      case "random":
        return t("history.modeRandom");
    }
  };

  const outcomeLabel = (o: ChallengeOutcome) => {
    switch (o) {
      case "correct":
        return t("history.outcomeCorrect");
      case "incorrect":
        return t("history.outcomeIncorrect");
      case "timeout":
        return t("history.outcomeTimeout");
    }
  };

  const outcomeColor = (o: ChallengeOutcome) => {
    switch (o) {
      case "correct":
        return colors.success;
      case "incorrect":
      case "timeout":
        return colors.danger;
    }
  };

  const renderItem: ListRenderItem<ChallengeSessionRecord> = ({ item, index }) => (
    <AnimatedCard delay={Math.min(index * 24, 200)} style={styles.card}>
      <View style={styles.rowTop}>
        <Text style={[styles.outcome, { color: outcomeColor(item.outcome) }]}>{outcomeLabel(item.outcome)}</Text>
        <Text style={[styles.modePill, { color: colors.textSecondary, borderColor: colors.outline }]}>
          {modeLabel(item.mode)}
        </Text>
      </View>
      <Text style={[styles.date, { color: colors.textSecondary }]}>{formatDate(item.endedAt, language)}</Text>
      <Text style={[styles.surah, { color: colors.textPrimary }]}>
        {item.surahNameEnglish}
        {item.surahNameArabic ? ` (${item.surahNameArabic})` : ""}
      </Text>
      <Text style={[styles.meta, { color: colors.textSecondary }]}>
        {t("history.metaLine").replace("{surah}", String(item.surahNumber)).replace("{ayah}", String(item.ayahNumber))}
      </Text>
      <Text style={[styles.timerMeta, { color: colors.textSecondary }]}>
        {t("history.secondsResolved").replace("{n}", String(item.secondsRemaining))}
      </Text>
    </AnimatedCard>
  );

  const statsText =
    sessions.length > 0
      ? t("history.statsLine").replace("{correct}", String(correctInList)).replace("{total}", String(sessions.length))
      : null;

  return (
    <Screen title={t("history.title")} subtitle={t("history.subtitle")} onBack={() => navigation.goBack()}>
      {sessions.length === 0 ? (
        <>
          <SectionEyebrow>{t("history.eyebrow")}</SectionEyebrow>
          <AnimatedCard variant="featured" delay={80}>
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="chart-timeline-variant" size={44} color={colors.primary} style={styles.emptyIcon} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>{t("history.emptyTitle")}</Text>
              <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>{t("history.emptyBody")}</Text>
            </View>
          </AnimatedCard>
        </>
      ) : (
        <>
          {statsText ? (
            <Text style={[styles.statsBanner, { color: colors.textSecondary }]}>{statsText}</Text>
          ) : null}
          <SectionEyebrow>{t("history.listEyebrow")}</SectionEyebrow>
          <FlatList data={sessions} keyExtractor={(item) => item.id} renderItem={renderItem} scrollEnabled={false} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsBanner: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  card: {
    marginBottom: 12,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  outcome: {
    fontSize: 15,
    fontWeight: "800",
  },
  modePill: {
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    overflow: "hidden",
  },
  date: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  surah: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    fontWeight: "600",
  },
  timerMeta: {
    fontSize: 12,
    marginTop: 6,
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.9,
  },
  emptyTitle: { fontSize: 17, fontWeight: "700", marginBottom: 10, textAlign: "center" },
  emptyBody: { fontSize: 15, lineHeight: 22, textAlign: "center", maxWidth: 320 },
});
