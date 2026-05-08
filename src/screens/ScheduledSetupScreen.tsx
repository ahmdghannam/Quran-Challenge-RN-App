import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Switch, TextInput, useTheme } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "ScheduledSetup">;

export function ScheduledSetupScreen({ navigation }: Props) {
  const { colors, t } = useAppPreferences();
  const paperTheme = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [times, setTimes] = useState("08:00, 20:00");

  const save = () => {
    Alert.alert("Saved", `Scheduled reminders ${enabled ? "enabled" : "disabled"} at ${times}`);
  };

  const inputTheme = {
    ...paperTheme,
    colors: { ...paperTheme.colors, surface: colors.surfaceAlt },
  };

  return (
    <Screen title={t("scheduled.title")} subtitle={t("scheduled.subtitle")} onBack={() => navigation.goBack()}>
      <SectionEyebrow>{t("scheduled.eyebrowToggle")}</SectionEyebrow>
      <AnimatedCard delay={70}>
        <View style={styles.toggleRow}>
          <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t("scheduled.enableLabel")}</Text>
          <Switch value={enabled} onValueChange={setEnabled} />
        </View>
      </AnimatedCard>

      <SectionEyebrow marginBottom={12}>{t("scheduled.eyebrowTimes")}</SectionEyebrow>
      <AnimatedCard delay={120}>
        <Text style={[styles.fieldLabel, { color: colors.textPrimary, marginBottom: 10 }]}>{t("scheduled.timesLabel")}</Text>
        <TextInput
          mode="outlined"
          value={times}
          onChangeText={setTimes}
          placeholder="08:00, 20:00"
          placeholderTextColor={colors.textSecondary}
          textColor={colors.textPrimary}
          theme={inputTheme}
          style={styles.input}
        />
      </AnimatedCard>
      <PrimaryButton label={t("scheduled.save")} onPress={save} />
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
  input: { marginBottom: 4 },
});
