import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useScreenTopInset } from "../hooks/useScreenTopInset";
import { Chip } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { setOnboardingComplete } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { layout } from "../theme/layout";

export type OnboardingPanelProps = {
  onContinue: () => void | Promise<void>;
};

/** UI only — parent decides navigation vs app gate (avoids linking stealing first paint). */
export function OnboardingPanel({ onContinue }: OnboardingPanelProps) {
  const { colors, direction, reducedMotion, themeMode, t } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const screenTopInset = useScreenTopInset();
  const startInset = direction === "rtl" ? insets.right : insets.left;
  const endInset = direction === "rtl" ? insets.left : insets.right;

  const heroColors = useMemo(
    () =>
      themeMode === "dark"
        ? (["#1F3B2B", "#121826", colors.background] as const)
        : (["#C8EAD8", "#E4ECF5", colors.background] as const),
    [colors.background, themeMode]
  );

  return (
    <Screen padded={false} fullBleedTop>
      <LinearGradient
        colors={[...heroColors]}
        style={[
          styles.hero,
          {
            paddingTop: screenTopInset + layout.onboardingHeroContentOffset,
            paddingStart: Math.max(startInset, layout.screenHorizontalGutter),
            paddingEnd: Math.max(endInset, layout.screenHorizontalGutter),
          },
        ]}
      >
        <Animated.View entering={reducedMotion ? undefined : FadeIn.duration(500)}>
          <Chip compact style={[styles.chip, { backgroundColor: colors.surfaceAlt }]} textStyle={{ color: colors.textPrimary }}>
            {t("onboarding.chip")}
          </Chip>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t("onboarding.appName")}</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>{t("onboarding.heroBody")}</Text>
        </Animated.View>
      </LinearGradient>
      <View
        style={[
          styles.content,
          {
            paddingStart: Math.max(startInset, layout.screenHorizontalGutter),
            paddingEnd: Math.max(endInset, layout.screenHorizontalGutter),
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        <SectionEyebrow>{t("onboarding.eyebrow")}</SectionEyebrow>
        <AnimatedCard variant="featured" delay={120}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{t("onboarding.cardTitle")}</Text>
          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>{t("onboarding.cardBody")}</Text>
        </AnimatedCard>
        <AnimatedCard delay={150}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{t("onboarding.remindersTitle")}</Text>
          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>{t("onboarding.remindersBody")}</Text>
          <Text style={[styles.privacyBody, { color: colors.textSecondary }]}>{t("onboarding.privacyBody")}</Text>
        </AnimatedCard>
        <Animated.View entering={reducedMotion ? undefined : FadeInDown.delay(180).duration(450)}>
          <PrimaryButton label={t("onboarding.cta")} onPress={() => void onContinue()} />
        </Animated.View>
      </View>
    </Screen>
  );
}

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

export function OnboardingScreen({ navigation }: Props) {
  return (
    <OnboardingPanel
      onContinue={async () => {
        await setOnboardingComplete();
        navigation.replace("Home");
      }}
    />
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  chip: {
    alignSelf: "flex-start",
    marginBottom: 14,
  },
  title: { fontSize: 32, fontWeight: "800", marginBottom: 10, letterSpacing: -0.5 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "500" },
  content: {
    paddingTop: 20,
  },
  cardTitle: { fontSize: 17, fontWeight: "700", marginBottom: 8, lineHeight: 24 },
  cardBody: { fontSize: 14, lineHeight: 21 },
  privacyBody: { fontSize: 13, lineHeight: 20, marginTop: 10, fontWeight: "600" },
});
