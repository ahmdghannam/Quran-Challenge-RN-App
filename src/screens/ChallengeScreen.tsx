import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Dimensions,
  Keyboard,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
  type ViewInstance,
} from "react-native";
import * as Sharing from "expo-sharing";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { captureRef } from "react-native-view-shot";
import { ProgressBar, TextInput, useTheme } from "react-native-paper";
import { AnimatedCard } from "../components/AnimatedCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { DirectionalText as Text } from "../components/DirectionalText";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { useScreenTopInset } from "../hooks/useScreenTopInset";
import { layout } from "../theme/layout";
import { spacing } from "../theme/theme";
import { RootStackParamList } from "../navigation/types";
import { fetchRandomAyah } from "../services/quranApiService";
import { appendChallengeSession } from "../services/storageService";
import { useAppPreferences } from "../state/appPreferences";
import { AyahPayload, SessionQuestionType } from "../types/challenge";
import { MISSING_WORD_RANDOM_TRIES, maskTokenAt, pickRandomAyahWord } from "../utils/ayahWords";
import { pickRandomKind } from "../utils/questionKinds";
import { isCorrectSurahAnswer, normalize } from "../utils/surahMatching";

type Props = NativeStackScreenProps<RootStackParamList, "Challenge">;

const ROUND_DURATION = 45;
const BLANK = "____";

function wordsMatch(user: string, expected: string): boolean {
  return normalize(user) === normalize(expected);
}
const MIN_HISTORY_CONSUMED_RATIO = 0.1;

