import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Switch } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { AppDialog } from "../components/AppDialog";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { DirectionalText as Text } from "../components/DirectionalText";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { TimePickerField } from "../components/TimePickerField";
import { RootStackParamList } from "../navigation/types";
import { validateChallengeConfig } from "../services/challengeScheduler";
import { applyChallengeNotificationSchedule, registerForPushNotificationsAsync } from "../services/notificationService";
import { loadChallengeConfig, saveChallengeConfig } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "RandomSetup">;

export function RandomSetupScreen({ navigation }: Props) {
  const { colors, direction, t } = useAppPreferences();
  const [enabled, setEnabled] = useState(false);
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("22:00");
  const [count, setCount] = useState("2");
  const [notice, setNotice] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    void loadChallengeConfig().then((c) => {
      setEnabled(c.random.enabled);
      setStart(c.random.windowStart);
      setEnd(c.random.windowEnd);
      setCount(String(c.random.triggersPerDay));
    });
  }, []);

  const dismissNotice = () => setNotice(null);
  const save = () => {
    void (async () => {
      const base = await loadChallengeConfig();
      const n = parseInt(count, 10);
      const triggersPerDay = Number.isFinite(n) && n > 0 ? n : base.random.triggersPerDay;
      const next = {
        ...base,
        random: {
          enabled,
          windowStart: start.trim(),
          windowEnd: end.trim(),
          triggersPerDay,
        },
      };
      const errors = validateChallengeConfig(next);
      if (errors.length > 0) {
        setNotice({ title: t("random.saveErrorTitle"), message: errors.join("\n") });
        return;
      }
      try {
        await saveChallengeConfig(next);
        await registerForPushNotificationsAsync();
        await applyChallengeNotificationSchedule(next);
        setNotice({ title: t("random.saveOkTitle"), message: t("random.saveOkBody") });
      } catch (error) {
        console.error("Failed to save random challenges", error);
        setNotice({
          title: t("notifications.setupErrorTitle"),
          message: t("notifications.setupErrorBody"),
        });
      }
    })();
  };

  return (
    <Screen
      title={t("random.title")}
      onBack={() => navigation.goBack()}
      fixedFooter={
        <View style={[styles.saveFooter, { backgroundColor: colors.background }]}>
          <PrimaryButton label={t("random.save")} onPress={save} />
        </View>
      }
    >
      <Text style={[styles.screenIntro, { color: colors.textSecondary }]}>{t("random.subtitle")}</Text>
      <SectionEyebrow>{t("random.eyebrowToggle")}</SectionEyebrow>
      <AnimatedCard delay={70}>
        <View style={[styles.toggleRow, { direction }]}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t("random.enableLabel")}</Text>
          <Switch
            value={enabled}
            onValueChange={setEnabled}
            accessibilityLabel={t("random.enableLabel")}
          />
        </View>
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("random.eyebrowWindow")}</SectionEyebrow>
      <AnimatedCard delay={110}>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 8 }]}>{t("random.windowLabel")}</Text>
        <Text style={[styles.hint, { color: colors.textSecondary }]}>{t("random.windowHint")}</Text>
        <TimePickerField label={t("random.windowStart")} value={start} onChange={setStart} />
        <TimePickerField label={t("random.windowEnd")} value={end} onChange={setEnd} />
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("random.eyebrowCount")}</SectionEyebrow>
      <AnimatedCard delay={150}>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 8 }]}>{t("random.countLabel")}</Text>
        <View style={[styles.countRow, { backgroundColor: colors.surfaceAlt, direction }]}>
          {(["1", "2", "3", "4"] as const).map((v) => {
            const selected = count === v;
            return (
              <Pressable
                key={v}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setCount(v)}
                style={({ pressed }) => [
                  styles.countCell,
                  {
                    backgroundColor: selected ? colors.primary : pressed ? colors.surface : "transparent",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.countCellLabel,
                    { color: selected ? colors.onPrimary : colors.textPrimary },
                  ]}
                >
                  {v}
                </Text>
              </Pressable>
            );
          })}
        </View>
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
  screenIntro: { fontSize: 15, lineHeight: 24, marginBottom: 20 },
  fieldLabel: { fontSize: 15, fontWeight: "500", lineHeight: 22 },
  hint: { fontSize: 14, lineHeight: 22, marginBottom: 12 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  countRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 4,
    width: "100%",
    padding: 4,
    borderRadius: 12,
  },
  countCell: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  countCellLabel: {
    fontSize: 16,
    fontWeight: "500",
  },
  saveFooter: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
});
