import { StyleSheet, View } from "react-native";
import { SegmentedButtons, Switch, Text } from "react-native-paper";
import { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AnimatedCard } from "../components/AnimatedCard";
import { AppDialog, AppDialogAction } from "../components/AppDialog";
import { ChevronListRow } from "../components/ChevronListRow";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { cancelAllChallengeNotifications, registerForPushNotificationsAsync, scheduleTestChallengeNotification } from "../services/notificationService";
import { resetLocalData } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

export function SettingsScreen({ navigation }: Props) {
  const { colors, isRtl, language, reducedMotion, setLanguage, setReducedMotion, themeMode, setThemeMode, t } = useAppPreferences();
  const [notice, setNotice] = useState<{ title: string; message: string; actions?: AppDialogAction[] } | null>(null);

  const dismissNotice = () => setNotice(null);

  const onTestPermission = async () => {
    const granted = await registerForPushNotificationsAsync();
    if (!granted) {
      setNotice({ title: t("settings.notifDeniedTitle"), message: t("settings.notifDeniedBody") });
      return;
    }
    await scheduleTestChallengeNotification(4000);
    setNotice({ title: t("settings.notifTestOkTitle"), message: t("settings.notifTestOkBody") });
  };

  const resetData = async (resetOnboarding = false) => {
    await resetLocalData({ resetOnboarding });
    await cancelAllChallengeNotifications();
    setNotice({ title: t("settings.resetDoneTitle"), message: t("settings.resetDoneBody") });
  };

  const confirmReset = () => {
    setNotice({
      title: t("settings.resetConfirmTitle"),
      message: t("settings.resetConfirmBody"),
      actions: [
        { label: t("common.cancel"), onPress: dismissNotice },
        {
          label: t("settings.resetWithOnboarding"),
          onPress: () => {
            void resetData(true);
          },
        },
        {
          label: t("settings.resetConfirmAction"),
          variant: "primary",
          onPress: () => {
            void resetData(false);
          },
        },
      ],
    });
  };

  return (
    <Screen title={t("settings.title")} subtitle={t("settings.subtitle")} onBack={() => navigation.goBack()}>
      <SectionEyebrow>{t("settings.eyebrowPrivacy")}</SectionEyebrow>
      <AnimatedCard delay={70}>
        <Text style={[styles.cardHeading, { color: colors.textPrimary }, isRtl && styles.rtlText]}>{t("settings.dataPolicyHeading")}</Text>
        <Text style={[styles.body, { color: colors.textSecondary }, isRtl && styles.rtlText]}>{t("settings.dataPolicyBody")}</Text>
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("settings.eyebrowExperience")}</SectionEyebrow>
      <AnimatedCard delay={120}>
        <View style={styles.toggleRow}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }, isRtl && styles.rtlText]}>{t("settings.reducedMotion")}</Text>
          <Switch value={reducedMotion} onValueChange={setReducedMotion} />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.outline }]} />
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 8 }, isRtl && styles.rtlText]}>{t("settings.language")}</Text>
        <SegmentedButtons
          style={styles.segmentedButtons}
          value={language}
          onValueChange={(value) => setLanguage(value as "en" | "ar")}
          buttons={[
            { value: "en", label: "English" },
            { value: "ar", label: "العربية" },
          ]}
        />
        <View style={[styles.divider, { backgroundColor: colors.outline }]} />
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 8 }, isRtl && styles.rtlText]}>{t("settings.theme")}</Text>
        <SegmentedButtons
          style={styles.segmentedButtons}
          value={themeMode}
          onValueChange={(value) => setThemeMode(value as "dark" | "light")}
          buttons={[
            { value: "dark", label: t("settings.themeDark") },
            { value: "light", label: t("settings.themeLight") },
          ]}
        />
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("settings.eyebrowActions")}</SectionEyebrow>
      <View style={styles.actions}>
        <ChevronListRow icon="bell-ring-outline" label={t("settings.testNotif")} onPress={() => void onTestPermission()} />
        <ChevronListRow
          icon="backup-restore"
          label={t("settings.resetData")}
          onPress={confirmReset}
        />
      </View>

      <AppDialog
        visible={notice !== null}
        onDismiss={dismissNotice}
        title={notice?.title ?? ""}
        message={notice?.message ?? ""}
        actions={notice?.actions ?? [{ label: t("common.ok"), variant: "primary", onPress: dismissNotice }]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardHeading: { fontSize: 17, fontWeight: "700", marginBottom: 8 },
  body: { fontSize: 14, lineHeight: 20 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  fieldLabel: { fontSize: 14, fontWeight: "600" },
  segmentedButtons: {
    direction: "ltr",
  },
  rtlText: {
    writingDirection: "rtl",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 14,
    opacity: 0.85,
  },
  actions: {
    marginBottom: 8,
  },
});
