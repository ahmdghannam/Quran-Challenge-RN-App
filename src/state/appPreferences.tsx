import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, AppState, useColorScheme } from "react-native";
import { applyChallengeNotificationSchedule } from "../services/notificationService";
import { loadChallengeConfig } from "../services/storageService";
import { AppColors, darkColors, lightColors } from "../theme/palettes";

export type Language = "en" | "ar";
type ThemeMode = "dark" | "light";

/** BCP 47 locale from the JS runtime (Hermes); avoids a native `expo-localization` dependency. */
export function readDeviceLocaleTag(): string {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (locale && typeof locale === "string" && locale.length > 0) {
      return locale;
    }
  } catch {
    // ignore
  }
  return "en";
}

/** App ships `en` and `ar` only; any other or missing system language → English. */
export function languageFromLocaleTag(tag: string): Language {
  const raw = tag.split("-")[0]?.trim().toLowerCase() ?? "";
  if (!raw) {
    return "en";
  }
  if (raw.startsWith("ar")) {
    return "ar";
  }
  return "en";
}

export function resolveLanguageFromDevice(): Language {
  return languageFromLocaleTag(readDeviceLocaleTag());
}

function useDeviceLocaleTag(): string {
  const [tag, setTag] = useState(() => readDeviceLocaleTag());
  useEffect(() => {
    const refresh = () => setTag(readDeviceLocaleTag());
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        refresh();
      }
    });
    return () => sub.remove();
  }, []);
  return tag;
}

function systemThemeFromScheme(scheme: ReturnType<typeof useColorScheme>): ThemeMode {
  return scheme === "light" ? "light" : "dark";
}

