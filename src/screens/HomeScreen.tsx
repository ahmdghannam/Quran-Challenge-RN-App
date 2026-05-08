import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  return (
    <Screen title="Assalamu Alaikum" subtitle="Ready for your next challenge?">
      <AnimatedCard delay={40}>
        <Text style={styles.cardTitle}>Today at a glance</Text>
        <Text style={styles.cardText}>No challenge configured yet. Start instantly or set your daily rhythm.</Text>
      </AnimatedCard>
      <AnimatedCard delay={90} style={styles.groupCard}>
        <Text style={styles.sectionTitle}>Play</Text>
        <PrimaryButton label="Start Instant Challenge" onPress={() => navigation.navigate("Challenge", { mode: "instant" })} />
      </AnimatedCard>
      <AnimatedCard delay={130} style={styles.groupCard}>
        <Text style={styles.sectionTitle}>Challenge Scheduling</Text>
        <PrimaryButton label="Set Scheduled Challenge" onPress={() => navigation.navigate("ScheduledSetup")} />
        <PrimaryButton label="Set Random Challenge" onPress={() => navigation.navigate("RandomSetup")} />
      </AnimatedCard>
      <View style={styles.row}>
        <View style={styles.flex}>
          <PrimaryButton label="History" onPress={() => navigation.navigate("History")} />
        </View>
        <View style={styles.flex}>
          <PrimaryButton label="Settings" onPress={() => navigation.navigate("Settings")} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: "700", marginBottom: 8 },
  cardText: { color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  sectionTitle: { color: colors.textPrimary, fontSize: 16, marginBottom: 12, fontWeight: "700" },
  groupCard: { marginBottom: 10 },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  flex: {
    flex: 1,
  },
});
