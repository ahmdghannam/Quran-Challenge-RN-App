import { StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

export function HistoryScreen({ navigation }: Props) {
  const { colors, t } = useAppPreferences();
  return (
    <Screen title={t("history.title")} subtitle={t("history.subtitle")} onBack={() => navigation.goBack()}>
      <SectionEyebrow>{t("history.eyebrow")}</SectionEyebrow>
      <AnimatedCard variant="featured" delay={80}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="chart-timeline-variant" size={44} color={colors.primary} style={styles.emptyIcon} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t("history.emptyTitle")}</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>{t("history.emptyBody")}</Text>
        </View>
      </AnimatedCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  emptyIcon: {
    marginBottom: 16,
    opacity: 0.9,
  },
  title: { fontSize: 17, fontWeight: "700", marginBottom: 10, textAlign: "center" },
  body: { fontSize: 15, lineHeight: 22, textAlign: "center", maxWidth: 320 },
});
