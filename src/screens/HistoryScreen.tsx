import { StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Text } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

export function HistoryScreen({ navigation }: Props) {
  return (
    <Screen title="History & Progress" subtitle="Track your growth daily" onBack={() => navigation.goBack()}>
      <AnimatedCard delay={80}>
        <Text style={styles.title}>No completed challenges yet</Text>
        <Text style={styles.body}>Start an instant challenge to build your first streak and unlock momentum.</Text>
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: "700", marginBottom: 10 },
  body: { color: colors.textSecondary, fontSize: 15, lineHeight: 21 },
});
