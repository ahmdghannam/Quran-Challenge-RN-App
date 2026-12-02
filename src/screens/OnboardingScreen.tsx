import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useScreenTopInset } from "../hooks/useScreenTopInset";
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
  const { colors, direction, t } = useAppPreferences();
  const insets = useSafeAreaInsets();
  const screenTopInset = useScreenTopInset();
  const startInset = direction === "rtl" ? insets.right : insets.left;
  const endInset = direction === "rtl" ? insets.left : insets.right;

  return (
    <Screen padded={false} fullBleedTop>
      <View
        style={[
          styles.hero,
          {
            backgroundColor: colors.surfaceAlt,
            paddingTop: screenTopInset + layout.onboardingHeroContentOffset,
            paddingStart: Math.max(startInset, layout.screenHorizontalGutter),
            paddingEnd: Math.max(endInset, layout.screenHorizontalGutter),
          },
        ]}
      >
        <View>
          <Text style={[styles.note, { color: colors.textSecondary }]}>{t("onboarding.chip")}</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t("onboarding.appName")}</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>{t("onboarding.heroBody")}</Text>
        </View>
      </View>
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
        <PrimaryButton label={t("onboarding.cta")} onPress={() => void onContinue()} />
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
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  note: { fontSize: 13, lineHeight: 20, marginBottom: 8 },
  title: { fontSize: 30, lineHeight: 40, fontWeight: "600", marginBottom: 8 },
  body: { fontSize: 16, lineHeight: 26, fontWeight: "400" },
  content: {
    paddingTop: 24,
  },
  cardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 4, lineHeight: 24 },
  cardBody: { fontSize: 14, lineHeight: 22 },
  privacyBody: { fontSize: 14, lineHeight: 22, marginTop: 12, fontWeight: "400" },
});
