import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Chip, Text } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { useAppPreferences } from "../state/appPreferences";

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

export function OnboardingScreen({ navigation }: Props) {
  const { colors, themeMode } = useAppPreferences();

  const heroColors = useMemo(
    () =>
      themeMode === "dark"
        ? (["#1F3B2B", "#121826", colors.background] as const)
        : (["#C8EAD8", "#E4ECF5", colors.background] as const),
    [colors.background, themeMode]
  );

  return (
    <Screen padded={false} scrollable={false}>
      <LinearGradient colors={[...heroColors]} style={styles.hero}>
        <Animated.View entering={FadeIn.duration(500)}>
          <Chip
            compact
            style={[styles.chip, { backgroundColor: colors.surfaceAlt }]}
            textStyle={{ color: colors.textPrimary }}
          >
            No login required
          </Chip>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Quran Challenge</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Train your memory with daily Ayah-based Surah guess challenges.
          </Text>
        </Animated.View>
      </LinearGradient>
      <View style={styles.content}>
        <AnimatedCard delay={120}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Modern, focused, and gamified</Text>
          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
            Instant play, scheduled reminders, and random surprise challenges with smooth interactions.
          </Text>
        </AnimatedCard>
        <Animated.View entering={FadeInDown.delay(180).duration(450)}>
          <PrimaryButton label="Start Journey" onPress={() => navigation.replace("Home")} />
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 20,
    paddingTop: 36,
    paddingBottom: 26,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  chip: {
    alignSelf: "flex-start",
    marginBottom: 14,
  },
  title: { fontSize: 36, fontWeight: "800", marginBottom: 10 },
  body: { fontSize: 16, lineHeight: 24 },
  content: {
    padding: 16,
    marginTop: 16,
    flex: 1,
  },
  cardTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  cardBody: { fontSize: 14, lineHeight: 21 },
});
