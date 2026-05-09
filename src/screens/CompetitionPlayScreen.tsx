import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, AppState, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { ProgressBar, TextInput, useTheme } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { RootStackParamList } from "../navigation/types";
import { fetchRandomAyah } from "../services/quranApiService";
import { useAppPreferences } from "../state/appPreferences";
import type { AyahPayload } from "../types/challenge";
import type { CompetitionParticipant, CompetitionQuestionType } from "../types/competition";
import { maskTokenAt, pickRandomAyahWord } from "../utils/ayahWords";
import { pickRandomKind } from "../utils/questionKinds";
import { isCorrectSurahAnswer, normalize } from "../utils/surahMatching";

type Props = NativeStackScreenProps<RootStackParamList, "CompetitionPlay">;

const BLANK = "____";

function wordsMatch(user: string, expected: string): boolean {
  return normalize(user) === normalize(expected);
}

export function CompetitionPlayScreen({ route, navigation }: Props) {
  const config = route.params.config;
  const { colors, isRtl, reducedMotion, t } = useAppPreferences();
  const paperTheme = useTheme();
  const inputTheme = {
    ...paperTheme,
    colors: { ...paperTheme.colors, surface: colors.surfaceAlt },
  };

  const durationSec = config.questionDurationSec;
  const questionKinds = useMemo((): CompetitionQuestionType[] => {
    const raw = config.questionKinds?.filter((x): x is CompetitionQuestionType => x === "guessSurah" || x === "missingWord") ?? [];
    const uniq = [...new Set(raw)];
    return uniq.length > 0 ? uniq : ["guessSurah"];
  }, [config.questionKinds]);

  const [roundQuestionKind, setRoundQuestionKind] = useState<CompetitionQuestionType>("guessSurah");

  const [scores, setScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(config.participants.map((p) => [p.id, 0]))
  );
  const [roundIndex, setRoundIndex] = useState(0);
  const participantCount = config.participants.length;
  const activeParticipant: CompetitionParticipant =
    config.participants[roundIndex % participantCount] ?? config.participants[0]!;
  const [phase, setPhase] = useState<"loading" | "play" | "award" | "done">("loading");

  const [ayah, setAyah] = useState<AyahPayload | null>(null);
  const [targetWord, setTargetWord] = useState<string | null>(null);
  const [maskedLine, setMaskedLine] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error" | null>(null);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [remainingSec, setRemainingSec] = useState(durationSec);
  const [awardRecorded, setAwardRecorded] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deadlineRef = useRef<number | null>(null);
  const remainingSecRef = useRef(durationSec);
  const flagsRef = useRef({ correct: false, timeout: false, wrong: false });

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    remainingSecRef.current = remainingSec;
  }, [remainingSec]);

  const applyTimeoutUi = useCallback(() => {
    if (flagsRef.current.correct || flagsRef.current.timeout) {
      return;
    }
    flagsRef.current.timeout = true;
    remainingSecRef.current = 0;
    setRemainingSec(0);
    setRevealAnswer(true);
    setFeedbackTone("error");
    setFeedback(t("competition.timeout"));
    setPhase("award");
  }, [t]);

  const tick = useCallback(() => {
    const d = deadlineRef.current;
    if (d == null || flagsRef.current.correct || flagsRef.current.timeout) {
      return;
    }
    const next = Math.max(0, Math.ceil((d - Date.now()) / 1000));
    remainingSecRef.current = next;
    setRemainingSec(next);
    if (next <= 0) {
      clearTimer();
      applyTimeoutUi();
    }
  }, [applyTimeoutUi, clearTimer]);

  const startTimer = useCallback(() => {
    clearTimer();
    deadlineRef.current = Date.now() + durationSec * 1000;
    setRemainingSec(durationSec);
    remainingSecRef.current = durationSec;
    timerRef.current = setInterval(tick, 250);
  }, [clearTimer, durationSec, tick]);

  const loadRound = useCallback(
    async (idx: number) => {
      if (idx >= config.questionCount) {
        setPhase("done");
        return;
      }
      clearTimer();
      deadlineRef.current = null;
      setPhase("loading");
      setError(null);
      setAnswer("");
      setFeedback(null);
      setFeedbackTone(null);
      setRevealAnswer(false);
      setAwardRecorded(false);
      setAyah(null);
      setTargetWord(null);
      setMaskedLine(null);
      flagsRef.current = { correct: false, timeout: false, wrong: false };

      const nextKind = questionKinds.length === 1 ? questionKinds[0]! : pickRandomKind(questionKinds);
      setRoundQuestionKind(nextKind);

      try {
        if (nextKind === "missingWord") {
          for (let attempt = 0; attempt < 5; attempt += 1) {
            const payload = await fetchRandomAyah();
            const pick = pickRandomAyahWord(payload.ayahTextArabic);
            if (pick) {
              setAyah(payload);
              setTargetWord(pick.word);
              setMaskedLine(maskTokenAt(pick.tokens, pick.index, BLANK));
              setPhase("play");
              startTimer();
              return;
            }
          }
          setError(t("competition.loadError"));
          setPhase("play");
          return;
        }

        const payload = await fetchRandomAyah();
        setAyah(payload);
        setPhase("play");
        startTimer();
      } catch {
        setError(t("competition.loadError"));
        setPhase("play");
      }
    },
    [clearTimer, config.questionCount, questionKinds, startTimer, t]
  );

  useEffect(() => {
    void loadRound(roundIndex);
    return () => {
      clearTimer();
      deadlineRef.current = null;
    };
  }, [clearTimer, loadRound, roundIndex]);

  useFocusEffect(
    useCallback(() => {
      const resume = () => {
        if (phase !== "play" || !ayah || flagsRef.current.correct || flagsRef.current.timeout) {
          return;
        }
        const left = remainingSecRef.current;
        if (left <= 0) {
          applyTimeoutUi();
          return;
        }
        deadlineRef.current = Date.now() + left * 1000;
        clearTimer();
        timerRef.current = setInterval(tick, 250);
        tick();
      };

      resume();

      return () => {
        const d = deadlineRef.current;
        if (d != null && phase === "play" && !flagsRef.current.correct && !flagsRef.current.timeout) {
          const left = Math.max(0, Math.ceil((d - Date.now()) / 1000));
          remainingSecRef.current = left;
          setRemainingSec(left);
        }
        clearTimer();
      };
    }, [applyTimeoutUi, ayah, clearTimer, phase, tick])
  );

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        return;
      }
      if (timerRef.current && deadlineRef.current != null && ayah && phase === "play" && !flagsRef.current.correct && !flagsRef.current.timeout) {
        tick();
      }
    });
    return () => sub.remove();
  }, [ayah, phase, tick]);

  const progress = useMemo(() => remainingSec / durationSec, [durationSec, remainingSec]);

  const validateGuessSurah = () => {
    if (!ayah || revealAnswer) {
      return;
    }
    if (!answer.trim()) {
      setFeedbackTone("error");
      setFeedback(t("challenge.typeFirst"));
      return;
    }
    const { ok } = isCorrectSurahAnswer(answer, ayah.surahNumber);
    if (ok) {
      clearTimer();
      deadlineRef.current = null;
      flagsRef.current.correct = true;
      setFeedbackTone("success");
      setFeedback(`${t("challenge.correct")} ${ayah.surahNameEnglish}.`);
      setRevealAnswer(true);
      setPhase("award");
      return;
    }
    flagsRef.current.wrong = true;
    setFeedbackTone("error");
    setFeedback(t("challenge.incorrect"));
  };

  const validateMissingWord = () => {
    if (!targetWord || revealAnswer) {
      return;
    }
    if (!answer.trim()) {
      setFeedbackTone("error");
      setFeedback(t("wordRecall.typeFirst"));
      return;
    }
    if (wordsMatch(answer, targetWord)) {
      clearTimer();
      deadlineRef.current = null;
      flagsRef.current.correct = true;
      setFeedbackTone("success");
      setFeedback(t("wordRecall.correct"));
      setRevealAnswer(true);
      setPhase("award");
      return;
    }
    flagsRef.current.wrong = true;
    setFeedbackTone("error");
    setFeedback(t("wordRecall.incorrectWithWord").replace("{word}", targetWord));
    setRevealAnswer(true);
    setPhase("award");
  };

  const revealGuessSurah = () => {
    if (!ayah || revealAnswer) {
      return;
    }
    clearTimer();
    deadlineRef.current = null;
    flagsRef.current.wrong = true;
    setFeedbackTone("error");
    setFeedback(t("challenge.revealRecorded"));
    setRevealAnswer(true);
    setPhase("award");
  };

  const revealMissingWord = () => {
    if (!targetWord || revealAnswer) {
      return;
    }
    clearTimer();
    deadlineRef.current = null;
    flagsRef.current.wrong = true;
    setFeedbackTone("error");
    setFeedback(t("wordRecall.incorrectWithWord").replace("{word}", targetWord));
    setRevealAnswer(true);
    setPhase("award");
  };

  const givePointTo = (participantId: string) => {
    if (!awardRecorded) {
      setScores((prev) => ({ ...prev, [participantId]: (prev[participantId] ?? 0) + 1 }));
    }
    setAwardRecorded(true);
  };

  const skipPoint = () => {
    setAwardRecorded(true);
  };

  const advanceRound = () => {
    const next = roundIndex + 1;
    if (next >= config.questionCount) {
      setPhase("done");
      clearTimer();
      return;
    }
    setRoundIndex(next);
  };

  const subtitle = useMemo(() => {
    const base = t("competition.playSubtitle")
      .replace("{current}", String(Math.min(roundIndex + 1, config.questionCount)))
      .replace("{total}", String(config.questionCount));
    if (questionKinds.length <= 1) {
      return base;
    }
    const kindLabel =
      roundQuestionKind === "missingWord"
        ? t("challenge.sessionKindMissingWord")
        : t("challenge.sessionKindGuessSurah");
    return `${base} · ${t("challenge.sessionKindMixed")} (${kindLabel})`;
  }, [roundIndex, config.questionCount, questionKinds.length, roundQuestionKind, t]);

  const sortedBoard = useMemo(
    () =>
      [...config.participants].sort((a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0) || a.name.localeCompare(b.name)),
    [config.participants, scores]
  );

  if (phase === "done") {
    return (
      <Screen title={t("competition.doneTitle")} subtitle={t("competition.doneSubtitle")} onBack={() => navigation.navigate("Home")}>
        <AnimatedCard variant="featured" delay={40}>
          <Text style={[styles.doneHint, { color: colors.textSecondary }]}>{t("competition.doneBody")}</Text>
          {sortedBoard.map((p, i) => (
            <View
              key={p.id}
              style={[
                styles.leaderRow,
                { borderColor: colors.outline, backgroundColor: colors.surfaceAlt },
              ]}
            >
              <View style={[styles.colorDot, { backgroundColor: p.color }]} />
              <Text style={[styles.leaderRank, { color: colors.textSecondary }]}>{String(i + 1)}.</Text>
              <Text style={[styles.leaderName, { color: colors.textPrimary }]}>{p.name}</Text>
              <Text style={[styles.leaderScore, { color: colors.textPrimary }]}>{String(scores[p.id] ?? 0)}</Text>
            </View>
          ))}
        </AnimatedCard>
        <PrimaryButton label={t("competition.backHome")} onPress={() => navigation.navigate("Home")} />
      </Screen>
    );
  }

  return (
    <Screen title={t("competition.playTitle")} subtitle={subtitle} onBack={() => navigation.goBack()} keyboardAvoiding>
      <AnimatedCard variant="featured" delay={20}>
        <Text style={[styles.scoreboardEyebrow, { color: colors.textSecondary }]}>{t("competition.scoreboard")}</Text>
        <View style={[styles.scoreChips, { direction: isRtl ? "rtl" : "ltr" }]}>
          {config.participants.map((p) => {
            const isTurn =
              phase === "play" || phase === "loading" || phase === "award" ? p.id === activeParticipant.id : true;
            return (
              <View
                key={p.id}
                style={[
                  styles.scoreChip,
                  {
                    borderColor: p.color,
                    backgroundColor: colors.surfaceAlt,
                    opacity: isTurn ? 1 : 0.48,
                  },
                ]}
              >
                <View style={[styles.scoreChipDot, { backgroundColor: p.color }]} />
                <Text style={[styles.scoreChipText, { color: colors.textPrimary }]} numberOfLines={1}>
                  {p.name}: {String(scores[p.id] ?? 0)}
                </Text>
              </View>
            );
          })}
        </View>
      </AnimatedCard>

      <AnimatedCard delay={24}>
        <View style={[styles.turnRow, { borderColor: colors.outline, backgroundColor: colors.surfaceAlt }]}>
          <View style={[styles.turnAccent, { backgroundColor: activeParticipant.color }]} />
          <Text style={[styles.turnText, { color: colors.textPrimary }]}>
            {t("competition.turnFor").replace("{name}", activeParticipant.name)}
          </Text>
        </View>
      </AnimatedCard>

      <SectionEyebrow marginBottom={10}>{t("challenge.eyebrowRound")}</SectionEyebrow>
      <AnimatedCard delay={40}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressCaption, { color: colors.textSecondary }]}>{t("challenge.roundTime")}</Text>
          <Text style={[styles.progressMeta, { color: colors.textPrimary }]}>{remainingSec}s</Text>
        </View>
        <ProgressBar
          progress={progress}
          color={remainingSec < 10 ? colors.danger : colors.primary}
          style={[styles.progressBar, { backgroundColor: colors.surfaceAlt }]}
        />
      </AnimatedCard>

      {phase === "loading" && !error ? <ActivityIndicator color={colors.primary} style={styles.loader} /> : null}

      {error ? (
        <AnimatedCard>
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
          <PrimaryButton label={t("challenge.retry")} onPress={() => void loadRound(roundIndex)} />
        </AnimatedCard>
      ) : null}

      {!error && ayah && roundQuestionKind === "guessSurah" ? (
        <>
          <SectionEyebrow marginBottom={12}>{t("challenge.eyebrowAyah")}</SectionEyebrow>
          <AnimatedCard delay={60}>
            <Text style={[styles.ayahHint, { color: colors.textSecondary }]}>{t("challenge.readAyah")}</Text>
            <View style={styles.arabicWrap}>
              <Text style={[styles.arabic, { color: colors.textPrimary }]}>{`\u202B${ayah.ayahTextArabic}\u202C`}</Text>
            </View>
            {revealAnswer ? (
              <Text style={[styles.revealLine, { color: colors.textSecondary }]}>
                {t("challenge.answerReveal")} {ayah.surahNameEnglish} ({ayah.surahNameArabic}) - #{ayah.surahNumber}
              </Text>
            ) : null}
          </AnimatedCard>
          <SectionEyebrow marginBottom={12}>{t("challenge.eyebrowAnswer")}</SectionEyebrow>
          <AnimatedCard delay={90}>
            <TextInput
              mode="outlined"
              label=""
              placeholder={isRtl ? `\u202B${t("challenge.inputPlaceholder")}\u202C` : t("challenge.inputPlaceholder")}
              placeholderTextColor={colors.textSecondary}
              value={answer}
              onChangeText={setAnswer}
              textColor={colors.textPrimary}
              textAlign={isRtl ? "right" : "left"}
              theme={inputTheme}
              style={styles.input}
              contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
              outlineStyle={isRtl ? styles.inputOutlineRtl : undefined}
              returnKeyType="done"
              onSubmitEditing={validateGuessSurah}
              editable={!revealAnswer && phase === "play"}
            />
            <PrimaryButton
              label={t("challenge.submit")}
              onPress={validateGuessSurah}
              disabled={remainingSec === 0 || revealAnswer || phase !== "play"}
            />
            {!revealAnswer ? (
              <PrimaryButton label={t("challenge.reveal")} onPress={revealGuessSurah} variant="secondary" icon="eye-outline" />
            ) : null}
          </AnimatedCard>
        </>
      ) : null}

      {!error && ayah && maskedLine != null && roundQuestionKind === "missingWord" ? (
        <>
          <SectionEyebrow marginBottom={12}>{t("wordRecall.eyebrowAyah")}</SectionEyebrow>
          <AnimatedCard delay={60}>
            <Text style={[styles.ayahHint, { color: colors.textSecondary }]}>{t("wordRecall.prompt")}</Text>
            <View style={styles.arabicWrap}>
              <Text style={[styles.arabicMedium, { color: colors.textPrimary }]}>{`\u202B${maskedLine}\u202C`}</Text>
            </View>
            {revealAnswer && targetWord ? (
              <Text style={[styles.revealLine, { color: colors.textSecondary }]}>
                {t("competition.missingReveal").replace("{word}", targetWord)}
              </Text>
            ) : null}
          </AnimatedCard>
          <SectionEyebrow marginBottom={12}>{t("wordRecall.eyebrowAnswer")}</SectionEyebrow>
          <AnimatedCard delay={90}>
            <TextInput
              mode="outlined"
              label=""
              placeholder={isRtl ? `\u202B${t("wordRecall.inputPlaceholder")}\u202C` : t("wordRecall.inputPlaceholder")}
              placeholderTextColor={colors.textSecondary}
              value={answer}
              onChangeText={setAnswer}
              textColor={colors.textPrimary}
              textAlign={isRtl ? "right" : "left"}
              theme={inputTheme}
              style={styles.input}
              contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
              outlineStyle={isRtl ? styles.inputOutlineRtl : undefined}
              returnKeyType="done"
              onSubmitEditing={validateMissingWord}
              editable={!revealAnswer && phase === "play"}
            />
            <PrimaryButton
              label={t("wordRecall.submit")}
              onPress={validateMissingWord}
              disabled={remainingSec === 0 || revealAnswer || phase !== "play"}
            />
            {!revealAnswer ? (
              <PrimaryButton label={t("challenge.reveal")} onPress={revealMissingWord} variant="secondary" icon="eye-outline" />
            ) : null}
          </AnimatedCard>
        </>
      ) : null}

      {feedback ? (
        <Animated.View
          entering={reducedMotion ? undefined : FadeIn.duration(220)}
          style={[styles.feedbackWrap, { backgroundColor: colors.surfaceAlt, borderColor: colors.outline }]}
        >
          <Text style={[styles.feedbackText, { color: feedbackTone === "success" ? colors.success : colors.danger }]}>{feedback}</Text>
        </Animated.View>
      ) : null}

      {phase === "award" && revealAnswer ? (
        <AnimatedCard delay={30}>
          <Text style={[styles.awardTitle, { color: colors.textPrimary }]}>{t("competition.awardTitle")}</Text>
          <Text style={[styles.awardHint, { color: colors.textSecondary }]}>
            {t("competition.awardHintTurn").replace("{name}", activeParticipant.name)}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={awardRecorded}
            onPress={() => givePointTo(activeParticipant.id)}
            style={({ pressed }) => [
              styles.awardParticipantRow,
              {
                borderColor: activeParticipant.color,
                backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                opacity: awardRecorded ? 0.55 : 1,
              },
            ]}
          >
            <View style={[styles.awardColorBar, { backgroundColor: activeParticipant.color }]} />
            <Text style={[styles.awardParticipantName, { color: colors.textPrimary }]} numberOfLines={2}>
              {activeParticipant.name}
            </Text>
            <Text style={[styles.awardParticipantMeta, { color: colors.textSecondary }]}>{t("competition.tapToAward")}</Text>
          </Pressable>
          <PrimaryButton label={t("competition.noPoint")} onPress={skipPoint} variant="secondary" disabled={awardRecorded} />
          <PrimaryButton label={t("competition.nextRound")} onPress={advanceRound} disabled={!awardRecorded} />
        </AnimatedCard>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loader: { marginVertical: 16 },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 10,
  },
  progressCaption: { fontSize: 13, fontWeight: "600" },
  progressMeta: { fontSize: 16, fontWeight: "800" },
  progressBar: { height: 10, borderRadius: 99 },
  scoreboardEyebrow: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 10,
  },
  scoreChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  scoreChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: "100%",
  },
  scoreChipDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  scoreChipText: {
    fontSize: 13,
    fontWeight: "700",
    maxWidth: 220,
  },
  turnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  turnAccent: {
    width: 6,
    alignSelf: "stretch",
    borderRadius: 99,
    minHeight: 40,
  },
  turnText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 22,
  },
  ayahHint: { fontSize: 13, lineHeight: 18, marginBottom: 12, fontWeight: "500" },
  arabicWrap: {
    direction: "ltr",
    width: "100%",
  },
  arabic: {
    width: "100%",
    fontSize: 30,
    lineHeight: 56,
    textAlign: "right",
    writingDirection: "rtl",
  },
  arabicMedium: {
    width: "100%",
    fontSize: 26,
    lineHeight: 48,
    textAlign: "right",
    writingDirection: "rtl",
  },
  revealLine: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 20,
  },
  input: { marginBottom: 12 },
  inputContent: { textAlign: "left", writingDirection: "ltr" },
  inputContentRtl: { textAlign: "right", writingDirection: "rtl" },
  inputOutlineRtl: { direction: "rtl" },
  feedbackWrap: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  feedbackText: { fontWeight: "700" },
  awardTitle: { fontSize: 16, fontWeight: "800", marginBottom: 6 },
  awardHint: { fontSize: 13, lineHeight: 19, marginBottom: 12, fontWeight: "500" },
  awardParticipantRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  awardColorBar: {
    width: 6,
    alignSelf: "stretch",
    borderRadius: 99,
    minHeight: 36,
  },
  awardParticipantName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
  },
  awardParticipantMeta: {
    fontSize: 12,
    fontWeight: "600",
    maxWidth: 96,
    textAlign: "right",
  },
  error: { marginBottom: 12, fontWeight: "600" },
  doneHint: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 14,
    textAlign: "center",
    fontWeight: "500",
  },
  leaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  leaderRank: {
    fontSize: 14,
    fontWeight: "800",
    width: 28,
  },
  leaderName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
  },
  leaderScore: {
    fontSize: 16,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
});
