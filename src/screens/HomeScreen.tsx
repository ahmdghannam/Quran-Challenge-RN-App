import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { HomeBottomNav } from "../components/HomeBottomNav";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export function HomeScreen({ navigation }: Props) {
  const { colors, t } = useAppPreferences();

  return (
    <Screen title={t("home.title")} subtitle={t("home.subtitle")} scrollable={false} respectBottomInset={false}>
      <AnimatedCard delay={40}>
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{t("home.today")}</Text>
        <Text style={[styles.cardText, { color: colors.textSecondary }]}>{t("home.noChallenge")}</Text>
      </AnimatedCard>
      <AnimatedCard delay={90} style={styles.groupCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t("home.scheduling")}</Text>
        <PrimaryButton label="Set Scheduled Challenge" onPress={() => navigation.navigate("ScheduledSetup")} />
        <PrimaryButton label="Set Random Challenge" onPress={() => navigation.navigate("RandomSetup")} />
      </AnimatedCard>
      <HomeBottomNav
        labels={{ play: t("home.play"), history: t("home.history"), settings: t("home.settings") }}
        onPlay={() => navigation.navigate("Challenge", { mode: "instant" })}
        onHistory={() => navigation.navigate("History")}
        onSettings={() => navigation.navigate("Settings")}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  cardText: { fontSize: 14, lineHeight: 20 },
  sectionTitle: { fontSize: 16, marginBottom: 12, fontWeight: "700" },
  groupCard: { marginBottom: 10 },
});
