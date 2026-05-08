import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Chip, Text } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { colors } from "../theme/colors";

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

export function OnboardingScreen({ navigation }: Props) {
  return (
    <Screen padded={false} scrollable={false}>
      <LinearGradient colors={["#1F3B2B", "#121826", colors.background]} style={styles.hero}>
        <Animated.View entering={FadeIn.duration(500)}>
          <Chip compact style={styles.chip}>
            No login required
          </Chip>
          <Text style={styles.title}>Quran Challenge</Text>
          <Text style={styles.body}>Train your memory with daily Ayah-based Surah guess challenges.</Text>
        </Animated.View>
      </LinearGradient>
      <View style={styles.content}>
        <AnimatedCard delay={120}>
          <Text style={styles.cardTitle}>Modern, focused, and gamified</Text>
          <Text style={styles.cardBody}>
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
    backgroundColor: "#1F2A1F",
  },
  title: { color: colors.textPrimary, fontSize: 36, fontWeight: "800", marginBottom: 10 },
  body: { color: colors.textSecondary, fontSize: 16, lineHeight: 24 },
  content: {
    padding: 16,
    marginTop: 16,
    flex: 1,
  },
  cardTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: "700", marginBottom: 8 },
  cardBody: { color: colors.textSecondary, fontSize: 14, lineHeight: 21 },
});