export function ChallengeScreen({ route, navigation }: Props) {
  const { colors, isRtl, reducedMotion, t } = useAppPreferences();
  const paperTheme = useTheme();
  const challengeInputTheme = {
    ...paperTheme,
    colors: { ...paperTheme.colors, surface: colors.surfaceAlt },
  };
  const [loading, setLoading] = useState(true);
  const [ayah, setAyah] = useState<AyahPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<"success" | "error" | null>(null);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [remainingSec, setRemainingSec] = useState(ROUND_DURATION);
  const [sessionResolvedCount, setSessionResolvedCount] = useState(0);
  const [sessionCorrectCount, setSessionCorrectCount] = useState(0);
  const [shareBusy, setShareBusy] = useState(false);
  const [targetWord, setTargetWord] = useState<string | null>(null);
  const [maskedLine, setMaskedLine] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const shareCardRef = useRef<ViewInstance | null>(null);
  const pulse = useSharedValue(1);
  const sessionTotal = route.params.sessionTotal;
  const isSession = typeof sessionTotal === "number" && sessionTotal > 0;

  const sessionQuestionKinds = useMemo((): SessionQuestionType[] => {
    const raw = route.params.sessionQuestionKinds;
    const filtered = (raw ?? []).filter((x): x is SessionQuestionType => x === "guessSurah" || x === "missingWord");
    const uniq = [...new Set(filtered)];
    return uniq.length > 0 ? uniq : ["guessSurah"];
  }, [route.params.sessionQuestionKinds]);

  const [roundQuestionKind, setRoundQuestionKind] = useState<SessionQuestionType>("guessSurah");
  const showMissingWordRound = isSession && roundQuestionKind === "missingWord";

  const roundIdRef = useRef(0);
  const lastPersistedRoundIdRef = useRef<number | null>(null);
  const ayahRef = useRef<AyahPayload | null>(null);
  const modeRef = useRef(route.params.mode);
  const flagsRef = useRef({ correct: false, timeout: false, wrong: false });
  const remainingSecRef = useRef(ROUND_DURATION);
  const deadlineRef = useRef<number | null>(null);
  const sessionRecordedRoundIdRef = useRef<number | null>(null);

  const sessionComplete = Boolean(sessionTotal && sessionResolvedCount >= sessionTotal);
  const sessionScore = sessionTotal
    ? t("challenge.sessionScore")
        .replace("{correct}", String(sessionCorrectCount))
        .replace("{total}", String(sessionTotal))
    : "";

  useEffect(() => {
    ayahRef.current = ayah;
  }, [ayah]);

  useEffect(() => {
    modeRef.current = route.params.mode;
  }, [route.params.mode]);

  useEffect(() => {
    remainingSecRef.current = remainingSec;
  }, [remainingSec]);

  const finalizeRound = useCallback(async (roundId: number) => {
    const a = ayahRef.current;
    if (!a || lastPersistedRoundIdRef.current === roundId) {
      return;
    }
    const f = flagsRef.current;
    const isResolved = f.correct || f.timeout || f.wrong;
    const consumedRatio = (ROUND_DURATION - remainingSecRef.current) / ROUND_DURATION;
    if (!isResolved && consumedRatio < MIN_HISTORY_CONSUMED_RATIO) {
      lastPersistedRoundIdRef.current = roundId;
      return;
    }
    const outcome = f.correct ? "correct" : f.timeout ? "timeout" : "incorrect";
    await appendChallengeSession({
      endedAt: new Date().toISOString(),
      mode: modeRef.current,
      outcome,
      surahNumber: a.surahNumber,
      surahNameEnglish: a.surahNameEnglish,
      surahNameArabic: a.surahNameArabic,
      ayahNumber: a.ayahNumber,
      secondsRemaining: remainingSecRef.current,
    });
    lastPersistedRoundIdRef.current = roundId;
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const recordSessionRound = useCallback(
    (correct: boolean) => {
      if (!sessionTotal || sessionRecordedRoundIdRef.current === roundIdRef.current) {
        return;
      }
      sessionRecordedRoundIdRef.current = roundIdRef.current;
      setSessionResolvedCount((prev) => Math.min(prev + 1, sessionTotal));
      if (correct) {
        setSessionCorrectCount((prev) => prev + 1);
      }
    },
    [sessionTotal]
  );

  const applyTimeoutUi = useCallback(() => {
    if (flagsRef.current.correct || flagsRef.current.timeout) {
      return;
    }
    flagsRef.current.timeout = true;
    remainingSecRef.current = 0;
    setRemainingSec(0);
    void finalizeRound(roundIdRef.current);
    recordSessionRound(false);
    setFeedbackTone("error");
    setFeedback(t("challenge.timeout"));
    setRevealAnswer(true);
  }, [finalizeRound, recordSessionRound, t]);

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
    deadlineRef.current = Date.now() + ROUND_DURATION * 1000;
    setRemainingSec(ROUND_DURATION);
    remainingSecRef.current = ROUND_DURATION;
    timerRef.current = setInterval(tick, 250);
  }, [clearTimer, tick]);

  const loadAyah = async () => {
    if (sessionComplete) {
      return;
    }
    clearTimer();
    await finalizeRound(roundIdRef.current);

    setLoading(true);
    setError(null);
    setAnswer("");
    setFeedback(null);
    setFeedbackTone(null);
    setRevealAnswer(false);
    setAyah(null);
    setTargetWord(null);
    setMaskedLine(null);

    let nextKind: SessionQuestionType = "guessSurah";
    if (isSession) {
      nextKind =
        sessionQuestionKinds.length === 1
          ? sessionQuestionKinds[0]!
          : pickRandomKind(sessionQuestionKinds);
      setRoundQuestionKind(nextKind);
    } else {
      setRoundQuestionKind("guessSurah");
    }

    try {
      if (isSession && nextKind === "missingWord") {
        for (let attempt = 0; attempt < MISSING_WORD_RANDOM_TRIES; attempt += 1) {
          const payload = await fetchRandomAyah();
          const pick = pickRandomAyahWord(payload.ayahTextArabic);
          if (pick) {
            roundIdRef.current += 1;
            flagsRef.current = { correct: false, timeout: false, wrong: false };
            setAyah(payload);
            setTargetWord(pick.word);
            setMaskedLine(maskTokenAt(pick.tokens, pick.index, BLANK));
            startTimer();
            return;
          }
        }
        setError(t("challenge.loadError"));
      } else {
        const payload = await fetchRandomAyah();
        roundIdRef.current += 1;
        flagsRef.current = { correct: false, timeout: false, wrong: false };
        setAyah(payload);
        startTimer();
      }
    } catch {
      setError(t("challenge.loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSessionResolvedCount(0);
    setSessionCorrectCount(0);
    sessionRecordedRoundIdRef.current = null;
    void loadAyah();
    return () => {
      clearTimer();
      deadlineRef.current = null;
      void finalizeRound(roundIdRef.current);
    };
  }, [route.params.mode, route.params.sessionTotal, route.params.sessionQuestionKinds, isSession, finalizeRound, clearTimer]);

  useFocusEffect(
    useCallback(() => {
      const resume = () => {
        if (!ayahRef.current || flagsRef.current.correct || flagsRef.current.timeout) {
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
        if (d != null && !flagsRef.current.correct && !flagsRef.current.timeout) {
          const left = Math.max(0, Math.ceil((d - Date.now()) / 1000));
          remainingSecRef.current = left;
          setRemainingSec(left);
        }
        clearTimer();
      };
    }, [applyTimeoutUi, clearTimer, tick])
  );

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        return;
      }
      if (timerRef.current && deadlineRef.current != null && ayahRef.current && !flagsRef.current.correct && !flagsRef.current.timeout) {
        tick();
      }
    });
    return () => sub.remove();
  }, [tick]);

  const progress = useMemo(() => remainingSec / ROUND_DURATION, [remainingSec]);
  const arabicDisplayLength = showMissingWordRound ? (maskedLine?.length ?? 0) : (ayah?.ayahTextArabic.length ?? 0);
  const ayahTextStyle = useMemo(() => {
    if (showMissingWordRound) {
      if (arabicDisplayLength > 200) {
        return styles.arabicMissingCompact;
      }
      if (arabicDisplayLength > 120) {
        return styles.arabicMissingMedium;
      }
      return styles.arabicMissing;
    }
    if (arabicDisplayLength > 220) {
      return styles.arabicCompact;
    }
    if (arabicDisplayLength > 140) {
      return styles.arabicMedium;
    }
    return styles.arabic;
  }, [arabicDisplayLength, showMissingWordRound]);
  const animatedFeedbackStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const safeInsets = useSafeAreaInsets();
  const screenTopInset = useScreenTopInset();
  const scrollViewRef = useRef<ScrollViewInstance | null>(null);
  const scrollYRef = useRef(0);
  const progressMetricsRef = useRef({ y: 0, h: 0 });
  const floatingTimerShownRef = useRef(false);
  const [showFloatingTimer, setShowFloatingTimer] = useState(false);
  const answerSectionRef = useRef<ViewInstance | null>(null);
  const answerFocusedRef = useRef(false);
  const floatShown = useSharedValue(0);

  const updateFloatingForScroll = useCallback((scrollY: number) => {
    const { y, h } = progressMetricsRef.current;
    if (h <= 0) {
      return;
    }
    const shouldFloat = y + h <= scrollY + 10;
    if (shouldFloat !== floatingTimerShownRef.current) {
      floatingTimerShownRef.current = shouldFloat;
      setShowFloatingTimer(shouldFloat);
    }
  }, []);

  const handleScreenScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = event.nativeEvent.contentOffset.y;
      scrollYRef.current = y;
      updateFloatingForScroll(y);
    },
    [updateFloatingForScroll],
  );

  const onProgressTimerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;
      progressMetricsRef.current = { y, h: height };
      updateFloatingForScroll(scrollYRef.current);
    },
    [updateFloatingForScroll],
  );

  useEffect(() => {
    if (loading || !ayah || revealAnswer || sessionComplete || remainingSec === 0) {
      if (floatingTimerShownRef.current) {
        floatingTimerShownRef.current = false;
        setShowFloatingTimer(false);
      }
    }
  }, [loading, ayah, revealAnswer, sessionComplete, remainingSec]);

  useEffect(() => {
    floatShown.value = withTiming(showFloatingTimer ? 1 : 0, {
      duration: reducedMotion ? 0 : 260,
    });
  }, [reducedMotion, showFloatingTimer]);

  const floatingTimerStyle = useAnimatedStyle(() => ({
    opacity: floatShown.value,
    transform: [{ scale: 0.86 + 0.14 * floatShown.value }],
  }));

  const scrollAnswerIntoView = useCallback(() => {
    const scroll = scrollViewRef.current;
    const block = answerSectionRef.current;
    if (!scroll || !block) {
      return;
    }
    const measureAndScroll = () => {
      block.measureInWindow((_, iy, __, ih) => {
        const winH = Dimensions.get("window").height;
        const kb = Keyboard.metrics();
        const kbH = kb?.height ?? 0;
        const padding = 24;
        const limitY = winH - kbH - padding;
        if (iy + ih <= limitY) {
          return;
        }
        const overlap = iy + ih - limitY;
        const nextY = scrollYRef.current + overlap + 32;
        scroll.scrollTo({ y: Math.max(0, nextY), animated: true });
      });
    };
    const delay = Platform.OS === "ios" ? 260 : 100;
    setTimeout(measureAndScroll, delay);
  }, []);

  useEffect(() => {
    const event = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const sub = Keyboard.addListener(event, () => {
      if (answerFocusedRef.current) {
        scrollAnswerIntoView();
      }
    });
    return () => sub.remove();
  }, [scrollAnswerIntoView]);

  const onAnswerFocus = useCallback(() => {
    answerFocusedRef.current = true;
    scrollAnswerIntoView();
  }, [scrollAnswerIntoView]);

  const onAnswerBlur = useCallback(() => {
    answerFocusedRef.current = false;
  }, []);

  const shareAyahImage = useCallback(async () => {
    if (!shareCardRef.current || !ayah || shareBusy) {
      return;
    }
    setShareBusy(true);
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        setFeedbackTone("error");
        setFeedback(t("challenge.shareUnavailable"));
        return;
      }
      const uri = await captureRef(shareCardRef.current, {
        format: "png",
        quality: 1,
      });
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: t("challenge.shareAyahImage"),
        UTI: "public.png",
      });
    } catch {
      setFeedbackTone("error");
      setFeedback(t("challenge.shareFailed"));
    } finally {
      setShareBusy(false);
    }
  }, [ayah, shareBusy, t]);

  const validateAnswer = () => {
    if (!ayah || revealAnswer) {
      return;
    }
    if (!answer.trim()) {
      setFeedbackTone("error");
      setFeedback(t("challenge.typeFirst"));
      return;
    }

    const { ok } = isCorrectSurahAnswer(answer, ayah.surahNumber);

    pulse.value = withTiming(1.06, { duration: 140 }, () => {
      pulse.value = withTiming(1, { duration: 140 });
    });

    if (ok) {
      clearTimer();
      deadlineRef.current = null;
      flagsRef.current.correct = true;
      void finalizeRound(roundIdRef.current);
      recordSessionRound(true);
      setFeedbackTone("success");
      setFeedback(
        t("challenge.correct").replace("{surah}", isRtl ? ayah.surahNameArabic : ayah.surahNameEnglish)
      );
      setRevealAnswer(true);
      return;
    }
    flagsRef.current.wrong = true;
    setFeedbackTone("error");
    setFeedback(t("challenge.incorrect"));
  };

  const validateMissingWordAnswer = () => {
    if (!targetWord || !ayah || revealAnswer) {
      return;
    }
    if (!answer.trim()) {
      setFeedbackTone("error");
      setFeedback(t("wordRecall.typeFirst"));
      return;
    }

    pulse.value = withTiming(1.06, { duration: 140 }, () => {
      pulse.value = withTiming(1, { duration: 140 });
    });

    if (wordsMatch(answer, targetWord)) {
      clearTimer();
      deadlineRef.current = null;
      flagsRef.current.correct = true;
      void finalizeRound(roundIdRef.current);
      recordSessionRound(true);
      setFeedbackTone("success");
      setFeedback(t("wordRecall.correct"));
      setRevealAnswer(true);
      return;
    }
    flagsRef.current.wrong = true;
    setFeedbackTone("error");
    setFeedback(t("wordRecall.incorrectWithWord").replace("{word}", targetWord));
    setRevealAnswer(true);
  };

  const revealCurrentAnswer = () => {
    if (!ayah || revealAnswer) {
      return;
    }
    clearTimer();
    deadlineRef.current = null;
    flagsRef.current.wrong = true;
    void finalizeRound(roundIdRef.current);
    recordSessionRound(false);
    setFeedbackTone("error");
    setFeedback(t("challenge.revealRecorded"));
    setRevealAnswer(true);
  };

  const revealMissingWordAnswer = () => {
    if (!targetWord || !ayah || revealAnswer) {
      return;
    }
    clearTimer();
    deadlineRef.current = null;
    flagsRef.current.wrong = true;
    void finalizeRound(roundIdRef.current);
    recordSessionRound(false);
    setFeedbackTone("error");
    setFeedback(t("wordRecall.incorrectWithWord").replace("{word}", targetWord));
    setRevealAnswer(true);
  };

  const advanceToNextAyah = () => {
    if (sessionTotal && ayah && sessionRecordedRoundIdRef.current !== roundIdRef.current) {
      clearTimer();
      deadlineRef.current = null;
      const correct = flagsRef.current.correct;
      if (!correct && !flagsRef.current.timeout) {
        flagsRef.current.wrong = true;
      }
      void finalizeRound(roundIdRef.current);
      recordSessionRound(correct);
      if (sessionResolvedCount + 1 >= sessionTotal) {
        setAyah(null);
        return;
      }
    }
    void loadAyah();
  };

  const screenTitle = isSession
    ? t("challenge.titleSession")
    : route.params.mode === "instant"
      ? t("challenge.titleInstant")
      : route.params.mode === "scheduled"
        ? t("challenge.titleScheduled")
        : t("challenge.titleRandom");

  const timerOverlay =
    !loading && ayah && !sessionComplete && !revealAnswer && remainingSec > 0 ? (
      <Animated.View
        pointerEvents="none"
        style={[
          floatingTimerStyle,
          styles.floatingTimerRoot,
          isRtl
            ? { left: Math.max(safeInsets.left, spacing.screenGutter) }
            : { right: Math.max(safeInsets.right, spacing.screenGutter) },
          { top: screenTopInset + layout.screenTitleAdditionalPadding + 42 },
        ]}
      >
        <View
          style={[
            styles.floatingTimer,
            {
              backgroundColor: colors.surface,
              borderColor: remainingSec < 10 ? colors.danger : colors.outline,
            },
          ]}
        >
          <Text style={[styles.floatingTimerNumber, { color: remainingSec < 10 ? colors.danger : colors.textPrimary }]}>
            {remainingSec}
          </Text>
          <Text style={[styles.floatingTimerUnit, { color: colors.textSecondary }]}>{t("challenge.secondsShort")}</Text>
        </View>
      </Animated.View>
    ) : null;

  return (
    <Screen
      title={screenTitle}
      onBack={() => navigation.goBack()}
      keyboardAvoiding
      scrollViewRef={scrollViewRef}
      onScroll={handleScreenScroll}
      overlay={timerOverlay}
    >
      <SectionEyebrow>{t("challenge.eyebrowRound")}</SectionEyebrow>
      <View collapsable={false} onLayout={onProgressTimerLayout}>
        <AnimatedCard variant="featured" delay={40}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressCaption, { color: colors.textSecondary }]}>{t("challenge.roundTime")}</Text>
            <View style={[styles.progressTime, { direction: "ltr" }]}>
              <Text style={[styles.progressMeta, { color: colors.textPrimary }]}>{remainingSec}</Text>
              <Text style={[styles.progressUnit, { color: colors.textSecondary }]}>{t("challenge.secondsShort")}</Text>
            </View>
          </View>
          <ProgressBar
            progress={progress}
            color={remainingSec < 10 ? colors.danger : colors.primary}
            style={[styles.progressBar, { backgroundColor: colors.surfaceAlt }]}
          />
        </AnimatedCard>
      </View>
      {loading && <ActivityIndicator color={colors.primary} style={styles.loader} />}
      {!loading && error && (
        <AnimatedCard>
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
          <PrimaryButton label={t("challenge.retry")} onPress={() => void loadAyah()} />
        </AnimatedCard>
      )}
      {!loading && sessionComplete && (
        <AnimatedCard variant="featured" delay={80}>
          <Text style={[styles.sessionCompleteTitle, { color: colors.textPrimary }]}>{t("challenge.sessionCompleteTitle")}</Text>
          <Text style={[styles.sessionCompleteBody, { color: colors.textSecondary }]}>
            {t("challenge.sessionCompleteBody").replace("{score}", sessionScore)}
          </Text>
          <PrimaryButton label={t("challenge.finish")} onPress={() => navigation.popTo("MainTabs", { screen: "Home" })} />
        </AnimatedCard>
      )}
      {!loading && ayah && !sessionComplete && (
        <>
          {showMissingWordRound && maskedLine != null ? (
            <>
              <SectionEyebrow marginBottom={12}>{t("wordRecall.eyebrowAyah")}</SectionEyebrow>
              <AnimatedCard delay={90}>
                <Text style={[styles.ayahHint, { color: colors.textSecondary }]}>{t("wordRecall.prompt")}</Text>
                <View
                  ref={shareCardRef}
                  collapsable={false}
                  style={[styles.shareCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.outline }]}
                >
                  <Text style={[styles.shareCardTitle, { color: colors.textSecondary }]}>{t("challenge.shareTitle")}</Text>
                  <View style={styles.arabicWrap}>
                    <Text style={[ayahTextStyle, { color: colors.textPrimary }]}>{`\u202B${maskedLine}\u202C`}</Text>
                  </View>
                  {revealAnswer && targetWord ? (
                    <Text style={[styles.shareAnswerText, { color: colors.textSecondary }]}>
                      {t("competition.missingReveal").replace("{word}", targetWord)} · {ayah.surahNameEnglish} ({ayah.surahNameArabic}) · #
                      {ayah.surahNumber}:{ayah.ayahNumber}
                    </Text>
                  ) : null}
                  <Text style={[styles.shareCardFooter, { color: colors.textSecondary }]}>{t("challenge.shareFooter")}</Text>
                </View>
                <PrimaryButton
                  label={t("challenge.shareAyahImage")}
                  onPress={() => void shareAyahImage()}
                  variant="secondary"
                  icon="share-variant-outline"
                  disabled={shareBusy}
                />
              </AnimatedCard>
              <View ref={answerSectionRef} collapsable={false}>
                <SectionEyebrow marginBottom={12}>{t("wordRecall.eyebrowAnswer")}</SectionEyebrow>
                <AnimatedCard delay={130}>
                  <Text style={[styles.inputLabel, { color: colors.textPrimary }, isRtl && styles.inputLabelRtl]}>
                    {t("wordRecall.inputLabel")}
                  </Text>
                  <TextInput
                    mode="outlined"
                    label=""
                    accessibilityLabel={t("wordRecall.inputLabel")}
                    placeholder={isRtl ? `\u202B${t("wordRecall.inputPlaceholder")}\u202C` : t("wordRecall.inputPlaceholder")}
                    placeholderTextColor={colors.textSecondary}
                    value={answer}
                    onChangeText={setAnswer}
                    textColor={colors.textPrimary}
                    textAlign={isRtl ? "right" : "left"}
                    theme={challengeInputTheme}
                    style={styles.input}
                    contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
                    outlineStyle={isRtl ? styles.inputOutlineRtl : undefined}
                    returnKeyType="done"
                    onSubmitEditing={validateMissingWordAnswer}
                    editable={!revealAnswer}
                    onFocus={onAnswerFocus}
                    onBlur={onAnswerBlur}
                  />
                <PrimaryButton
                  label={t("wordRecall.submit")}
                  onPress={validateMissingWordAnswer}
                  disabled={remainingSec === 0 || revealAnswer}
                  variant="primary"
                />
                {!revealAnswer ? (
                  <PrimaryButton label={t("challenge.reveal")} onPress={revealMissingWordAnswer} variant="secondary" icon="eye-outline" />
                ) : null}
                <PrimaryButton label={t("challenge.next")} onPress={advanceToNextAyah} variant={revealAnswer ? "primary" : "secondary"} />
                {feedback ? (
                  <Animated.View
                    entering={reducedMotion ? undefined : FadeIn.duration(220)}
                    style={[
                      styles.feedbackWrap,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.outline },
                      animatedFeedbackStyle,
                    ]}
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
                {revealAnswer && targetWord ? (
                  <View
                    style={[
                      styles.answerRevealWrap,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.outline },
                    ]}
                  >
                    <Text style={[styles.answerRevealText, { color: colors.textPrimary }]}>
                      {t("competition.missingReveal").replace("{word}", targetWord)}
                    </Text>
                    <Text style={[styles.answerRevealHint, { color: colors.textSecondary }]}>
                      {ayah.surahNameEnglish} ({ayah.surahNameArabic}) · #{ayah.surahNumber}:{ayah.ayahNumber}
                    </Text>
                    <Text style={[styles.answerRevealHint, { color: colors.textSecondary }]}>
                      {t("challenge.revealCountsIncorrect")}
                    </Text>
                  </View>
                ) : null}
              </AnimatedCard>
              </View>
            </>
          ) : (
            <>
              <SectionEyebrow marginBottom={12}>{t("challenge.eyebrowAyah")}</SectionEyebrow>
              <AnimatedCard delay={90}>
                <Text style={[styles.ayahHint, { color: colors.textSecondary }]}>{t("challenge.readAyah")}</Text>
                <View
                  ref={shareCardRef}
                  collapsable={false}
                  style={[styles.shareCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.outline }]}
                >
                  <Text style={[styles.shareCardTitle, { color: colors.textSecondary }]}>{t("challenge.shareTitle")}</Text>
                  <View style={styles.arabicWrap}>
                    <Text style={[ayahTextStyle, { color: colors.textPrimary }]}>{`\u202B${ayah.ayahTextArabic}\u202C`}</Text>
                  </View>
                  {revealAnswer ? (
                    <Text style={[styles.shareAnswerText, { color: colors.textSecondary }]}>
                      {t("challenge.shareAnswerLabel")}: {ayah.surahNameEnglish} ({ayah.surahNameArabic}) - #{ayah.surahNumber}
                    </Text>
                  ) : null}
                  <Text style={[styles.shareCardFooter, { color: colors.textSecondary }]}>{t("challenge.shareFooter")}</Text>
                </View>
                <PrimaryButton
                  label={t("challenge.shareAyahImage")}
                  onPress={() => void shareAyahImage()}
                  variant="secondary"
                  icon="share-variant-outline"
                  disabled={shareBusy}
                />
              </AnimatedCard>
              <View ref={answerSectionRef} collapsable={false}>
                <SectionEyebrow marginBottom={12}>{t("challenge.eyebrowAnswer")}</SectionEyebrow>
                <AnimatedCard delay={130}>
                  <Text style={[styles.inputLabel, { color: colors.textPrimary }, isRtl && styles.inputLabelRtl]}>
                    {t("challenge.inputLabel")}
                  </Text>
                  <TextInput
                    mode="outlined"
                    label=""
                    accessibilityLabel={t("challenge.inputLabel")}
                    placeholder={isRtl ? `\u202B${t("challenge.inputPlaceholder")}\u202C` : t("challenge.inputPlaceholder")}
                    placeholderTextColor={colors.textSecondary}
                    value={answer}
                    onChangeText={setAnswer}
                    textColor={colors.textPrimary}
                    textAlign={isRtl ? "right" : "left"}
                    theme={challengeInputTheme}
                    style={styles.input}
                    contentStyle={isRtl ? styles.inputContentRtl : styles.inputContent}
                    outlineStyle={isRtl ? styles.inputOutlineRtl : undefined}
                    returnKeyType="done"
                    onSubmitEditing={validateAnswer}
                    editable={!revealAnswer}
                    onFocus={onAnswerFocus}
                    onBlur={onAnswerBlur}
                  />
                <PrimaryButton label={t("challenge.submit")} onPress={validateAnswer} disabled={remainingSec === 0 || revealAnswer} variant="primary" />
                {!revealAnswer ? (
                  <PrimaryButton label={t("challenge.reveal")} onPress={revealCurrentAnswer} variant="secondary" icon="eye-outline" />
                ) : null}
                <PrimaryButton label={t("challenge.next")} onPress={advanceToNextAyah} variant={revealAnswer ? "primary" : "secondary"} />
                {feedback ? (
                  <Animated.View
                    entering={reducedMotion ? undefined : FadeIn.duration(220)}
                    style={[
                      styles.feedbackWrap,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.outline },
                      animatedFeedbackStyle,
                    ]}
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
                {revealAnswer ? (
                  <View
                    style={[
                      styles.answerRevealWrap,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.outline },
                    ]}
                  >
                    <Text style={[styles.answerRevealText, { color: colors.textPrimary }]}>
                      {t("challenge.answerReveal")} {ayah.surahNameEnglish} ({ayah.surahNameArabic}) - #{ayah.surahNumber}
                    </Text>
                    <Text style={[styles.answerRevealHint, { color: colors.textSecondary }]}>
                      {t("challenge.revealCountsIncorrect")}
                    </Text>
                  </View>
                ) : null}
                  <Text style={[styles.hint, { color: colors.textSecondary }]}>{t("challenge.hint")}</Text>
                </AnimatedCard>
              </View>
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 8,
  },
  progressCaption: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  progressTime: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  progressMeta: { fontSize: 16, lineHeight: 22, fontWeight: "600", fontVariant: ["tabular-nums"] },
  progressUnit: { fontSize: 13, lineHeight: 20, fontWeight: "400" },
  progressBar: { height: 4, borderRadius: 2 },
  floatingTimerRoot: {
    position: "absolute",
    zIndex: 30,
  },
  floatingTimer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minWidth: 56,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  floatingTimerNumber: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  floatingTimerUnit: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "400",
  },
  loader: { marginVertical: 16 },
  sessionCompleteTitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
  },
  sessionCompleteBody: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 16,
    textAlign: "center",
    fontWeight: "400",
  },
  ayahHint: { fontSize: 14, lineHeight: 22, marginBottom: 12, fontWeight: "400" },
  arabicWrap: {
    direction: "ltr",
    width: "100%",
  },
  arabic: {
    width: "100%",
    fontSize: 34,
    lineHeight: 62,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 4,
  },
  arabicMedium: {
    width: "100%",
    fontSize: 29,
    lineHeight: 52,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 4,
  },
  arabicCompact: {
    width: "100%",
    fontSize: 24,
    lineHeight: 44,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 4,
  },
  arabicMissing: {
    width: "100%",
    fontSize: 28,
    lineHeight: 52,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 4,
  },
  arabicMissingMedium: {
    width: "100%",
    fontSize: 24,
    lineHeight: 44,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 4,
  },
  arabicMissingCompact: {
    width: "100%",
    fontSize: 21,
    lineHeight: 38,
    textAlign: "right",
    writingDirection: "rtl",
    marginBottom: 4,
  },
  shareCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
  },
  shareCardTitle: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
    marginBottom: 8,
    textAlign: "center",
  },
  shareAnswerText: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    fontWeight: "400",
  },
  shareCardFooter: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  input: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "500",
    marginBottom: 8,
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
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  feedbackText: { fontSize: 15, lineHeight: 22, fontWeight: "500" },
  answerRevealWrap: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  answerRevealText: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 24,
  },
  answerRevealHint: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    fontWeight: "400",
  },
  hint: { fontSize: 14, lineHeight: 22, marginTop: 4 },
  error: { fontSize: 15, lineHeight: 22, marginBottom: 12, fontWeight: "500" },
});
