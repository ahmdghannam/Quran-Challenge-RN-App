import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { HomeBottomNav, type HomeTab } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { TabSwipeContainer } from "../components/TabSwipeContainer";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { getTabAnimation, type TabAnimation } from "../navigation/tabNavigation";
import { loadChallengeConfig } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { ChallengeConfig } from "../types/challenge";

type Props = NativeStackScreenProps<RootStackParamList, "Scheduling">;

export function SchedulingScreen({ navigation }: Props) {
  const { colors, direction, isRtl, t } = useAppPreferences();
  const [config, setConfig] = useState<ChallengeConfig | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadChallengeConfig().then(setConfig);
    }, [])
  );

  const scheduleRows = useMemo(() => {
    const rows: { key: string; time: string; label: string; detail?: string; icon: "calendar-clock" | "shuffle-variant" }[] = [];
    if (config?.scheduled.enabled) {
      for (const time of config.scheduled.times) {
        rows.push({ key: `scheduled-${time}`, time, label: t("home.scheduledRow"), icon: "calendar-clock" });
      }
    }
    if (config?.random.enabled) {
      rows.push({
        key: "random-window",
        time: config.random.windowStart,
        label: t("home.randomRow"),
        detail: `${config.random.windowStart} - ${config.random.windowEnd}`,
        icon: "shuffle-variant",
      });
    }
    return rows.sort((a, b) => a.time.localeCompare(b.time));
  }, [config, t]);

  const setupActions = [
    {
      id: "scheduled",
      title: t("home.scheduledRow"),
      icon: "calendar-clock" as const,
      onPress: () => navigation.navigate("ScheduledSetup"),
    },
    {
      id: "random",
      title: t("home.randomRow"),
      icon: "shuffle-variant" as const,
      onPress: () => navigation.navigate("RandomSetup"),
    },
  ];

  const navigateTab = (tab: HomeTab, tabAnimation: TabAnimation | "none") => {
    if (tab === "schedule") return;
    if (tab === "home") navigation.popTo("Home", { tabAnimation });
    if (tab === "games") navigation.popTo("GameModes", { tabAnimation });
    if (tab === "history") navigation.popTo("History", { tabAnimation });
  };

  return (
    <TabSwipeContainer
      currentTab="schedule"
      isRtl={isRtl}
      onNavigate={(tab) => navigateTab(tab, getTabAnimation("schedule", tab, isRtl))}
    >
      <Screen
        title={t("home.scheduling")}
        fixedFooter={
          <HomeBottomNav
            activeTab="schedule"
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
      <View style={[styles.quickActions, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
        {setupActions.map((action, index) => (
          <Pressable
            key={action.id}
            accessibilityRole="button"
            accessibilityLabel={action.title}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.quickAction,
              {
                direction,
                backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                borderBottomColor: colors.outline,
                borderBottomWidth: index === setupActions.length - 1 ? 0 : StyleSheet.hairlineWidth,
              },
            ]}
          >
            <MaterialCommunityIcons name={action.icon} size={20} color={colors.textSecondary} />
            <Text style={[styles.quickActionTitle, { color: colors.textPrimary }]}>{action.title}</Text>
            <MaterialCommunityIcons
              name={direction === "rtl" ? "chevron-left" : "chevron-right"}
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
        ))}
      </View>

      <SectionEyebrow marginBottom={8}>{t("home.upcomingSchedules")}</SectionEyebrow>
      <AnimatedCard delay={50} variant="featured">
        {scheduleRows.length > 0 ? (
          <View style={styles.scheduleList}>
            {scheduleRows.map((row, index) => (
              <View
                key={row.key}
                style={[
                  styles.scheduleRow,
                  {
                    direction,
                    borderBottomColor: colors.outline,
                    borderBottomWidth: index === scheduleRows.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <MaterialCommunityIcons name={row.icon} size={20} color={colors.textSecondary} />
                <View style={styles.scheduleCopy}>
                  <Text style={[styles.scheduleLabel, { color: colors.textPrimary }]}>{row.label}</Text>
                  {row.detail ? (
                    <Text style={[styles.scheduleDetail, { color: colors.textSecondary }]}>{row.detail}</Text>
                  ) : null}
                </View>
                <Text style={[styles.scheduleTime, { color: colors.textPrimary }]}>{row.time}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={[styles.emptyState, { direction }]}>
            <MaterialCommunityIcons name="calendar-alert-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t("home.noUpcomingSchedules")}</Text>
          </View>
        )}
      </AnimatedCard>
      </Screen>
    </TabSwipeContainer>
  );
}

const styles = StyleSheet.create({
  quickActions: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 24,
  },
  quickAction: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  quickActionTitle: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500",
  },
  scheduleList: {
    gap: 0,
  },
  scheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    paddingVertical: 12,
  },
  scheduleCopy: {
    flex: 1,
    minWidth: 0,
  },
  scheduleTime: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    writingDirection: "ltr",
  },
  scheduleLabel: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500",
  },
  scheduleDetail: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
    writingDirection: "ltr",
  },
  emptyState: {
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
    textAlign: "center",
  },
});