export type TranslationKey =
  | "common.cancel"
  | "common.done"
  | "common.ok"
  | "common.error"
  | "home.title"
  | "home.subtitle"
  | "home.today"
  | "home.todayPractice"
  | "home.noChallenge"
  | "home.configScheduled"
  | "home.configRandom"
  | "home.streakLine"
  | "home.streakStatShort"
  | "home.correctStatShort"
  | "home.completedLine"
  | "home.challengeModes"
  | "home.challengeIntro"
  | "home.sessionPlayCardTitle"
  | "home.sessionPlayCardHint"
  | "home.scheduling"
  | "home.schedule"
  | "home.upcomingSchedules"
  | "home.noUpcomingSchedules"
  | "home.scheduledRow"
  | "home.randomRow"
  | "home.playFab"
  | "home.history"
  | "home.settings"
  | "home.quickPractice"
  | "home.quickPracticeDescription"
  | "home.suggestedMode"
  | "home.pinnedMode"
  | "home.choosePinnedMode"
  | "home.pinnedModeHint"
  | "home.tabHome"
  | "home.tabGames"
  | "home.wordRecall"
  | "home.wordRecallHint"
  | "modes.title"
  | "modes.subtitle"
  | "modes.pin"
  | "modes.unpin"
  | "modes.pinError"
  | "sessionSetup.title"
  | "sessionSetup.subtitle"
  | "sessionSetup.roundsLabel"
  | "sessionSetup.roundsHint"
  | "sessionSetup.questionTypeLabel"
  | "sessionSetup.questionTypesHint"
  | "sessionSetup.typeGuessSurah"
  | "sessionSetup.typeMissingWord"
  | "sessionSetup.start"
  | "home.competitionCardTitle"
  | "home.competitionCardHint"
  | "competition.setupTitle"
  | "competition.setupSubtitle"
  | "competition.eyebrowMode"
  | "competition.modeTeams"
  | "competition.modeMembers"
  | "competition.modeHint"
  | "competition.eyebrowNames"
  | "competition.teamNameLabel"
  | "competition.membersCountLabel"
  | "competition.addMemberA11y"
  | "competition.removeMemberA11y"
  | "competition.playerNameLabel"
  | "competition.colorsNote"
  | "competition.eyebrowRules"
  | "competition.questionCountLabel"
  | "competition.durationLabel"
  | "competition.questionTypeLabel"
  | "competition.questionTypesHint"
  | "competition.typeGuessSurah"
  | "competition.typeMissingWord"
  | "competition.start"
  | "competition.defaultTeamName"
  | "competition.defaultPlayer"
  | "competition.teamsCountLabel"
  | "competition.addTeamA11y"
  | "competition.removeTeamA11y"
  | "competition.questionMinHint"
  | "competition.turnFor"
  | "competition.awardHintTurn"
  | "competition.playTitle"
  | "competition.playSubtitle"
  | "competition.loading"
  | "competition.scoreboard"
  | "competition.awardTitle"
  | "competition.tapToAward"
  | "competition.noPoint"
  | "competition.nextRound"
  | "competition.doneTitle"
  | "competition.doneSubtitle"
  | "competition.doneBody"
  | "competition.backHome"
  | "competition.loadError"
  | "competition.timeout"
  | "competition.missingReveal"
  | "challenge.titleSession"
  | "challenge.sessionKindMixed"
  | "challenge.sessionKindGuessSurah"
  | "challenge.sessionKindMissingWord"
  | "challenge.titleInstant"
  | "challenge.titleScheduled"
  | "challenge.titleRandom"
  | "challenge.mode"
  | "challenge.roundTime"
  | "challenge.secondsShort"
  | "challenge.readAyah"
  | "challenge.inputLabel"
  | "challenge.inputPlaceholder"
  | "challenge.submit"
  | "challenge.reveal"
  | "challenge.next"
  | "challenge.hint"
  | "challenge.typeFirst"
  | "challenge.correct"
  | "challenge.incorrect"
  | "challenge.timeout"
  | "challenge.answerReveal"
  | "challenge.revealRecorded"
  | "challenge.revealCountsIncorrect"
  | "challenge.loadError"
  | "challenge.modeInstantLabel"
  | "challenge.modeScheduledLabel"
  | "challenge.modeRandomLabel"
  | "challenge.sessionSubtitle"
  | "challenge.sessionScore"
  | "challenge.sessionCompleteTitle"
  | "challenge.sessionCompleteBody"
  | "challenge.finish"
  | "challenge.retry"
  | "challenge.shareAyahImage"
  | "challenge.shareUnavailable"
  | "challenge.shareFailed"
  | "challenge.shareTitle"
  | "challenge.shareFooter"
  | "challenge.shareAnswerLabel"
  | "settings.title"
  | "settings.subtitle"
  | "settings.language"
  | "settings.theme"
  | "settings.themeDark"
  | "settings.themeLight"
  | "settings.syncLanguageWithDevice"
  | "settings.syncThemeWithDevice"
  | "settings.eyebrowPrivacy"
  | "settings.eyebrowExperience"
  | "settings.eyebrowActions"
  | "settings.dataPolicyHeading"
  | "settings.dataPolicyBody"
  | "settings.reducedMotion"
  | "settings.testNotif"
  | "settings.resetData"
  | "settings.resetConfirmTitle"
  | "settings.resetConfirmBody"
  | "settings.resetConfirmAction"
  | "settings.resetDoneTitle"
  | "settings.resetDoneBody"
  | "settings.resetWithOnboarding"
  | "settings.notifDeniedTitle"
  | "settings.notifDeniedBody"
  | "settings.notifTestOkTitle"
  | "settings.notifTestOkBody"
  | "history.title"
  | "history.subtitle"
  | "history.eyebrow"
  | "history.emptyTitle"
  | "history.emptyBody"
  | "history.emptyFiltered"
  | "history.listEyebrow"
  | "history.filterAll"
  | "history.showFilters"
  | "history.hideFilters"
  | "history.filterOutcome"
  | "history.filterMode"
  | "history.outcomeCorrect"
  | "history.outcomeIncorrect"
  | "history.outcomeTimeout"
  | "history.modeInstant"
  | "history.modeScheduled"
  | "history.modeRandom"
  | "history.modeWordRecall"
  | "history.metaLine"
  | "history.statsLine"
  | "history.secondsResolved"
  | "challenge.eyebrowRound"
  | "challenge.eyebrowAyah"
  | "challenge.eyebrowAnswer"
  | "scheduled.title"
  | "scheduled.subtitle"
  | "scheduled.eyebrowToggle"
  | "scheduled.eyebrowTimes"
  | "scheduled.enableLabel"
  | "scheduled.timesLabel"
  | "scheduled.timesHint"
  | "scheduled.addTime"
  | "scheduled.removeTimeA11y"
  | "scheduled.save"
  | "scheduled.saveErrorTitle"
  | "scheduled.saveOkTitle"
  | "scheduled.saveOkBody"
  | "scheduled.errorNoTimes"
  | "random.title"
  | "random.subtitle"
  | "random.eyebrowToggle"
  | "random.eyebrowWindow"
  | "random.eyebrowCount"
  | "random.enableLabel"
  | "random.windowLabel"
  | "random.windowHint"
  | "random.windowStart"
  | "random.windowEnd"
  | "random.countLabel"
  | "random.save"
  | "random.saveErrorTitle"
  | "random.saveOkTitle"
  | "random.saveOkBody"
  | "onboarding.eyebrow"
  | "onboarding.chip"
  | "onboarding.appName"
  | "onboarding.heroBody"
  | "onboarding.remindersTitle"
  | "onboarding.remindersBody"
  | "onboarding.privacyBody"
  | "onboarding.cardTitle"
  | "onboarding.cardBody"
  | "onboarding.cta"
  | "app.loading"
  | "wordRecall.title"
  | "wordRecall.loading"
  | "wordRecall.subtitle"
  | "wordRecall.prompt"
  | "wordRecall.eyebrowAyah"
  | "wordRecall.eyebrowAnswer"
  | "wordRecall.inputLabel"
  | "wordRecall.inputPlaceholder"
  | "wordRecall.submit"
  | "wordRecall.nextAyah"
  | "wordRecall.correct"
  | "wordRecall.incorrectWithWord"
  | "wordRecall.typeFirst"
  | "wordRecall.loadError"
  | "notifications.title"
  | "notifications.scheduledBody"
  | "notifications.randomBody"
  | "notifications.setupErrorTitle"
  | "notifications.setupErrorBody"
  | "notifications.testBody";

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    "common.cancel": "Cancel",
    "common.done": "Done",
    "common.ok": "OK",
    "common.error": "Could not save",
    "home.title": "Quran practice",
    "home.subtitle": "Guess the Surah or recall a missing word",
    "home.today": "Today's practice",
    "home.todayPractice": "{rounds} rounds · {accuracy}% accuracy",
    "home.noChallenge": "No challenge configured yet. Start instantly or set your daily rhythm.",
    "home.configScheduled": "Scheduled: {times}",
    "home.configRandom": "Random: {count}/day · {start}–{end}",
    "home.streakLine": "{count}-day streak",
    "home.streakStatShort": "day streak",
    "home.correctStatShort": "correct challenges",
    "home.completedLine": "{count} correct challenges completed",
    "home.challengeModes": "Practice modes",
    "home.challengeIntro": "Pick a quick round, missing word, or session",
    "home.sessionPlayCardTitle": "Custom session",
    "home.sessionPlayCardHint": "Set the number of rounds and question types",
    "sessionSetup.title": "Session setup",
    "sessionSetup.subtitle": "Choose a round count and question types for one session",
    "sessionSetup.roundsLabel": "Rounds",
    "sessionSetup.roundsHint": "Choose 1 to 50 rounds",
    "sessionSetup.questionTypeLabel": "Question type",
    "sessionSetup.questionTypesHint": "Choose one or both; when both are selected, the question type varies each round",
    "sessionSetup.typeGuessSurah": "Guess the Surah",
    "sessionSetup.typeMissingWord": "Missing word",
    "sessionSetup.start": "Start session",
    "home.wordRecallHint": "Type the Arabic word missing from the ayah",
    "home.competitionCardTitle": "Group competition",
    "home.competitionCardHint": "Play as teams or individuals and track scores on this device",
    "competition.setupTitle": "Group competition",
    "competition.setupSubtitle": "Everything runs on this device. Players decide who earns each point.",
    "competition.eyebrowMode": "Format",
    "competition.modeTeams": "Teams",
    "competition.modeMembers": "Individual players",
    "competition.modeHint": "Choose teams or individual players. Turns rotate after each question.",
    "competition.eyebrowNames": "Participants",
    "competition.teamNameLabel": "Team",
    "competition.membersCountLabel": "Players: {n}",
    "competition.addMemberA11y": "Add player",
    "competition.removeMemberA11y": "Remove player",
    "competition.playerNameLabel": "Player {n}",
    "competition.colorsNote": "Each side gets its own color when you start.",
    "competition.eyebrowRules": "Round rules",
    "competition.questionCountLabel": "Questions in the match",
    "competition.durationLabel": "Seconds per question",
    "competition.questionTypeLabel": "Question style",
    "competition.questionTypesHint": "Turn on one or both. Both = a random mix each round.",
    "competition.typeGuessSurah": "Guess the Surah",
    "competition.typeMissingWord": "Missing word",
    "competition.start": "Start competition",
    "competition.defaultTeamName": "Team {n}",
    "competition.defaultPlayer": "Player {n}",
    "competition.teamsCountLabel": "Teams: {n}",
    "competition.addTeamA11y": "Add team",
    "competition.removeTeamA11y": "Remove team",
    "competition.questionMinHint": "Minimum is {n} (one question per side in rotation).",
    "competition.turnFor": "This question is for: {name}",
    "competition.awardHintTurn": "Give the point to {name} if they earned it, or choose no point.",
    "competition.playTitle": "Competition",
    "competition.playSubtitle": "Question {current} of {total}",
    "competition.loading": "Preparing the next question...",
    "competition.scoreboard": "Scoreboard",
    "competition.awardTitle": "Who gets this point?",
    "competition.tapToAward": "Award",
    "competition.noPoint": "No point this round",
    "competition.nextRound": "Next question",
    "competition.doneTitle": "Match over",
    "competition.doneSubtitle": "Final standings",
    "competition.doneBody": "Scores were tracked on this phone only. Celebrate the winners you agree on.",
    "competition.backHome": "Back to home",
    "competition.loadError": "Could not load a question. Try again.",
    "competition.timeout": "Time is up. Award the point or move on when you are ready.",
    "competition.missingReveal": "The word was: {word}",
    "home.scheduling": "Reminders",
    "home.schedule": "Schedule",
    "home.upcomingSchedules": "Upcoming reminders",
    "home.noUpcomingSchedules": "No reminders set. Choose a scheduled or random reminder above.",
    "home.scheduledRow": "Scheduled challenge",
    "home.randomRow": "Random reminder challenge",
    "home.playFab": "Guess the surah",
    "home.history": "History",
    "home.settings": "Settings",
    "home.quickPractice": "A quick round",
    "home.quickPracticeDescription": "Identify the Surah from an ayah",
    "home.suggestedMode": "Suggested mode",
    "home.pinnedMode": "Pinned mode",
    "home.choosePinnedMode": "Choose a mode to pin",
    "home.pinnedModeHint": "Pick a mode from Practice modes to add it here",
    "home.tabHome": "Home",
    "home.tabGames": "Games",
    "home.wordRecall": "Missing word",
    "modes.title": "Practice modes",
    "modes.subtitle": "Start a mode or pin one to Home for quick access",
    "modes.pin": "Pin {mode} to Home",
    "modes.unpin": "Unpin {mode}",
    "modes.pinError": "Your pinned mode could not be updated. Please try again.",
    "challenge.titleSession": "Session challenge",
    "challenge.sessionKindMixed": "Mixed",
    "challenge.sessionKindGuessSurah": "Guess Surah",
    "challenge.sessionKindMissingWord": "Missing word",
    "challenge.titleInstant": "Instant challenge",
    "challenge.titleScheduled": "Scheduled challenge",
    "challenge.titleRandom": "Random reminder",
    "challenge.mode": "Mode",
    "challenge.roundTime": "Time left",
    "challenge.secondsShort": "sec",
    "challenge.readAyah": "Read the ayah and identify the surah",
    "challenge.inputLabel": "Type the surah name or number",
    "challenge.inputPlaceholder": "For example, Al-Baqarah or 2",
    "challenge.submit": "Check answer",
    "challenge.reveal": "Show answer",
    "challenge.next": "Next ayah",
    "challenge.hint": "Answer with the surah name in Arabic or English, or enter its number",
    "challenge.typeFirst": "Type a Surah name first.",
    "challenge.correct": "Correct: Surah {surah}",
    "challenge.incorrect": "Not quite. Try again or show the answer.",
    "challenge.timeout": "Time is up. The answer is shown; continue to the next ayah.",
    "challenge.answerReveal": "Answer:",
    "challenge.revealRecorded": "Attempt recorded.",
    "challenge.revealCountsIncorrect": "Revealing the answer counts as an incorrect attempt. Your answer is locked for this round.",
    "challenge.loadError": "Could not load challenge ayah. Please try again.",
    "challenge.modeInstantLabel": "Instant",
    "challenge.modeScheduledLabel": "Scheduled",
    "challenge.modeRandomLabel": "Random reminder",
    "challenge.sessionSubtitle": "Session {current}/{total} · {correct} correct",
    "challenge.sessionScore": "{correct} of {total} correct",
    "challenge.sessionCompleteTitle": "Session complete",
    "challenge.sessionCompleteBody": "Final score: {score}",
    "challenge.finish": "Finish session",
    "challenge.retry": "Retry",
    "challenge.shareAyahImage": "Share ayah image",
    "challenge.shareUnavailable": "Sharing is not available on this device.",
    "challenge.shareFailed": "Could not share image. Please try again.",
    "challenge.shareTitle": "Quran Challenge",
    "challenge.shareFooter": "Continue your Quran practice",
    "challenge.shareAnswerLabel": "Answer",
    "settings.title": "Settings",
    "settings.subtitle": "Manage your preferences and local data",
    "settings.language": "Language",
    "settings.theme": "Theme",
    "settings.themeDark": "Dark",
    "settings.themeLight": "Light",
    "settings.syncLanguageWithDevice": "Match device language",
    "settings.syncThemeWithDevice": "Match system theme",
    "settings.eyebrowPrivacy": "Privacy",
    "settings.eyebrowExperience": "Preferences",
    "settings.eyebrowActions": "More",
    "settings.dataPolicyHeading": "Data policy",
    "settings.dataPolicyBody": "No account, no personal data, and all progress remains on this device.",
    "settings.reducedMotion": "Reduced motion",
    "settings.testNotif": "Test notification permission",
    "settings.resetData": "Reset local data",
    "settings.resetConfirmTitle": "Reset local data?",
    "settings.resetConfirmBody": "This clears history, streaks, challenge settings, and scheduled notifications on this device.",
    "settings.resetConfirmAction": "Reset",
    "settings.resetDoneTitle": "Reset complete",
    "settings.resetDoneBody": "History, streaks, challenge settings, and reminders were cleared.",
    "settings.resetWithOnboarding": "Also show onboarding next launch",
    "settings.notifDeniedTitle": "Notifications",
    "settings.notifDeniedBody": "Permission was not granted. Enable notifications in system settings to use reminders.",
    "settings.notifTestOkTitle": "Test scheduled",
    "settings.notifTestOkBody": "A test notification is scheduled in about 4 seconds. Tap it to open a challenge.",
    "history.title": "Challenge history",
    "history.subtitle": "Review your recent rounds and results",
    "history.eyebrow": "Sessions",
    "history.emptyTitle": "No sessions yet",
    "history.emptyBody": "Play a challenge to see your rounds here. Your last 100 sessions stay on this device.",
    "history.emptyFiltered": "No rounds match these filters",
    "history.listEyebrow": "Recent sessions",
    "history.filterAll": "All",
    "history.showFilters": "Show filters",
    "history.hideFilters": "Hide filters",
    "history.filterOutcome": "Outcome",
    "history.filterMode": "Mode",
    "history.outcomeCorrect": "Correct",
    "history.outcomeIncorrect": "Incorrect",
    "history.outcomeTimeout": "Timed out",
    "history.modeInstant": "Instant",
    "history.modeScheduled": "Scheduled",
    "history.modeRandom": "Random",
    "history.modeWordRecall": "Missing word",
    "history.metaLine": "Surah {surah} · Ayah {ayah}",
    "history.statsLine": "Correct rounds: {correct} of {total}",
    "history.secondsResolved": "Time left: {n} sec",
    "challenge.eyebrowRound": "Round",
    "challenge.eyebrowAyah": "Ayah",
    "challenge.eyebrowAnswer": "Your answer",
    "scheduled.title": "Scheduled reminders",
    "scheduled.subtitle": "Daily fixed-time reminders",
    "scheduled.eyebrowToggle": "Reminder",
    "scheduled.eyebrowTimes": "Times",
    "scheduled.enableLabel": "Enable scheduled reminders",
    "scheduled.timesLabel": "Reminder times",
    "scheduled.timesHint": "Tap a time to change it. Add more reminders if you like.",
    "scheduled.addTime": "Add time",
    "scheduled.removeTimeA11y": "Remove this reminder time",
    "scheduled.save": "Save schedule",
    "scheduled.saveErrorTitle": "Could not save",
    "scheduled.saveOkTitle": "Saved",
    "scheduled.saveOkBody": "Your scheduled reminders are updated.",
    "scheduled.errorNoTimes": "Add at least one reminder time or turn scheduled reminders off.",
    "random.title": "Random reminders",
    "random.subtitle": "Set the daily window and number of challenge reminders",
    "random.eyebrowToggle": "Reminder",
    "random.eyebrowWindow": "Time window",
    "random.eyebrowCount": "Frequency",
    "random.enableLabel": "Enable random reminders",
    "random.windowLabel": "Allowed hours",
    "random.windowHint": "Choose when random reminders can arrive",
    "random.windowStart": "Window opens",
    "random.windowEnd": "Window closes",
    "random.countLabel": "Random challenges per day",
    "random.save": "Save reminders",
    "random.saveErrorTitle": "Could not save",
    "random.saveOkTitle": "Saved",
    "random.saveOkBody": "Random reminders are scheduled for the upcoming week.",
    "onboarding.eyebrow": "Practice options",
    "onboarding.chip": "No login required",
    "onboarding.appName": "Quran Challenge",
    "onboarding.heroBody": "Practice Quran recall with Surah and missing-word challenges.",
    "onboarding.remindersTitle": "Flexible reminders",
    "onboarding.remindersBody": "Choose fixed times or random challenges within a time window.",
    "onboarding.privacyBody": "No account, no personal data, and progress stays on this device.",
    "onboarding.cardTitle": "Practice modes",
    "onboarding.cardBody": "Guess the Surah from an ayah or recall its missing word.",
    "onboarding.cta": "Start practicing",
    "app.loading": "Preparing your Quran Challenge...",
    "wordRecall.title": "Recall the missing word",
    "wordRecall.loading": "Finding an ayah...",
    "wordRecall.subtitle": "{surah} · Ayah {ayah}",
    "wordRecall.prompt": "Type the missing word exactly as it appears in the ayah",
    "wordRecall.eyebrowAyah": "Ayah",
    "wordRecall.eyebrowAnswer": "Your answer",
    "wordRecall.inputLabel": "Your answer",
    "wordRecall.inputPlaceholder": "Arabic word",
    "wordRecall.submit": "Check",
    "wordRecall.nextAyah": "Next ayah",
    "wordRecall.correct": "Correct",
    "wordRecall.incorrectWithWord": "Not quite. The word was: {word}",
    "wordRecall.typeFirst": "Type the word first",
    "wordRecall.loadError": "Could not load an ayah. Please try again.",
    "notifications.title": "Quran Challenge",
    "notifications.scheduledBody": "Time for your scheduled challenge.",
    "notifications.randomBody": "Surprise challenge - tap to play.",
    "notifications.setupErrorTitle": "Notifications unavailable",
    "notifications.setupErrorBody": "Could not set up challenge notifications. Check notification access and try again.",
    "notifications.testBody": "Test reminder - tap to open a challenge.",
  },
  ar: {
    "common.cancel": "إلغاء",
    "common.done": "تم",
    "common.ok": "حسنا",
    "common.error": "تعذر الحفظ",
    "home.title": "مراجعة القرآن",
    "home.subtitle": "خمّن السورة أو أكمل الكلمة الناقصة",
    "home.today": "تدريب اليوم",
    "home.todayPractice": "{rounds} جولات · دقة {accuracy}%",
    "home.noChallenge": "لا يوجد تحدي مضبوط حاليا. ابدأ الآن أو اضبط جدولك اليومي.",
    "home.configScheduled": "مجدول: {times}",
    "home.configRandom": "عشوائي: {count}/يوم · {start}–{end}",
    "home.streakLine": "سلسلة {count} يوم",
    "home.streakStatShort": "أيام متتالية",
    "home.correctStatShort": "تحديات صحيحة",
    "home.completedLine": "{count} تحديات صحيحة مكتملة",
    "home.challengeModes": "طرق المراجعة",
    "home.challengeIntro": "اختر جولة سريعة، أو كلمة مفقودة، أو جلسة",
    "home.sessionPlayCardTitle": "جلسة مخصصة",
    "home.sessionPlayCardHint": "حدّد عدد الجولات وأنواع الأسئلة",
    "sessionSetup.title": "إعداد الجلسة",
    "sessionSetup.subtitle": "اختر عدد الجولات وأنواع الأسئلة لجلسة واحدة",
    "sessionSetup.roundsLabel": "عدد الجولات",
    "sessionSetup.roundsHint": "اختر من جولة واحدة إلى 50 جولة",
    "sessionSetup.questionTypeLabel": "نوع السؤال",
    "sessionSetup.questionTypesHint": "اختر نوعًا واحدًا أو كليهما؛ عند اختيار الاثنين يتغير النوع في كل جولة",
    "sessionSetup.typeGuessSurah": "خمّن السورة",
    "sessionSetup.typeMissingWord": "كلمة مفقودة",
    "sessionSetup.start": "ابدأ الجلسة",
    "home.wordRecallHint": "اكتب الكلمة العربية الناقصة من الآية",
    "home.competitionCardTitle": "تحدي جماعي",
    "home.competitionCardHint": "العبوا كفرق أو أفراد، وتابعوا النقاط على الجهاز",
    "competition.setupTitle": "تحدي جماعي",
    "competition.setupSubtitle": "كل شيء على هذا الجهاز. اللاعبون يقررون من يأخذ النقطة.",
    "competition.eyebrowMode": "الشكل",
    "competition.modeTeams": "فرق",
    "competition.modeMembers": "لاعبون أفراد",
    "competition.modeHint": "اختر الفرق أو اللاعبين الأفراد. يتناوبون بعد كل سؤال.",
    "competition.eyebrowNames": "المشاركون",
    "competition.teamNameLabel": "فريق",
    "competition.membersCountLabel": "اللاعبون: {n}",
    "competition.addMemberA11y": "إضافة لاعب",
    "competition.removeMemberA11y": "إزالة لاعب",
    "competition.playerNameLabel": "اللاعب {n}",
    "competition.colorsNote": "يُعطى كل طرف لونًا خاصًا عند البدء.",
    "competition.eyebrowRules": "قواعد الجولة",
    "competition.questionCountLabel": "عدد الأسئلة في المباراة",
    "competition.durationLabel": "ثوانٍ لكل سؤال",
    "competition.questionTypeLabel": "نوع السؤال",
    "competition.questionTypesHint": "فعّل واحدا أو الاثنين. الاثنان معًا = خلط عشوائي كل جولة.",
    "competition.typeGuessSurah": "خمّن السورة",
    "competition.typeMissingWord": "كلمة مفقودة",
    "competition.start": "ابدأ التحدي",
    "competition.defaultTeamName": "فريق {n}",
    "competition.defaultPlayer": "اللاعب {n}",
    "competition.teamsCountLabel": "الفرق: {n}",
    "competition.addTeamA11y": "إضافة فريق",
    "competition.removeTeamA11y": "إزالة فريق",
    "competition.questionMinHint": "الحد الأدنى {n} (سؤال لكل طرف بالتناوب).",
    "competition.turnFor": "هذا السؤال لـ: {name}",
    "competition.awardHintTurn": "امنح النقطة لـ {name} إن استحقها، أو اختر بلا نقطة.",
    "competition.playTitle": "التحدي الجماعي",
    "competition.playSubtitle": "السؤال {current} من {total}",
    "competition.loading": "جارٍ تجهيز السؤال التالي...",
    "competition.scoreboard": "لوحة النقاط",
    "competition.awardTitle": "من يأخذ هذه النقطة؟",
    "competition.tapToAward": "منح",
    "competition.noPoint": "لا نقطة هذه الجولة",
    "competition.nextRound": "السؤال التالي",
    "competition.doneTitle": "انتهت المباراة",
    "competition.doneSubtitle": "الترتيب النهائي",
    "competition.doneBody": "النقاط على هذا الهاتف فقط. احتفلوا بالفائزين كما يتفق الجميع.",
    "competition.backHome": "العودة للرئيسية",
    "competition.loadError": "تعذر تحميل سؤال. حاول مرة أخرى.",
    "competition.timeout": "انتهى الوقت. منح النقطة أو التقدم عند الجاهزية.",
    "competition.missingReveal": "الكلمة هي: {word}",
    "home.scheduling": "التذكيرات",
    "home.schedule": "الجدولة",
    "home.upcomingSchedules": "التذكيرات القادمة",
    "home.noUpcomingSchedules": "لا توجد تذكيرات بعد. اختر تذكيرًا مجدولًا أو عشوائيًا أعلاه.",
    "home.scheduledRow": "تحدي مجدول",
    "home.randomRow": "تحدي التذكير العشوائي",
    "home.playFab": "خمّن السورة",
    "home.history": "السجل",
    "home.settings": "الإعدادات",
    "home.quickPractice": "جولة سريعة",
    "home.quickPracticeDescription": "تعرّف إلى السورة من خلال آية",
    "home.suggestedMode": "النمط المقترح",
    "home.pinnedMode": "النمط المثبت",
    "home.choosePinnedMode": "اختر نمطًا لتثبيته",
    "home.pinnedModeHint": "اختر نمطًا من أنماط المراجعة ليظهر هنا",
    "home.tabHome": "الرئيسية",
    "home.tabGames": "الألعاب",
    "home.wordRecall": "الكلمة الناقصة",
    "modes.title": "أنماط المراجعة",
    "modes.subtitle": "ابدأ نمطًا أو ثبّته في الرئيسية للوصول السريع",
    "modes.pin": "ثبّت {mode} في الرئيسية",
    "modes.unpin": "أزل تثبيت {mode}",
    "modes.pinError": "تعذر تحديث النمط المثبت. حاول مرة أخرى.",
    "challenge.titleSession": "تحدي الجلسة",
    "challenge.sessionKindMixed": "مختلط",
    "challenge.sessionKindGuessSurah": "تخمين السورة",
    "challenge.sessionKindMissingWord": "كلمة مفقودة",
    "challenge.titleInstant": "تحدي فوري",
    "challenge.titleScheduled": "تحدي مجدول",
    "challenge.titleRandom": "تذكير عشوائي",
    "challenge.mode": "النمط",
    "challenge.roundTime": "الوقت المتبقي",
    "challenge.secondsShort": "ث",
    "challenge.readAyah": "اقرأ الآية وحدد السورة",
    "challenge.inputLabel": "اكتب اسم السورة أو رقمها",
    "challenge.inputPlaceholder": "مثال: البقرة أو 2",
    "challenge.submit": "تحقق",
    "challenge.reveal": "أظهر الإجابة",
    "challenge.next": "الآية التالية",
    "challenge.hint": "أجب باسم السورة بالعربية أو الإنجليزية، أو اكتب رقمها",
    "challenge.typeFirst": "اكتب اسم السورة أولًا",
    "challenge.correct": "إجابة صحيحة: سورة {surah}",
    "challenge.incorrect": "ليست صحيحة بعد. حاول مرة أخرى أو أظهر الإجابة",
    "challenge.timeout": "انتهى الوقت. ظهرت الإجابة؛ انتقل إلى الآية التالية",
    "challenge.answerReveal": "الإجابة:",
    "challenge.revealRecorded": "تم تسجيل المحاولة.",
    "challenge.revealCountsIncorrect": "إظهار الإجابة يُحسب كمحاولة غير صحيحة. تم قفل الإجابة لهذه الجولة.",
    "challenge.loadError": "تعذر تحميل آية التحدي. حاول مرة أخرى.",
    "challenge.modeInstantLabel": "فوري",
    "challenge.modeScheduledLabel": "مجدول",
    "challenge.modeRandomLabel": "تذكير عشوائي",
    "challenge.sessionSubtitle": "الجلسة {current}/{total} · {correct} صحيح",
    "challenge.sessionScore": "{correct} من {total} إجابات صحيحة",
    "challenge.sessionCompleteTitle": "اكتملت الجلسة",
    "challenge.sessionCompleteBody": "النتيجة النهائية: {score}",
    "challenge.finish": "إنهاء الجلسة",
    "challenge.retry": "إعادة المحاولة",
    "challenge.shareAyahImage": "مشاركة صورة الآية",
    "challenge.shareUnavailable": "المشاركة غير متاحة على هذا الجهاز.",
    "challenge.shareFailed": "تعذر مشاركة الصورة. حاول مرة أخرى.",
    "challenge.shareTitle": "تحدي القرآن",
    "challenge.shareFooter": "تابع مراجعة القرآن",
    "challenge.shareAnswerLabel": "الإجابة",
    "settings.title": "الإعدادات",
    "settings.subtitle": "إدارة تفضيلاتك وبياناتك المحلية",
    "settings.language": "اللغة",
    "settings.theme": "المظهر",
    "settings.themeDark": "داكن",
    "settings.themeLight": "فاتح",
    "settings.syncLanguageWithDevice": "مطابقة لغة الجهاز",
    "settings.syncThemeWithDevice": "مطابقة مظهر النظام",
    "settings.eyebrowPrivacy": "الخصوصية",
    "settings.eyebrowExperience": "التفضيلات",
    "settings.eyebrowActions": "المزيد",
    "settings.dataPolicyHeading": "سياسة البيانات",
    "settings.dataPolicyBody": "لا حساب ولا بيانات شخصية؛ كل التقدم يبقى على هذا الجهاز.",
    "settings.reducedMotion": "تقليل الحركة",
    "settings.testNotif": "اختبار إذن الإشعارات",
    "settings.resetData": "مسح البيانات المحلية",
    "settings.resetConfirmTitle": "مسح البيانات المحلية؟",
    "settings.resetConfirmBody": "سيتم مسح السجل والسلسلة وإعدادات التحديات والإشعارات المجدولة على هذا الجهاز.",
    "settings.resetConfirmAction": "مسح",
    "settings.resetDoneTitle": "تم المسح",
    "settings.resetDoneBody": "تم مسح السجل والسلسلة وإعدادات التحديات والتذكيرات.",
    "settings.resetWithOnboarding": "إظهار شاشة البداية عند التشغيل القادم",
    "settings.notifDeniedTitle": "الإشعارات",
    "settings.notifDeniedBody": "لم يُمنَح الإذن. فعّل الإشعارات من إعدادات النظام لاستخدام التذكيرات.",
    "settings.notifTestOkTitle": "تم جدولة الاختبار",
    "settings.notifTestOkBody": "سيتم إرسال إشعار تجريبي خلال نحو 4 ثوانٍ. اضغط عليه لفتح تحدٍ.",
    "history.title": "سجل التحديات",
    "history.subtitle": "راجع جولاتك ونتائجك الأخيرة",
    "history.eyebrow": "الجلسات",
    "history.emptyTitle": "لا جلسات بعد",
    "history.emptyBody": "العب تحديًا لعرض جولاتك هنا. تبقى آخر 100 جلسة على هذا الجهاز.",
    "history.emptyFiltered": "لا توجد جولات تطابق هذه المرشحات",
    "history.listEyebrow": "آخر الجلسات",
    "history.filterAll": "الكل",
    "history.showFilters": "إظهار عوامل التصفية",
    "history.hideFilters": "إخفاء عوامل التصفية",
    "history.filterOutcome": "النتيجة",
    "history.filterMode": "النمط",
    "history.outcomeCorrect": "صحيح",
    "history.outcomeIncorrect": "خطأ",
    "history.outcomeTimeout": "انتهى الوقت",
    "history.modeInstant": "فوري",
    "history.modeScheduled": "مجدول",
    "history.modeRandom": "عشوائي",
    "history.modeWordRecall": "كلمة مفقودة",
    "history.metaLine": "سورة {surah} · آية {ayah}",
    "history.statsLine": "الجولات الصحيحة: {correct} من {total}",
    "history.secondsResolved": "الوقت المتبقي: {n} ث",
    "challenge.eyebrowRound": "الجولة",
    "challenge.eyebrowAyah": "الآية",
    "challenge.eyebrowAnswer": "إجابتك",
    "scheduled.title": "تذكيرات مجدولة",
    "scheduled.subtitle": "تذكيرات يومية بأوقات ثابتة",
    "scheduled.eyebrowToggle": "التذكير",
    "scheduled.eyebrowTimes": "الأوقات",
    "scheduled.enableLabel": "تفعيل التذكيرات المجدولة",
    "scheduled.timesLabel": "أوقات التذكير",
    "scheduled.timesHint": "اضغط على وقت لتغييره. يمكنك إضافة عدة تذكيرات.",
    "scheduled.addTime": "إضافة وقت",
    "scheduled.removeTimeA11y": "حذف وقت التذكير",
    "scheduled.save": "حفظ الجدول",
    "scheduled.saveErrorTitle": "تعذر الحفظ",
    "scheduled.saveOkTitle": "تم الحفظ",
    "scheduled.saveOkBody": "تم تحديث التذكيرات المجدولة.",
    "scheduled.errorNoTimes": "أضف وقت تذكير واحدًا على الأقل أو عطّل التذكيرات المجدولة.",
    "random.title": "التذكيرات العشوائية",
    "random.subtitle": "حدّد الفترة اليومية وعدد التحديات المرسلة",
    "random.eyebrowToggle": "التذكير",
    "random.eyebrowWindow": "النافذة الزمنية",
    "random.eyebrowCount": "عدد التحديات",
    "random.enableLabel": "تفعيل التذكيرات العشوائية",
    "random.windowLabel": "الساعات المسموح بها",
    "random.windowHint": "اختر الفترة التي يمكن أن تصلك فيها التذكيرات العشوائية",
    "random.windowStart": "بداية النافذة",
    "random.windowEnd": "نهاية النافذة",
    "random.countLabel": "التحديات العشوائية يوميًا",
    "random.save": "حفظ التذكيرات",
    "random.saveErrorTitle": "تعذر الحفظ",
    "random.saveOkTitle": "تم الحفظ",
    "random.saveOkBody": "تم جدولة التذكيرات العشوائية للأسبوع القادم.",
    "onboarding.eyebrow": "خيارات المراجعة",
    "onboarding.chip": "بدون تسجيل",
    "onboarding.appName": "تحدي القرآن",
    "onboarding.heroBody": "راجع حفظك عبر تخمين السورة وإكمال الكلمة الناقصة.",
    "onboarding.remindersTitle": "تذكيرات مرنة",
    "onboarding.remindersBody": "اختر أوقاتًا ثابتة أو تحديات عشوائية ضمن فترة تحددها.",
    "onboarding.privacyBody": "لا حاجة إلى حساب أو بيانات شخصية؛ يبقى تقدمك على هذا الجهاز.",
    "onboarding.cardTitle": "طرق المراجعة",
    "onboarding.cardBody": "خمّن السورة من آية أو أكمل الكلمة الناقصة.",
    "onboarding.cta": "ابدأ المراجعة",
    "app.loading": "جاري تجهيز تحدي القرآن...",
    "wordRecall.title": "استذكر الكلمة الناقصة",
    "wordRecall.loading": "جارٍ البحث عن آية...",
    "wordRecall.subtitle": "{surah} · آية {ayah}",
    "wordRecall.prompt": "اكتب الكلمة الناقصة كما وردت في الآية",
    "wordRecall.eyebrowAyah": "الآية",
    "wordRecall.eyebrowAnswer": "إجابتك",
    "wordRecall.inputLabel": "إجابتك",
    "wordRecall.inputPlaceholder": "كلمة عربية",
    "wordRecall.submit": "تحقق",
    "wordRecall.nextAyah": "آية أخرى",
    "wordRecall.correct": "صحيح",
    "wordRecall.incorrectWithWord": "ليست صحيحة تمامًا. الكلمة هي: {word}",
    "wordRecall.typeFirst": "اكتب الكلمة أولًا",
    "wordRecall.loadError": "تعذر تحميل آية. حاول مرة أخرى.",
    "notifications.title": "تحدي القرآن",
    "notifications.scheduledBody": "حان وقت التحدي المجدول.",
    "notifications.randomBody": "تحدي مفاجئ - اضغط للبدء.",
    "notifications.setupErrorTitle": "الإشعارات غير متاحة",
    "notifications.setupErrorBody": "تعذر إعداد إشعارات التحدي. تحقق من صلاحية الإشعارات ثم حاول مرة أخرى.",
    "notifications.testBody": "تذكير تجريبي - اضغط لفتح تحد.",
  },
};

