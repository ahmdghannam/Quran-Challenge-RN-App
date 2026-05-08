import { Alert, StyleSheet, Text } from "react-native";
import { Switch } from "react-native-paper";
import { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { registerForPushNotificationsAsync } from "../services/notificationService";
import { colors } from "../theme/colors";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

export function SettingsScreen({ navigation }: Props) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const onTestPermission = async () => {
    const granted = await registerForPushNotificationsAsync();
    Alert.alert("Notifications", granted ? "Permissions granted." : "Permissions not granted.");
  };

  return (
    <Screen title="Settings" subtitle="Private by default" onBack={() => navigation.goBack()}>
      <AnimatedCard delay={70}>
        <Text style={styles.title}>Data policy</Text>
        <Text style={styles.body}>No account, no personal data, and all progress remains on this device.</Text>
      </AnimatedCard>
      <AnimatedCard delay={120}>
        <Text style={styles.toggleLabel}>Reduced motion</Text>
        <Switch value={reducedMotion} onValueChange={setReducedMotion} />
      </AnimatedCard>
      <PrimaryButton label="Test Notification Permission" onPress={() => void onTestPermission()} />
      <PrimaryButton label="Reset Local Data" onPress={() => Alert.alert("Reset", "Data reset flow coming next.")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: "700", marginBottom: 8 },
  body: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  toggleLabel: { color: colors.textPrimary, marginBottom: 8, fontWeight: "600" },
});
