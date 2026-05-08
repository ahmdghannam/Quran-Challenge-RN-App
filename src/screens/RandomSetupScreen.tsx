import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SegmentedButtons, Switch } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { AppDialog } from "../components/AppDialog";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { TimePickerField } from "../components/TimePickerField";
import { RootStackParamList } from "../navigation/types";
import { validateChallengeConfig } from "../services/challengeScheduler";
import { applyChallengeNotificationSchedule, registerForPushNotificationsAsync } from "../services/notificationService";
import { loadChallengeConfig, saveChallengeConfig } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "RandomSetup">;

export function RandomSetupScreen({ navigation }: Props) {
  const { colors, t } = useAppPreferences();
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

  return (
    <Screen title={t("random.title")} subtitle={t("random.subtitle")} onBack={() => navigation.goBack()}>
      <SectionEyebrow>{t("random.eyebrowToggle")}</SectionEyebrow>
      <AnimatedCard delay={70}>
        <View style={styles.toggleRow}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t("random.enableLabel")}</Text>
          <Switch value={enabled} onValueChange={setEnabled} />
        </View>
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("random.eyebrowWindow")}</SectionEyebrow>
      <AnimatedCard delay={110}>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 10 }]}>{t("random.windowLabel")}</Text>
        <TimePickerField label={t("random.windowStart")} value={start} onChange={setStart} />
        <TimePickerField label={t("random.windowEnd")} value={end} onChange={setEnd} />
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("random.eyebrowCount")}</SectionEyebrow>
      <AnimatedCard delay={150}>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 10 }]}>{t("random.countLabel")}</Text>
        <SegmentedButtons
          value={count}
          onValueChange={setCount}
          buttons={[
            { value: "1", label: "1" },
            { value: "2", label: "2" },
            { value: "3", label: "3" },
            { value: "4", label: "4" },
          ]}
        />
      </AnimatedCard>
      <PrimaryButton
        label={t("random.save")}
        onPress={() => {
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
            await saveChallengeConfig(next);
            await registerForPushNotificationsAsync();
            await applyChallengeNotificationSchedule(next);
            setNotice({ title: t("random.saveOkTitle"), message: t("random.saveOkBody") });
          })();
        }}
      />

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
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
});