type AppPreferencesContextValue = {
  language: Language;
  isRtl: boolean;
  direction: "ltr" | "rtl";
  themeMode: ThemeMode;
  languageFollowSystem: boolean;
  themeFollowSystem: boolean;
  reducedMotion: boolean;
  colors: AppColors;
  setLanguage: (language: Language) => void;
  setLanguageFollowSystem: (follow: boolean) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setThemeFollowSystem: (follow: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  t: (key: TranslationKey) => string;
};

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);
const STORAGE_KEY = "qc:appPreferences:v1";

export async function getStoredLanguagePreference(): Promise<Language> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return resolveLanguageFromDevice();
    }
    const parsed = JSON.parse(raw) as {
      language?: Language;
      languageFollowSystem?: boolean;
    };
    if (parsed.languageFollowSystem === true) {
      return resolveLanguageFromDevice();
    }
    return parsed.language === "ar" ? "ar" : "en";
  } catch {
    return resolveLanguageFromDevice();
  }
}

export function getTranslation(language: Language, key: TranslationKey): string {
  return translations[language][key];
}

export function AppPreferencesProvider({ children }: PropsWithChildren) {
  const deviceLocaleTag = useDeviceLocaleTag();
  const colorScheme = useColorScheme();
  const [languageManual, setLanguageManual] = useState<Language>(() => languageFromLocaleTag(readDeviceLocaleTag()));
  const [languageFollowSystem, _setLanguageFollowSystem] = useState(true);
  const [themeManual, setThemeManual] = useState<ThemeMode>(() => systemThemeFromScheme(Appearance.getColorScheme()));
  const [themeFollowSystem, _setThemeFollowSystem] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [preferencesHydrated, setPreferencesHydrated] = useState(false);

  const effectiveLanguage = useMemo(
    () => (languageFollowSystem ? languageFromLocaleTag(deviceLocaleTag) : languageManual),
    [deviceLocaleTag, languageFollowSystem, languageManual]
  );

  const effectiveTheme = useMemo(
    () => (themeFollowSystem ? systemThemeFromScheme(colorScheme) : themeManual),
    [colorScheme, themeFollowSystem, themeManual]
  );

  useEffect(() => {
    const hydrate = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as {
              language?: Language;
              languageFollowSystem?: boolean;
              themeMode?: ThemeMode;
              themeFollowSystem?: boolean;
              reducedMotion?: boolean;
            };
            setLanguageManual(parsed.language === "ar" ? "ar" : "en");
            _setLanguageFollowSystem(parsed.languageFollowSystem === true);
            setThemeManual(parsed.themeMode === "light" ? "light" : "dark");
            _setThemeFollowSystem(parsed.themeFollowSystem === true);
            if (typeof parsed.reducedMotion === "boolean") {
              setReducedMotion(parsed.reducedMotion);
            }
          } catch {
            // Ignore malformed stored preferences.
          }
        } else {
          setLanguageManual(languageFromLocaleTag(readDeviceLocaleTag()));
          setThemeManual(systemThemeFromScheme(Appearance.getColorScheme()));
          _setLanguageFollowSystem(true);
          _setThemeFollowSystem(true);
        }
      } finally {
        setPreferencesHydrated(true);
      }
    };
    void hydrate();
  }, []);

  useEffect(() => {
    if (!preferencesHydrated) {
      return;
    }
    void AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        language: languageManual,
        languageFollowSystem,
        themeMode: themeManual,
        themeFollowSystem,
        reducedMotion,
      })
    );
  }, [preferencesHydrated, languageManual, languageFollowSystem, themeManual, themeFollowSystem, reducedMotion]);

  useEffect(() => {
    if (!preferencesHydrated) {
      return;
    }
    void (async () => {
      try {
        const cfg = await loadChallengeConfig();
        await applyChallengeNotificationSchedule(cfg);
      } catch (error) {
        console.error("Failed to update notifications for preferences", error);
      }
    })();
  }, [preferencesHydrated, effectiveLanguage]);

  const isRtl = effectiveLanguage === "ar";
  const direction = isRtl ? "rtl" : "ltr";

  const setLanguage = useCallback((next: Language) => {
    setLanguageManual(next);
    // Use internal setter only: the public wrapper re-applies device locale when `false`,
    // which would overwrite the segment the user just chose.
    _setLanguageFollowSystem(false);
  }, []);

  const setThemeMode = useCallback((next: ThemeMode) => {
    setThemeManual(next);
    _setThemeFollowSystem(false);
  }, []);

  const setLanguageFollowSystem = useCallback((follow: boolean) => {
    if (!follow) {
      setLanguageManual(languageFromLocaleTag(readDeviceLocaleTag()));
    }
    _setLanguageFollowSystem(follow);
  }, []);

  const setThemeFollowSystem = useCallback(
    (follow: boolean) => {
      if (!follow) {
        setThemeManual(systemThemeFromScheme(colorScheme));
      }
      _setThemeFollowSystem(follow);
    },
    [colorScheme]
  );

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      language: effectiveLanguage,
      isRtl,
      direction,
      themeMode: effectiveTheme,
      languageFollowSystem,
      themeFollowSystem,
      reducedMotion,
      colors: effectiveTheme === "dark" ? darkColors : lightColors,
      setLanguage,
      setLanguageFollowSystem,
      setThemeMode,
      setThemeFollowSystem,
      setReducedMotion,
      t: (key) => translations[effectiveLanguage][key],
    }),
    [
      direction,
      effectiveLanguage,
      effectiveTheme,
      isRtl,
      languageFollowSystem,
      reducedMotion,
      setLanguage,
      setThemeMode,
      themeFollowSystem,
    ]
  );

  return <AppPreferencesContext.Provider value={value}>{children}</AppPreferencesContext.Provider>;
}

export function useAppPreferences(): AppPreferencesContextValue {
  const context = useContext(AppPreferencesContext);
  if (!context) {
    throw new Error("useAppPreferences must be used inside AppPreferencesProvider");
  }
  return context;
}
