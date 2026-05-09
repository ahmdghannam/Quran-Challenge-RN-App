import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { loadChallengeConfig } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { ChallengeConfig } from "../types/challenge";

type Props = NativeStackScreenProps<RootStackParamList, "Scheduling">;

export function SchedulingScreen({ navigation }: Props) {
  const { colors, t } = useAppPreferences();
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

  return (
    <Screen
      title={t("home.scheduling")}
      subtitle={t("random.subtitle")}
      onBack={() => navigation.goBack()}
      fixedFooter={
        <HomeBottomNav
          labels={{ schedule: t("home.schedule"), play: t("home.playFab"), history: t("home.history") }}
          onSchedule={() => undefined}
          onPlay={() => navigation.navigate("Challenge", { mode: "instant" })}
          onHistory={() => navigation.navigate("History")}
        />
      }
    >
      <SectionEyebrow>{t("home.scheduling")}</SectionEyebrow>
      <View style={styles.quickActions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate("ScheduledSetup")}
          style={({ pressed }) => [
            styles.quickAction,
            {
              backgroundColor: pressed ? colors.primaryContainerPressed : colors.primaryContainer,
              borderColor: colors.outline,
            },
          ]}
        >
          <View style={[styles.quickIconWrap, { backgroundColor: colors.primaryContainer }]}>
            <MaterialCommunityIcons name="calendar-clock" size={24} color={colors.primary} />
          </View>
          <Text style={[styles.quickActionTitle, { color: colors.textPrimary }]}>{t("home.scheduledRow")}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate("RandomSetup")}
          style={({ pressed }) => [
            styles.quickAction,
            {
              backgroundColor: pressed ? colors.primaryContainerPressed : colors.primaryContainer,
              borderColor: colors.outline,
            },
          ]}
        >
          <View style={[styles.quickIconWrap, { backgroundColor: colors.primaryContainer }]}>
            <MaterialCommunityIcons name="shuffle-variant" size={24} color={colors.primary} />
          </View>
          <Text style={[styles.quickActionTitle, { color: colors.textPrimary }]}>{t("home.randomRow")}</Text>
        </Pressable>
      </View>

      <SectionEyebrow>{t("home.upcomingSchedules")}</SectionEyebrow>
      <AnimatedCard delay={50} variant="featured">
        {scheduleRows.length > 0 ? (
          <View style={styles.scheduleList}>
            {scheduleRows.map((row) => (
              <View key={row.key} style={[styles.scheduleRow, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
                <View style={[styles.iconWrap, { backgroundColor: colors.primaryContainer }]}>
                  <MaterialCommunityIcons name={row.icon} size={20} color={colors.primary} />
                </View>
                <View style={styles.scheduleCopy}>
                  <Text style={[styles.scheduleLabel, { color: colors.textPrimary }]}>{row.label}</Text>
                  {row.detail ? <Text style={[styles.scheduleDetail, { color: colors.textSecondary }]}>{row.detail}</Text> : null}
                </View>
                <Text style={[styles.scheduleTime, { color: colors.primary }]}>{row.time}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="calendar-alert-outline" size={34} color={colors.primary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t("home.noUpcomingSchedules")}</Text>
          </View>
        )}
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  quickActions: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  quickAction: {
    flex: 1,
    height: 148,
    minWidth: 0,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  quickIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  scheduleList: {
    gap: 12,
  },
  scheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  scheduleCopy: {
    flex: 1,
    minWidth: 0,
  },
  scheduleTime: {
    fontSize: 16,
    fontWeight: "800",
  },
  scheduleLabel: {
    fontSize: 15,
    fontWeight: "800",
  },
  scheduleDetail: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    textAlign: "center",
  },
});
