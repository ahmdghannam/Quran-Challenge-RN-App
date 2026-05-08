import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Chip, ProgressBar, Text, TextInput } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { RootStackParamList } from "../navigation/types";
import { fetchRandomAyah } from "../services/quranApiService";
import { AyahPayload } from "../types/challenge";
import { colors } from "../theme/colors";

type Props = NativeStackScreenProps<RootStackParamList, "Challenge">;

export function ChallengeScreen({ route }: Props) {
  const ROUND_DURATION = 45;
  const [loading, setLoading] = useState(true);
  const [ayah, setAyah] = useState<AyahPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error" | null>(null);
  const [remainingSec, setRemainingSec] = useState(ROUND_DURATION);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulse = useSharedValue(1);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    clearTimer();
    setRemainingSec(ROUND_DURATION);
    timerRef.current = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearTimer();
          setFeedbackTone("error");
          setFeedback("Time up. Reveal the answer and try the next Ayah.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const loadAyah = async () => {
    setLoading(true);
    setError(null);
    setAnswer("");
    setFeedback(null);
    setFeedbackTone(null);
    try {
      const payload = await fetchRandomAyah();
      setAyah(payload);
      startTimer();
    } catch {
      setError("Could not load challenge ayah. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAyah();
    return () => clearTimer();
  }, [route.params.mode]);

  const progress = useMemo(() => remainingSec / ROUND_DURATION, [remainingSec]);
  const animatedFeedbackStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const normalize = (value: string) =>
    value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");

  const validateAnswer = () => {
    if (!ayah) {
      return;
    }
    if (!answer.trim()) {
      setFeedbackTone("error");
      setFeedback("Type a Surah name first.");
      return;
    }

    const guess = normalize(answer);
    const accepted = [normalize(ayah.surahNameEnglish), normalize(ayah.surahNameArabic)];
    const isCorrect = accepted.includes(guess);

    pulse.value = withTiming(1.06, { duration: 140 }, () => {
      pulse.value = withTiming(1, { duration: 140 });
    });

    if (isCorrect) {
      clearTimer();
      setFeedbackTone("success");
      setFeedback(`Correct! This is Surah ${ayah.surahNameEnglish}.`);
      return;
    }
    setFeedbackTone("error");
    setFeedback("Not quite. Try again or reveal the answer.");
  };

  return (
    <Screen title="Instant Challenge" subtitle={`Mode: ${route.params.mode}`} scrollable>
      <AnimatedCard delay={40}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Round time</Text>
          <Text style={styles.progressLabel}>{remainingSec}s</Text>
        </View>
        <ProgressBar progress={progress} color={remainingSec < 10 ? colors.danger : colors.primary} style={styles.progressBar} />
      </AnimatedCard>
      {loading && <ActivityIndicator color={colors.primary} />}
      {!loading && error && (
        <AnimatedCard>
          <Text style={styles.error}>{error}</Text>
          <PrimaryButton label="Retry" onPress={() => void loadAyah()} />
        </AnimatedCard>
      )}
      {!loading && ayah && (
        <>
          <AnimatedCard delay={90}>
            <Text style={styles.ayahHeading}>Read and identify the Surah</Text>
            <Text style={styles.arabic}>{ayah.ayahTextArabic}</Text>
            <View style={styles.metaRow}>
              <Chip compact>Ayah {ayah.ayahNumber}</Chip>
              <Chip compact>Surah #{ayah.surahNumber}</Chip>
            </View>
          </AnimatedCard>
          <AnimatedCard delay={130}>
            <TextInput
              mode="outlined"
              label="Type Surah name"
              placeholder="Example: Al-Baqarah"
              value={answer}
              onChangeText={setAnswer}
              textColor={colors.textPrimary}
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={validateAnswer}
            />
            <PrimaryButton label="Submit Answer" onPress={validateAnswer} disabled={remainingSec === 0} />
            <PrimaryButton label="Next Ayah" onPress={() => void loadAyah()} />
            {feedback ? (
              <Animated.View entering={FadeIn.duration(220)} style={[styles.feedbackWrap, animatedFeedbackStyle]}>
                <Text style={[styles.feedbackText, feedbackTone === "success" ? styles.success : styles.failure]}>{feedback}</Text>
              </Animated.View>
            ) : null}
            <Text style={styles.hint}>
              Hint: Answer in Arabic or English. Correct answer: {ayah.surahNameEnglish} ({ayah.surahNameArabic})
            </Text>
          </AnimatedCard>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  progressLabel: { color: colors.textSecondary, fontWeight: "600" },
  progressBar: { height: 10, borderRadius: 99, backgroundColor: colors.surfaceAlt },
  ayahHeading: { color: colors.textSecondary, fontSize: 14, marginBottom: 12 },
  arabic: {
    color: colors.textPrimary,
    fontSize: 34,
    lineHeight: 62,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: "row",
    gap: 10,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    marginBottom: 12,
  },
  feedbackWrap: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.surfaceAlt,
    marginBottom: 10,
  },
  feedbackText: { fontWeight: "700" },
  success: { color: colors.success },
  failure: { color: colors.danger },
  hint: { color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  error: { color: colors.danger, marginBottom: 12 },
});
