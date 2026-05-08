import { StyleSheet } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Text } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

export function HistoryScreen({ navigation }: Props) {
  const { colors } = useAppPreferences();
  return (
    <Screen title="History & Progress" subtitle="Track your growth daily" onBack={() => navigation.goBack()}>
      <AnimatedCard delay={80}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>No completed challenges yet</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Start an instant challenge to build your first streak and unlock momentum.
        </Text>
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "700", marginBottom: 10 },
  body: { fontSize: 15, lineHeight: 21 },
});
