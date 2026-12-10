import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { TextInput, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { DirectionalText as Text } from "../components/DirectionalText";
import { RootStackParamList } from "../navigation/types";
import { useAppPreferences } from "../state/appPreferences";
import type { SessionQuestionType } from "../types/challenge";

type Props = NativeStackScreenProps<RootStackParamList, "SessionSetup">;

const DEFAULT_ROUNDS = 5;
const MIN_ROUNDS = 1;
const MAX_ROUNDS = 50;

export function SessionSetupScreen({ navigation }: Props) {
  const { colors, isRtl, t } = useAppPreferences();
  const paperTheme = useTheme();
  const inputTheme = {
    ...paperTheme,
    colors: { ...paperTheme.colors, surface: colors.surfaceAlt },
  };

  const [roundsRaw, setRoundsRaw] = useState(String(DEFAULT_ROUNDS));
  const [questionKinds, setQuestionKinds] = useState<SessionQuestionType[]>(["guessSurah"]);

  const toggleQuestionKind = (kind: SessionQuestionType) => {
    setQuestionKinds((prev) => {
      const has = prev.includes(kind);
      if (has && prev.length === 1) {
        return prev;
      }
      if (has) {
        return prev.filter((k) => k !== kind);
      }
      return [...prev, kind];
    });
  };

  const sessionTotal = useMemo(() => {
    const n = parseInt(roundsRaw.replace(/\D/g, ""), 10);
    if (Number.isNaN(n)) {
      return DEFAULT_ROUNDS;
    }
    return Math.min(MAX_ROUNDS, Math.max(MIN_ROUNDS, n));
  }, [roundsRaw]);

  const start = () => {
    navigation.navigate("Challenge", {
      mode: "instant",
      sessionTotal,
      sessionQuestionKinds: questionKinds,
    });
  };

  return (
    <Screen title={t("sessionSetup.title")} onBack={() => navigation.goBack()} keyboardAvoiding>
      <Text style={[styles.screenIntro, { color: colors.textSecondary }]}>{t("sessionSetup.subtitle")}</Text>
      <SectionEyebrow marginBottom={8}>{t("sessionSetup.roundsLabel")}</SectionEyebrow>
      <AnimatedCard variant="featured" delay={30}>
        <Text style={[styles.hint, { color: colors.textSecondary }]}>{t("sessionSetup.roundsHint")}</Text>
        <TextInput
          mode="outlined"
          accessibilityLabel={t("sessionSetup.roundsLabel")}
          keyboardType="number-pad"
          value={roundsRaw}
          onChangeText={setRoundsRaw}
          textColor={colors.textPrimary}
          theme={inputTheme}
          style={styles.input}
          contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
          placeholder={String(DEFAULT_ROUNDS)}
        />
      </AnimatedCard>

      <SectionEyebrow marginBottom={8}>{t("sessionSetup.questionTypeLabel")}</SectionEyebrow>
      <AnimatedCard delay={50}>
        <Text style={[styles.typesHint, { color: colors.textSecondary }]}>{t("sessionSetup.questionTypesHint")}</Text>
        <View style={styles.optionList}>
          <QuestionTypeRow
            active={questionKinds.includes("guessSurah")}
            label={t("sessionSetup.typeGuessSurah")}
            onPress={() => toggleQuestionKind("guessSurah")}
            colors={colors}
            direction={isRtl ? "rtl" : "ltr"}
          />
          <QuestionTypeRow
            active={questionKinds.includes("missingWord")}
            label={t("sessionSetup.typeMissingWord")}
            onPress={() => toggleQuestionKind("missingWord")}
            colors={colors}
            direction={isRtl ? "rtl" : "ltr"}
            last
          />
        </View>
      </AnimatedCard>

      <PrimaryButton label={t("sessionSetup.start")} onPress={start} />
    </Screen>
  );
}

function QuestionTypeRow({
  active,
  label,
  onPress,
  colors,
  direction,
  last = false,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  colors: ReturnType<typeof useAppPreferences>["colors"];
  direction: "ltr" | "rtl";
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionRow,
        {
          direction,
          backgroundColor: pressed ? colors.surfaceAlt : "transparent",
          borderBottomColor: colors.outline,
          borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={active ? "checkbox-marked-outline" : "checkbox-blank-outline"}
        size={20}
        color={active ? colors.primary : colors.textSecondary}
      />
      <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screenIntro: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },
  hint: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
    marginBottom: 12,
  },
  typesHint: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "400",
    marginBottom: 12,
  },
  input: {
    marginBottom: 4,
  },
  inputContent: {
    textAlign: "left",
    writingDirection: "ltr",
  },
  inputContentRtl: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  optionList: {
    gap: 0,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  optionLabel: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500",
  },
});
