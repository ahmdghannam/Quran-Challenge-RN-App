import { useState } from "react";
import { Alert, StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SegmentedButtons, Switch, Text, TextInput } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";

type Props = NativeStackScreenProps<RootStackParamList, "RandomSetup">;

export function RandomSetupScreen({ navigation }: Props) {
  const [enabled, setEnabled] = useState(false);
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("22:00");
  const [count, setCount] = useState("2");

  return (
    <Screen title="Random Challenge" subtitle="Surprise yourself during the day" onBack={() => navigation.goBack()}>
      <AnimatedCard delay={70}>
        <Text style={styles.label}>Enable random reminders</Text>
        <Switch value={enabled} onValueChange={setEnabled} />
      </AnimatedCard>
      <AnimatedCard delay={110}>
        <Text style={styles.label}>Window start and end</Text>
        <TextInput mode="outlined" value={start} onChangeText={setStart} label="Start (HH:mm)" style={styles.input} />
        <TextInput mode="outlined" value={end} onChangeText={setEnd} label="End (HH:mm)" style={styles.input} />
      </AnimatedCard>
      <AnimatedCard delay={150}>
        <Text style={styles.label}>Challenges per day</Text>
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
        label="Save Random Setup"
        onPress={() => Alert.alert("Saved", `${count} random challenges/day between ${start}-${end}`)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textPrimary, marginBottom: 10, fontWeight: "600" },
  input: {
    backgroundColor: colors.surfaceAlt,
    marginBottom: 10,
  },
});
