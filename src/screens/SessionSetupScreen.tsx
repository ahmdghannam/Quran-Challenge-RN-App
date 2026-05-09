import { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { ComponentProps } from "react";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { TextInput, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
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
    <Screen title={t("sessionSetup.title")} subtitle={t("sessionSetup.subtitle")} onBack={() => navigation.goBack()} keyboardAvoiding>
      <SectionEyebrow marginBottom={10}>{t("sessionSetup.roundsLabel")}</SectionEyebrow>
      <AnimatedCard variant="featured" delay={30}>
        <Text style={[styles.hint, { color: colors.textSecondary }]}>{t("sessionSetup.roundsHint")}</Text>
        <TextInput
          mode="outlined"
          keyboardType="number-pad"
          value={roundsRaw}
          onChangeText={setRoundsRaw}
          textColor={colors.textPrimary}
          theme={inputTheme}
          style={styles.input}
          placeholder={String(DEFAULT_ROUNDS)}
        />
      </AnimatedCard>

      <SectionEyebrow marginBottom={10}>{t("sessionSetup.questionTypeLabel")}</SectionEyebrow>
      <AnimatedCard delay={50}>
        <Text style={[styles.typesHint, { color: colors.textSecondary }]}>{t("sessionSetup.questionTypesHint")}</Text>
        <View style={[styles.modeRow, { direction: isRtl ? "rtl" : "ltr" }]}>
          <ModeChip
            active={questionKinds.includes("guessSurah")}
            label={t("sessionSetup.typeGuessSurah")}
            icon="book-search-outline"
            onPress={() => toggleQuestionKind("guessSurah")}
            colors={colors}
          />
          <ModeChip
            active={questionKinds.includes("missingWord")}
            label={t("sessionSetup.typeMissingWord")}
            icon="alphabetical-variant"
            onPress={() => toggleQuestionKind("missingWord")}
            colors={colors}
          />
        </View>
      </AnimatedCard>

      <PrimaryButton label={t("sessionSetup.start")} onPress={start} />
    </Screen>
  );
}

function ModeChip({
  active,
  label,
  icon,
  onPress,
  colors,
}: {
  active: boolean;
  label: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>["name"];
  onPress: () => void;
  colors: ReturnType<typeof useAppPreferences>["colors"];
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.modeChip,
        {
          borderColor: active ? colors.primary : colors.outline,
          backgroundColor: pressed ? colors.surfaceAlt : active ? colors.primaryContainer : colors.surface,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={20} color={active ? colors.primary : colors.textSecondary} />
      <Text style={[styles.modeChipLabel, { color: active ? colors.onPrimaryContainer : colors.textPrimary }]} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "500",
    marginBottom: 12,
  },
  typesHint: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "500",
    marginBottom: 12,
  },
  input: {
    marginBottom: 4,
  },
  modeRow: {
    flexDirection: "row",
    gap: 10,
  },
  modeChip: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  modeChipLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
  },
});
