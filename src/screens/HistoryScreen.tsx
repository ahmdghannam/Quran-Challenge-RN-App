import { useCallback, useMemo, useState } from "react";
import { FlatList, ListRenderItem, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { HomeBottomNav, type HomeTab } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { TabSwipeContainer } from "../components/TabSwipeContainer";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { getTabAnimation, type TabAnimation } from "../navigation/tabNavigation";
import { loadUserProgress } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { ChallengeMode, ChallengeOutcome, ChallengeSessionRecord } from "../types/challenge";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

function formatDate(iso: string, locale: string) {
  try {
    return new Date(iso).toLocaleString(locale === "ar" ? "ar-u-nu-latn" : undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export function HistoryScreen({ navigation }: Props) {
  const { colors, direction, isRtl, t, language } = useAppPreferences();
  const [sessions, setSessions] = useState<ChallengeSessionRecord[]>([]);
  const [outcomeFilter, setOutcomeFilter] = useState<ChallengeOutcome | "all">("all");
  const [modeFilter, setModeFilter] = useState<ChallengeMode | "all">("all");
  const [filtersVisible, setFiltersVisible] = useState(false);

  const refresh = useCallback(async () => {
    const progress = await loadUserProgress();
    setSessions(progress.history);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  const filteredSessions = useMemo(
    () =>
      sessions.filter(
        (session) =>
          (outcomeFilter === "all" || session.outcome === outcomeFilter) &&
          (modeFilter === "all" || session.mode === modeFilter)
      ),
    [modeFilter, outcomeFilter, sessions]
  );
  const correctInList = useMemo(() => filteredSessions.filter((s) => s.outcome === "correct").length, [filteredSessions]);

  const modeLabel = (mode: ChallengeMode) => {
    switch (mode) {
      case "instant":
        return t("history.modeInstant");
      case "scheduled":
        return t("history.modeScheduled");
      case "random":
        return t("history.modeRandom");
      case "wordRecall":
        return t("history.modeWordRecall");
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

  const renderFilterChip = (
    selected: boolean,
    label: string,
    onPress: () => void
  ) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterChip,
        {
          borderColor: selected ? colors.primary : colors.outline,
          backgroundColor: selected ? colors.primary : pressed ? colors.surfaceAlt : colors.surface,
        },
      ]}
    >
      <Text style={[styles.filterChipText, { color: selected ? colors.onPrimary : colors.textPrimary }]}>
        {label}
      </Text>
    </Pressable>
  );

  const renderItem: ListRenderItem<ChallengeSessionRecord> = ({ item, index }) => (
    <AnimatedCard delay={Math.min(index * 24, 200)} style={styles.card}>
      <View style={styles.rowTop}>
        <Text style={[styles.outcome, { color: outcomeColor(item.outcome) }]}>{outcomeLabel(item.outcome)}</Text>
        <Text style={[styles.modeLabel, { color: colors.textSecondary }]}>
          {modeLabel(item.mode)}
        </Text>
      </View>
      <Text style={[styles.date, { color: colors.textSecondary }]}>{formatDate(item.endedAt, language)}</Text>
      <Text style={[styles.surah, { color: colors.textPrimary, writingDirection: language === "ar" ? "rtl" : "ltr" }]}>
        {language === "ar" ? item.surahNameArabic || item.surahNameEnglish : item.surahNameEnglish}
      </Text>
      <Text style={[styles.meta, { color: colors.textSecondary }]}>
        {t("history.metaLine").replace("{surah}", String(item.surahNumber)).replace("{ayah}", String(item.ayahNumber))}
      </Text>
      {item.mode !== "wordRecall" ? (
        <Text style={[styles.timerMeta, { color: colors.textSecondary }]}>
          {t("history.secondsResolved").replace("{n}", String(item.secondsRemaining))}
        </Text>
      ) : null}
    </AnimatedCard>
  );

  const statsText =
    filteredSessions.length > 0
      ? t("history.statsLine").replace("{correct}", String(correctInList)).replace("{total}", String(filteredSessions.length))
      : null;

  const navigateTab = (tab: HomeTab, tabAnimation: TabAnimation | "none") => {
    if (tab === "history") return;
    if (tab === "home") navigation.popTo("Home", { tabAnimation });
    if (tab === "games") navigation.popTo("GameModes", { tabAnimation });
    if (tab === "schedule") navigation.popTo("Scheduling", { tabAnimation });
  };

  return (
    <TabSwipeContainer
      currentTab="history"
      isRtl={isRtl}
      onNavigate={(tab) => navigateTab(tab, getTabAnimation("history", tab, isRtl))}
    >
      <Screen
        title={t("history.title")}
        fixedFooter={
          <HomeBottomNav
            activeTab="history"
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
      <Text style={[styles.screenIntro, { color: colors.textSecondary }]}>{t("history.subtitle")}</Text>
      {sessions.length === 0 ? (
        <>
          <SectionEyebrow>{t("history.eyebrow")}</SectionEyebrow>
          <AnimatedCard variant="featured" delay={80}>
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="chart-timeline-variant" size={20} color={colors.textSecondary} style={styles.emptyIcon} />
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
          <View style={styles.filterSection}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                expanded: filtersVisible,
                selected: outcomeFilter !== "all" || modeFilter !== "all",
              }}
              onPress={() => setFiltersVisible((visible) => !visible)}
              style={({ pressed }) => [
                styles.filterToggle,
                {
                  direction,
                  borderColor: colors.outline,
                  backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="filter-variant"
                size={18}
                color={outcomeFilter !== "all" || modeFilter !== "all" ? colors.primary : colors.textSecondary}
              />
              <Text style={[styles.filterToggleText, { color: colors.textPrimary }]}>
                {t(filtersVisible ? "history.hideFilters" : "history.showFilters")}
              </Text>
              <MaterialCommunityIcons
                name={filtersVisible ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>
            {filtersVisible ? (
              <View style={styles.filters}>
                <SectionEyebrow marginBottom={8}>{t("history.filterOutcome")}</SectionEyebrow>
                <View style={[styles.filterRow, { direction }]}>
                  {renderFilterChip(outcomeFilter === "all", t("history.filterAll"), () => setOutcomeFilter("all"))}
                  {renderFilterChip(outcomeFilter === "correct", t("history.outcomeCorrect"), () => setOutcomeFilter("correct"))}
                  {renderFilterChip(outcomeFilter === "incorrect", t("history.outcomeIncorrect"), () => setOutcomeFilter("incorrect"))}
                  {renderFilterChip(outcomeFilter === "timeout", t("history.outcomeTimeout"), () => setOutcomeFilter("timeout"))}
                </View>
                <SectionEyebrow marginBottom={8}>{t("history.filterMode")}</SectionEyebrow>
                <View style={[styles.filterRow, { direction }]}>
                  {renderFilterChip(modeFilter === "all", t("history.filterAll"), () => setModeFilter("all"))}
                  {renderFilterChip(modeFilter === "instant", t("history.modeInstant"), () => setModeFilter("instant"))}
                  {renderFilterChip(modeFilter === "scheduled", t("history.modeScheduled"), () => setModeFilter("scheduled"))}
                  {renderFilterChip(modeFilter === "random", t("history.modeRandom"), () => setModeFilter("random"))}
                  {renderFilterChip(modeFilter === "wordRecall", t("history.modeWordRecall"), () => setModeFilter("wordRecall"))}
                </View>
              </View>
            ) : null}
          </View>
          <SectionEyebrow>{t("history.listEyebrow")}</SectionEyebrow>
          {filteredSessions.length > 0 ? (
            <FlatList data={filteredSessions} keyExtractor={(item) => item.id} renderItem={renderItem} scrollEnabled={false} />
          ) : (
            <Text style={[styles.emptyFilteredText, { color: colors.textSecondary }]}>{t("history.emptyFiltered")}</Text>
          )}
        </>
      )}
      </Screen>
    </TabSwipeContainer>
  );
}

const styles = StyleSheet.create({
  screenIntro: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },
  statsBanner: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500",
    marginBottom: 16,
  },
  filterSection: {
    marginBottom: 8,
  },
  filterToggle: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
  },
  filterToggleText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
  filters: {
    marginTop: 16,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: "center",
  },
  filterChipText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  card: {
    marginBottom: 12,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  outcome: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
  },
  modeLabel: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
  },
  date: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "400",
    marginBottom: 8,
  },
  surah: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "400",
  },
  timerMeta: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
    fontWeight: "400",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 18, lineHeight: 26, fontWeight: "600", marginBottom: 8, textAlign: "center" },
  emptyBody: { fontSize: 14, lineHeight: 22, textAlign: "center", maxWidth: 320 },
  emptyFilteredText: { fontSize: 14, lineHeight: 22, fontWeight: "400", marginBottom: 12 },
});
