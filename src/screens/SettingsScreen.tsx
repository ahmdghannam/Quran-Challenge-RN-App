import { StyleSheet, View } from "react-native";
import { SegmentedButtons, Switch, Text } from "react-native-paper";
import { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { getDirectionalTextStyle } from "../components/DirectionalText";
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
  const {
    colors,
    direction,
    language,
    languageFollowSystem,
    setLanguageFollowSystem,
    reducedMotion,
    setLanguage,
    setReducedMotion,
    themeMode,
    themeFollowSystem,
    setThemeFollowSystem,
    setThemeMode,
    t,
  } = useAppPreferences();
  const [notice, setNotice] = useState<{ title: string; message: string; actions?: AppDialogAction[] } | null>(null);

  const dismissNotice = () => setNotice(null);

  const onTestPermission = async () => {
    try {
      const granted = await registerForPushNotificationsAsync();
      if (!granted) {
        setNotice({ title: t("settings.notifDeniedTitle"), message: t("settings.notifDeniedBody") });
        return;
      }
      await scheduleTestChallengeNotification(4000);
      setNotice({ title: t("settings.notifTestOkTitle"), message: t("settings.notifTestOkBody") });
    } catch (error) {
      console.error("Failed to send a test challenge notification", error);
      setNotice({
        title: t("notifications.setupErrorTitle"),
        message: t("notifications.setupErrorBody"),
      });
    }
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
    <Screen title={t("settings.title")} onBack={() => navigation.goBack()}>
      <Text style={[styles.intro, { color: colors.textSecondary }, getDirectionalTextStyle(direction)]}>
        {t("settings.subtitle")}
      </Text>
      <SectionEyebrow>{t("settings.eyebrowPrivacy")}</SectionEyebrow>
      <AnimatedCard delay={70}>
        <Text style={[styles.cardHeading, { color: colors.textPrimary }, getDirectionalTextStyle(direction)]}>
          {t("settings.dataPolicyHeading")}
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }, getDirectionalTextStyle(direction)]}>
          {t("settings.dataPolicyBody")}
        </Text>
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("settings.eyebrowExperience")}</SectionEyebrow>
      <AnimatedCard delay={120}>
        <View style={styles.toggleRow}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }, getDirectionalTextStyle(direction)]}>{t("settings.reducedMotion")}</Text>
          <Switch
            accessibilityLabel={t("settings.reducedMotion")}
            value={reducedMotion}
            onValueChange={setReducedMotion}
          />
        </View>
        <View style={[styles.divider, { backgroundColor: colors.outline }]} />
        <View style={styles.toggleRow}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }, getDirectionalTextStyle(direction)]}>{t("settings.syncLanguageWithDevice")}</Text>
          <Switch
            accessibilityLabel={t("settings.syncLanguageWithDevice")}
            value={languageFollowSystem}
            onValueChange={setLanguageFollowSystem}
          />
        </View>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 8 }, getDirectionalTextStyle(direction)]}>{t("settings.language")}</Text>
        <SegmentedButtons
          style={[styles.segmentedButtons, languageFollowSystem && styles.segmentedMuted]}
          value={language}
          onValueChange={(value) => setLanguage(value as "en" | "ar")}
          buttons={[
            { value: "en", label: "English", labelStyle: { ...getDirectionalTextStyle("ltr"), textAlign: "center" }, disabled: languageFollowSystem },
            { value: "ar", label: "العربية", labelStyle: { ...getDirectionalTextStyle("rtl"), textAlign: "center" }, disabled: languageFollowSystem },
          ]}
        />
        <View style={[styles.divider, { backgroundColor: colors.outline }]} />
        <View style={styles.toggleRow}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }, getDirectionalTextStyle(direction)]}>{t("settings.syncThemeWithDevice")}</Text>
          <Switch
            accessibilityLabel={t("settings.syncThemeWithDevice")}
            value={themeFollowSystem}
            onValueChange={setThemeFollowSystem}
          />
        </View>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 8 }, getDirectionalTextStyle(direction)]}>{t("settings.theme")}</Text>
        <SegmentedButtons
          style={[styles.segmentedButtons, themeFollowSystem && styles.segmentedMuted]}
          value={themeMode}
          onValueChange={(value) => setThemeMode(value as "dark" | "light")}
          buttons={[
            { value: "dark", label: t("settings.themeDark"), labelStyle: { ...getDirectionalTextStyle(direction), textAlign: "center" }, disabled: themeFollowSystem },
            { value: "light", label: t("settings.themeLight"), labelStyle: { ...getDirectionalTextStyle(direction), textAlign: "center" }, disabled: themeFollowSystem },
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
  intro: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },
  cardHeading: { fontSize: 16, lineHeight: 22, fontWeight: "600", marginBottom: 8 },
  body: { fontSize: 14, lineHeight: 22 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  fieldLabel: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  segmentedButtons: {
    direction: "ltr",
  },
  segmentedMuted: {
    opacity: 0.5,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
    opacity: 0.65,
  },
  actions: {
    marginBottom: 8,
  },
});
