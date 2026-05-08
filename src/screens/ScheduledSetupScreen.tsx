import { useState } from "react";
import { Alert, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Switch, Text, TextInput } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";

type Props = NativeStackScreenProps<RootStackParamList, "ScheduledSetup">;

export function ScheduledSetupScreen({ navigation }: Props) {
  const [enabled, setEnabled] = useState(false);
  const [times, setTimes] = useState("08:00, 20:00");

  const save = () => {
    Alert.alert("Saved", `Scheduled reminders ${enabled ? "enabled" : "disabled"} at ${times}`);
  };

  return (
    <Screen title="Scheduled Challenge" subtitle="Daily fixed-time reminders" onBack={() => navigation.goBack()}>
      <AnimatedCard delay={70}>
        <Text style={styles.label}>Enable scheduled reminders</Text>
        <Switch value={enabled} onValueChange={setEnabled} />
      </AnimatedCard>
      <AnimatedCard delay={120}>
        <Text style={styles.label}>Times (HH:mm, comma-separated)</Text>
        <TextInput
          mode="outlined"
          value={times}
          onChangeText={setTimes}
          placeholder="08:00, 20:00"
          textColor={colors.textPrimary}
          style={styles.input}
        />
      </AnimatedCard>
      <PrimaryButton label="Save Schedule" onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textPrimary, marginBottom: 10, fontWeight: "600" },
  input: { backgroundColor: colors.surfaceAlt },
});
