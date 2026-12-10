import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useScreenTopInset } from "../hooks/useScreenTopInset";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { setOnboardingComplete } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { DirectionalText as Text } from "../components/DirectionalText";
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
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{t("onboarding.eyebrow")}</Text>
        <View style={[styles.featureList, { borderColor: colors.outline }]}>
          <FeatureRow
            icon="book-open-page-variant"
            title={t("onboarding.cardTitle")}
            body={t("onboarding.cardBody")}
          />
          <View style={[styles.divider, { backgroundColor: colors.outline }]} />
          <FeatureRow
            icon="calendar-clock"
            title={t("onboarding.remindersTitle")}
            body={t("onboarding.remindersBody")}
          />
        </View>
        <View style={styles.privacyNote}>
          <MaterialCommunityIcons name="lock-outline" size={18} color={colors.textSecondary} />
          <Text style={[styles.privacyBody, { color: colors.textSecondary }]}>{t("onboarding.privacyBody")}</Text>
        </View>
        <PrimaryButton label={t("onboarding.cta")} onPress={() => void onContinue()} />
      </View>
    </Screen>
  );
}

function FeatureRow({ icon, title, body }: { icon: "book-open-page-variant" | "calendar-clock"; title: string; body: string }) {
  const { colors, direction } = useAppPreferences();
  return (
    <View style={[styles.featureRow, { direction }]}>
      <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      <View style={styles.featureCopy}>
        <Text style={[styles.featureTitle, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.featureBody, { color: colors.textSecondary }]}>{body}</Text>
      </View>
    </View>
  );
}

type Props = NativeStackScreenProps<RootStackParamList, "Onboarding">;

export function OnboardingScreen({ navigation }: Props) {
  return (
    <OnboardingPanel
      onContinue={async () => {
        await setOnboardingComplete();
        navigation.replace("MainTabs", { screen: "Home" });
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
  sectionLabel: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  featureList: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 16,
  },
  featureCopy: {
    flex: 1,
    minWidth: 0,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
    lineHeight: 24,
  },
  featureBody: {
    fontSize: 14,
    lineHeight: 22,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  privacyNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 16,
    marginBottom: 20,
  },
  privacyBody: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
  },
});
