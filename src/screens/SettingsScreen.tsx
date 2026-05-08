import { Alert, StyleSheet } from "react-native";
import { SegmentedButtons, Switch, Text } from "react-native-paper";
import { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { registerForPushNotificationsAsync } from "../services/notificationService";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

export function SettingsScreen({ navigation }: Props) {
  const { colors, language, setLanguage, themeMode, setThemeMode, t } = useAppPreferences();
  const [reducedMotion, setReducedMotion] = useState(false);
  const onTestPermission = async () => {
    const granted = await registerForPushNotificationsAsync();
    Alert.alert("Notifications", granted ? "Permissions granted." : "Permissions not granted.");
  };

  return (
    <Screen title={t("settings.title")} subtitle={t("settings.subtitle")} onBack={() => navigation.goBack()}>
      <AnimatedCard delay={70}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Data policy</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>No account, no personal data, and all progress remains on this device.</Text>
      </AnimatedCard>
      <AnimatedCard delay={120}>
        <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>Reduced motion</Text>
        <Switch value={reducedMotion} onValueChange={setReducedMotion} />
      </AnimatedCard>
      <AnimatedCard delay={150}>
        <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>{t("settings.language")}</Text>
        <SegmentedButtons
          value={language}
          onValueChange={(value) => setLanguage(value as "en" | "ar")}
          buttons={[
            { value: "en", label: "English" },
            { value: "ar", label: "العربية" },
          ]}
        />
      </AnimatedCard>
      <AnimatedCard delay={180}>
        <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>{t("settings.theme")}</Text>
        <SegmentedButtons
          value={themeMode}
          onValueChange={(value) => setThemeMode(value as "dark" | "light")}
          buttons={[
            { value: "dark", label: t("settings.themeDark") },
            { value: "light", label: t("settings.themeLight") },
          ]}
        />
      </AnimatedCard>
      <PrimaryButton label="Test Notification Permission" onPress={() => void onTestPermission()} />
      <PrimaryButton label="Reset Local Data" onPress={() => Alert.alert("Reset", "Data reset flow coming next.")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  body: { fontSize: 14, lineHeight: 20 },
  toggleLabel: { marginBottom: 8, fontWeight: "600" },
});
