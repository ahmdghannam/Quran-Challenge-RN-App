import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { TextInput, useTheme } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { DirectionalText as Text } from "../components/DirectionalText";
import { RootStackParamList } from "../navigation/types";
import { fetchRandomAyah } from "../services/quranApiService";
import { appendChallengeSession } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { AyahPayload } from "../types/challenge";
import { MISSING_WORD_RANDOM_TRIES, maskTokenAt, pickRandomAyahWord } from "../utils/ayahWords";
import { normalize } from "../utils/surahMatching";

type Props = NativeStackScreenProps<RootStackParamList, "WordRecall">;

const BLANK = "____";

function wordsMatch(user: string, expected: string): boolean {
  return normalize(user) === normalize(expected);
}

export function WordRecallScreen({ navigation }: Props) {
  const { colors, isRtl, reducedMotion, t } = useAppPreferences();
  const paperTheme = useTheme();
  const inputTheme = {
    ...paperTheme,
    colors: { ...paperTheme.colors, surface: colors.surfaceAlt },
  };

  const [loading, setLoading] = useState(true);
  const [ayah, setAyah] = useState<AyahPayload | null>(null);
  const [targetWord, setTargetWord] = useState<string | null>(null);
  const [maskedLine, setMaskedLine] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error" | null>(null);
  const [resolved, setResolved] = useState(false);
  const persistedCorrectRef = useRef(false);
  const referenceName = ayah ? (isRtl ? ayah.surahNameArabic || ayah.surahNameEnglish : ayah.surahNameEnglish) : "";

  const loadRound = useCallback(async () => {
    persistedCorrectRef.current = false;
    setLoading(true);
    setError(null);
    setAnswer("");
    setFeedback(null);
    setFeedbackTone(null);
    setResolved(false);
    setAyah(null);
    setTargetWord(null);
    setMaskedLine(null);

    try {
      for (let attempt = 0; attempt < MISSING_WORD_RANDOM_TRIES; attempt += 1) {
        const payload = await fetchRandomAyah();
        const pick = pickRandomAyahWord(payload.ayahTextArabic);
        if (pick) {
          setAyah(payload);
          setTargetWord(pick.word);
          setMaskedLine(maskTokenAt(pick.tokens, pick.index, BLANK));
          setLoading(false);
          return;
        }
      }
      setError(t("wordRecall.loadError"));
    } catch {
      setError(t("wordRecall.loadError"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadRound();
  }, [loadRound]);

  const validate = () => {
    if (!targetWord || resolved) {
      return;
    }
    if (!answer.trim()) {
      setFeedbackTone("error");
      setFeedback(t("wordRecall.typeFirst"));
      return;
    }
    if (wordsMatch(answer, targetWord)) {
      if (ayah && !persistedCorrectRef.current) {
        persistedCorrectRef.current = true;
        void appendChallengeSession({
          endedAt: new Date().toISOString(),
          mode: "wordRecall",
          outcome: "correct",
          surahNumber: ayah.surahNumber,
          surahNameEnglish: ayah.surahNameEnglish,
          surahNameArabic: ayah.surahNameArabic,
          ayahNumber: ayah.ayahNumber,
          secondsRemaining: 0,
        });
      }
      setFeedbackTone("success");
      setFeedback(t("wordRecall.correct"));
      setResolved(true);
      return;
    }
    setFeedbackTone("error");
    setFeedback(t("wordRecall.incorrectWithWord").replace("{word}", targetWord));
    setResolved(true);
  };

  return (
    <Screen
      title={t("wordRecall.title")}
      onBack={() => navigation.goBack()}
      keyboardAvoiding
    >
      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>{t("wordRecall.loading")}</Text>
        </View>
      ) : null}

      {!loading && error ? (
        <AnimatedCard>
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
          <PrimaryButton label={t("challenge.retry")} onPress={() => void loadRound()} />
        </AnimatedCard>
      ) : null}

      {!loading && !error && ayah && maskedLine != null ? (
        <>
          <SectionEyebrow marginBottom={12}>{t("wordRecall.eyebrowAyah")}</SectionEyebrow>
          <AnimatedCard delay={40}>
            <Text style={[styles.prompt, { color: colors.textSecondary }]}>{t("wordRecall.prompt")}</Text>
            <View style={styles.arabicWrap}>
              <Text style={[styles.arabic, { color: colors.textPrimary }]}>{`\u202B${maskedLine}\u202C`}</Text>
            </View>
            <Text
              style={[
                styles.reference,
                {
                  color: colors.textSecondary,
                  writingDirection: isRtl ? "rtl" : "ltr",
                  textAlign: isRtl ? "right" : "left",
                },
              ]}
            >
              {t("wordRecall.subtitle").replace("{surah}", referenceName).replace("{ayah}", String(ayah.ayahNumber))}
            </Text>
          </AnimatedCard>

          <AnimatedCard delay={80}>
            <Text style={[styles.inputLabel, { color: colors.textPrimary }, isRtl && styles.inputLabelRtl]}>
              {t("wordRecall.inputLabel")}
            </Text>
            <TextInput
              mode="outlined"
              label=""
              placeholder={isRtl ? `\u202B${t("wordRecall.inputPlaceholder")}\u202C` : t("wordRecall.inputPlaceholder")}
              placeholderTextColor={colors.textSecondary}
              accessibilityLabel={t("wordRecall.inputLabel")}
              value={answer}
              onChangeText={setAnswer}
              textColor={colors.textPrimary}
              textAlign={isRtl ? "right" : "left"}
              theme={inputTheme}
              style={styles.input}
              contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
              outlineStyle={isRtl ? styles.inputOutlineRtl : undefined}
              returnKeyType="done"
              onSubmitEditing={validate}
              editable={!resolved}
            />
            <PrimaryButton label={t("wordRecall.submit")} onPress={validate} disabled={resolved} />
            {resolved ? (
              <PrimaryButton label={t("wordRecall.nextAyah")} onPress={() => void loadRound()} variant="secondary" />
            ) : null}
            {feedback ? (
              <Animated.View
                entering={reducedMotion ? undefined : FadeIn.duration(220)}
                accessibilityLiveRegion="polite"
                style={styles.feedbackWrap}
              >
                <Text
                  style={[
                    styles.feedbackText,
                    { color: feedbackTone === "success" ? colors.success : colors.danger },
                  ]}
                >
                  {feedback}
                </Text>
              </Animated.View>
            ) : null}
          </AnimatedCard>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loadingState: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 24,
  },
  loadingText: {
    fontSize: 14,
    lineHeight: 20,
  },
  prompt: { fontSize: 14, lineHeight: 22, marginBottom: 12, fontWeight: "400" },
  arabicWrap: {
    direction: "ltr",
    width: "100%",
  },
  arabic: {
    width: "100%",
    fontSize: 28,
    lineHeight: 52,
    textAlign: "right",
    writingDirection: "rtl",
  },
  reference: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
    marginTop: 10,
  },
  input: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    marginBottom: 6,
  },
  inputLabelRtl: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  inputContent: {
    textAlign: "left",
    writingDirection: "ltr",
  },
  inputContentRtl: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  inputOutlineRtl: {
    direction: "rtl",
  },
  feedbackWrap: {
    paddingVertical: 8,
    marginTop: 4,
  },
  feedbackText: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  error: { marginBottom: 12, fontWeight: "600" },
});
