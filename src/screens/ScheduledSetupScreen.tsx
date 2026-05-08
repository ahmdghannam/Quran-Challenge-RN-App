import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { IconButton, Switch } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { AppDialog } from "../components/AppDialog";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { TimePickerField } from "../components/TimePickerField";
import { RootStackParamList } from "../navigation/types";
import { uniqueSortedTimes, validateChallengeConfig } from "../services/challengeScheduler";
import { applyChallengeNotificationSchedule, registerForPushNotificationsAsync } from "../services/notificationService";
import { loadChallengeConfig, saveChallengeConfig } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "ScheduledSetup">;

function nextSuggestedSlot(existing: string[]): string {
  const set = new Set(existing);
  for (let mins = 6 * 60; mins <= 22 * 60; mins += 30) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const token = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    if (!set.has(token)) {
      return token;
    }
  }
  return "08:00";
}

export function ScheduledSetupScreen({ navigation }: Props) {
  const { colors, isRtl, t } = useAppPreferences();
  const [enabled, setEnabled] = useState(false);
  const [times, setTimes] = useState<string[]>(["08:00", "20:00"]);
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    void loadChallengeConfig().then((c) => {
      setEnabled(c.scheduled.enabled);
      setTimes(c.scheduled.times.length > 0 ? [...c.scheduled.times] : ["08:00", "20:00"]);
    });
  }, []);

  const dismissNotice = () => setNotice(null);

  const save = () => {
    void (async () => {
      const base = await loadChallengeConfig();
      const sorted = uniqueSortedTimes(times);
      if (enabled && sorted.length === 0) {
        setNotice({ title: t("scheduled.saveErrorTitle"), message: t("scheduled.errorNoTimes") });
        return;
      }
      const nextTimes = sorted.length > 0 ? sorted : base.scheduled.times;
      const next = {
        ...base,
        scheduled: { enabled, times: nextTimes },
      };
      const errors = validateChallengeConfig(next);
      if (errors.length > 0) {
        setNotice({ title: t("scheduled.saveErrorTitle"), message: errors.join("\n") });
        return;
      }
      await saveChallengeConfig(next);
      await registerForPushNotificationsAsync();
      await applyChallengeNotificationSchedule(next);
      setNotice({ title: t("scheduled.saveOkTitle"), message: t("scheduled.saveOkBody") });
    })();
  };

  const addTime = () => {
    setTimes((prev) => uniqueSortedTimes([...prev, nextSuggestedSlot(prev)]));
  };

  return (
    <Screen
      title={t("scheduled.title")}
      subtitle={t("scheduled.subtitle")}
      onBack={() => navigation.goBack()}
      fixedFooter={
        <View style={[styles.saveFooter, { backgroundColor: colors.background }]}>
          <PrimaryButton label={t("scheduled.save")} onPress={() => void save()} />
        </View>
      }
    >
      <SectionEyebrow>{t("scheduled.eyebrowToggle")}</SectionEyebrow>
      <AnimatedCard delay={70}>
        <View style={styles.toggleRow}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t("scheduled.enableLabel")}</Text>
          <Switch value={enabled} onValueChange={setEnabled} />
        </View>
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("scheduled.eyebrowTimes")}</SectionEyebrow>
      <AnimatedCard delay={120}>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 6 }]}>{t("scheduled.timesLabel")}</Text>
        <Text style={[styles.hint, { color: colors.textSecondary }, isRtl && styles.hintRtl]}>{t("scheduled.timesHint")}</Text>
        {times.map((time, i) => (
          <View key={`t-${i}`} style={styles.timeRow}>
            <View style={styles.timeRowField}>
              <TimePickerField
                value={time}
                onChange={(hhmm) => {
                  setTimes((prev) => uniqueSortedTimes(prev.map((t0, j) => (j === i ? hhmm : t0))));
                }}
              />
            </View>
            <IconButton
              icon="close"
              size={22}
              accessibilityLabel={t("scheduled.removeTimeA11y")}
              iconColor={colors.textSecondary}
              onPress={() => setTimes((prev) => prev.filter((_, j) => j !== i))}
            />
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={addTime}
          style={({ pressed }) => [
            styles.addRow,
            {
              borderColor: colors.primary,
              backgroundColor: pressed ? colors.primaryContainerPressed : colors.primaryContainer,
            },
          ]}
        >
          <MaterialCommunityIcons name="plus-circle-outline" size={22} color={colors.primary} />
          <Text style={[styles.addLabel, { color: colors.onPrimaryContainer }]}>{t("scheduled.addTime")}</Text>
        </Pressable>
      </AnimatedCard>
      <AppDialog
        visible={notice !== null}
        onDismiss={dismissNotice}
        title={notice?.title ?? ""}
        message={notice?.message ?? ""}
        actions={[{ label: t("common.ok"), variant: "primary", onPress: dismissNotice }]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fieldLabel: { fontSize: 14, fontWeight: "600", lineHeight: 20 },
  hint: { fontSize: 13, lineHeight: 18, marginBottom: 12 },
  hintRtl: { writingDirection: "rtl" },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeRowField: {
    flex: 1,
    minWidth: 0,
  },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 2,
    marginTop: 4,
  },
  addLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
  saveFooter: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
});
