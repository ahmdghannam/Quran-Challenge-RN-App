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
  | "home.title"
  | "home.subtitle"
  | "home.today"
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
  | "home.wordRecall"
  | "home.wordRecallHint"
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
  | "history.listEyebrow"
  | "history.filterAll"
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
  | "notifications.channelName"
  | "notifications.title"
  | "notifications.scheduledBody"
  | "notifications.randomBody"
  | "notifications.testBody";

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    "common.cancel": "Cancel",
    "common.done": "Done",
    "common.ok": "OK",
    "home.title": "Assalamu Alaikum",
    "home.subtitle": "Ready for your next challenge?",
    "home.today": "Your achievements",
    "home.noChallenge": "No challenge configured yet. Start instantly or set your daily rhythm.",
    "home.configScheduled": "Scheduled: {times}",
    "home.configRandom": "Random: {count}/day · {start}–{end}",
    "home.streakLine": "{count}-day streak",
    "home.streakStatShort": "days",
    "home.correctStatShort": "correct",
    "home.completedLine": "{count} correct challenges completed",
    "home.challengeModes": "Challenge modes",
    "home.challengeIntro": "Center: one Surah round from the ayah. Below: word game, custom multi-round session, or group play.",
    "home.sessionPlayCardTitle": "Multi-round session",
    "home.sessionPlayCardHint": "Choose rounds and one or both question types (random mix if both).",
    "sessionSetup.title": "Session setup",
    "sessionSetup.subtitle": "Pick rounds and question type, then play straight through.",
    "sessionSetup.roundsLabel": "Rounds",
    "sessionSetup.roundsHint": "Any number from 1 to 50.",
    "sessionSetup.questionTypeLabel": "Question type",
    "sessionSetup.questionTypesHint": "Turn on one or both. Both = a random mix each round.",
    "sessionSetup.typeGuessSurah": "Guess the Surah",
    "sessionSetup.typeMissingWord": "Missing word",
    "sessionSetup.start": "Start session",
    "home.wordRecallHint": "Different game: type one Arabic word missing from the ayah.",
    "home.competitionCardTitle": "Group competition",
    "home.competitionCardHint": "Teams or players, local scoring, guess Surah or missing word.",
    "competition.setupTitle": "Group competition",
    "competition.setupSubtitle": "Everything runs on this device. Players decide who earns each point.",
    "competition.eyebrowMode": "Format",
    "competition.modeTeams": "Teams",
    "competition.modeMembers": "Individual players",
    "competition.modeHint": "Teams or players take turns in order for each question. Add more teams if you like.",
    "competition.eyebrowNames": "Names",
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
    "home.scheduling": "Challenge Scheduling",
    "home.schedule": "Schedule",
    "home.upcomingSchedules": "Upcoming reminders",
    "home.noUpcomingSchedules": "No reminders enabled yet. Add scheduled or random reminders below.",
    "home.scheduledRow": "Scheduled challenge",
    "home.randomRow": "Random reminder challenge",
    "home.playFab": "Guess Surah",
    "home.history": "History",
    "home.settings": "Settings",
    "home.wordRecall": "Missing word from ayah",
    "challenge.titleSession": "Session challenge",
    "challenge.sessionKindMixed": "Mixed",
    "challenge.sessionKindGuessSurah": "Guess Surah",
    "challenge.sessionKindMissingWord": "Missing word",
    "challenge.titleInstant": "Instant Challenge",
    "challenge.titleScheduled": "Scheduled Challenge",
    "challenge.titleRandom": "Random Reminder Challenge",
    "challenge.mode": "Mode",
    "challenge.roundTime": "Round time",
    "challenge.readAyah": "Read and identify the Surah",
    "challenge.inputLabel": "Type Surah name or number",
    "challenge.inputPlaceholder": "Example: Al-Baqarah or 2",
    "challenge.submit": "Submit Answer",
    "challenge.reveal": "Reveal Answer",
    "challenge.next": "Next Ayah",
    "challenge.hint": "Hint: You can answer in Arabic, English, or Surah number.",
    "challenge.typeFirst": "Type a Surah name first.",
    "challenge.correct": "Correct! This is Surah",
    "challenge.incorrect": "Not quite. Try again or reveal the answer.",
    "challenge.timeout": "Time up. Reveal the answer and try the next Ayah.",
    "challenge.answerReveal": "Answer:",
    "challenge.revealRecorded": "Attempt recorded.",
    "challenge.revealCountsIncorrect": "Revealing the answer counts as an incorrect attempt. Your answer is locked for this round.",
    "challenge.loadError": "Could not load challenge ayah. Please try again.",
    "challenge.modeInstantLabel": "Instant",
    "challenge.modeScheduledLabel": "Scheduled",
    "challenge.modeRandomLabel": "Random reminder",
    "challenge.sessionSubtitle": "Session {current}/{total} · {correct} correct",
    "challenge.sessionScore": "{correct}/{total} correct",
    "challenge.sessionCompleteTitle": "Session complete",
    "challenge.sessionCompleteBody": "Final score: {score}. Start another session or review your history.",
    "challenge.finish": "Finish session",
    "challenge.retry": "Retry",
    "challenge.shareAyahImage": "Share ayah image",
    "challenge.shareUnavailable": "Sharing is not available on this device.",
    "challenge.shareFailed": "Could not share image. Please try again.",
    "challenge.shareTitle": "Quran Challenge",
    "challenge.shareFooter": "Keep practicing daily.",
    "challenge.shareAnswerLabel": "Answer",
    "settings.title": "Settings",
    "settings.subtitle": "Private by default",
    "settings.language": "Language",
    "settings.theme": "Theme",
    "settings.themeDark": "Dark",
    "settings.themeLight": "Light",
    "settings.syncLanguageWithDevice": "Match device language",
    "settings.syncThemeWithDevice": "Match system theme",
    "settings.eyebrowPrivacy": "Privacy",
    "settings.eyebrowExperience": "Experience",
    "settings.eyebrowActions": "Actions",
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
    "history.title": "History & progress",
    "history.subtitle": "Track your growth daily",
    "history.eyebrow": "Activity",
    "history.emptyTitle": "No sessions yet",
    "history.emptyBody": "Play a challenge to see each round here. We keep your last 100 sessions on this device only.",
    "history.listEyebrow": "Recent sessions",
    "history.filterAll": "All",
    "history.filterOutcome": "Outcome",
    "history.filterMode": "Mode",
    "history.outcomeCorrect": "Correct",
    "history.outcomeIncorrect": "Incorrect",
    "history.outcomeTimeout": "Time up",
    "history.modeInstant": "Instant",
    "history.modeScheduled": "Scheduled",
    "history.modeRandom": "Random",
    "history.modeWordRecall": "Missing word",
    "history.metaLine": "Surah {surah} · Ayah {ayah}",
    "history.statsLine": "{correct} correct · {total} rounds logged",
    "history.secondsResolved": "{n}s left when resolved",
    "challenge.eyebrowRound": "Round",
    "challenge.eyebrowAyah": "Ayah",
    "challenge.eyebrowAnswer": "Your answer",
    "scheduled.title": "Scheduled challenge",
    "scheduled.subtitle": "Daily fixed-time reminders",
    "scheduled.eyebrowToggle": "Reminder",
    "scheduled.eyebrowTimes": "Schedule",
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
    "random.title": "Random reminder challenge",
    "random.subtitle": "Surprise yourself during the day",
    "random.eyebrowToggle": "Reminder",
    "random.eyebrowWindow": "Time window",
    "random.eyebrowCount": "Frequency",
    "random.enableLabel": "Enable random reminders",
    "random.windowLabel": "Window start and end",
    "random.windowHint": "Random reminder times are generated inside this window and refreshed when the schedule syncs.",
    "random.windowStart": "Window opens",
    "random.windowEnd": "Window closes",
    "random.countLabel": "Challenges per day",
    "random.save": "Save random setup",
    "random.saveErrorTitle": "Could not save",
    "random.saveOkTitle": "Saved",
    "random.saveOkBody": "Random reminders are scheduled for the upcoming week.",
    "onboarding.eyebrow": "Highlights",
    "onboarding.chip": "No login required",
    "onboarding.appName": "Quran Challenge",
    "onboarding.heroBody": "Train your memory with daily Ayah-based Surah guess challenges.",
    "onboarding.remindersTitle": "Flexible reminders",
    "onboarding.remindersBody": "Use fixed scheduled reminders or random reminder challenges inside a time window.",
    "onboarding.privacyBody": "No account, no personal data, and progress stays on this device.",
    "onboarding.cardTitle": "Modern, focused, and gamified",
    "onboarding.cardBody": "Instant play, scheduled reminders, and random surprise challenges with smooth interactions.",
    "onboarding.cta": "Start journey",
    "app.loading": "Preparing your Quran Challenge...",
    "wordRecall.title": "Word recall",
    "wordRecall.subtitle": "{surah} · Ayah {ayah}",
    "wordRecall.prompt": "Fill in the blank (one word as written in the ayah).",
    "wordRecall.eyebrowAyah": "Ayah",
    "wordRecall.eyebrowAnswer": "Your answer",
    "wordRecall.inputLabel": "Type the missing word",
    "wordRecall.inputPlaceholder": "Arabic word",
    "wordRecall.submit": "Check",
    "wordRecall.nextAyah": "Next ayah",
    "wordRecall.correct": "Correct — well done.",
    "wordRecall.incorrectWithWord": "Not quite. The word was: {word}",
    "wordRecall.typeFirst": "Type the word first.",
    "wordRecall.loadError": "Could not load an ayah. Please try again.",
    "notifications.channelName": "Challenge Reminders",
    "notifications.title": "Quran Challenge",
    "notifications.scheduledBody": "Time for your scheduled challenge.",
    "notifications.randomBody": "Surprise challenge - tap to play.",
    "notifications.testBody": "Test reminder - tap to open a challenge.",
  },
  ar: {
    "common.cancel": "إلغاء",
    "common.done": "تم",
    "common.ok": "حسنا",
    "home.title": "السلام عليكم",
    "home.subtitle": "جاهز لتحديك التالي؟",
    "home.today": "إنجازاتك",
    "home.noChallenge": "لا يوجد تحدي مضبوط حاليا. ابدأ الآن أو اضبط جدولك اليومي.",
    "home.configScheduled": "مجدول: {times}",
    "home.configRandom": "عشوائي: {count}/يوم · {start}–{end}",
    "home.streakLine": "سلسلة {count} يوم",
    "home.streakStatShort": "أيام",
    "home.correctStatShort": "صحيح",
    "home.completedLine": "{count} تحديات صحيحة مكتملة",
    "home.challengeModes": "أنماط اللعب",
    "home.challengeIntro": "الزر الأوسط: جولة واحدة (خمّن السورة). أدناه: كلمة مفقودة، جلسة بعدد جولات تختاره، أو لعب جماعي.",
    "home.sessionPlayCardTitle": "جلسة بعدة جولات",
    "home.sessionPlayCardHint": "عدد الجولات ونوع أو أنواع الأسئلة (خلط عشوائي إن اخترت الاثنين).",
    "sessionSetup.title": "إعداد الجلسة",
    "sessionSetup.subtitle": "حدد الجولات ونوع السؤال ثم العب متتابعًا.",
    "sessionSetup.roundsLabel": "عدد الجولات",
    "sessionSetup.roundsHint": "أي عدد من 1 إلى 50.",
    "sessionSetup.questionTypeLabel": "نوع السؤال",
    "sessionSetup.questionTypesHint": "فعّل واحدا أو الاثنين. الاثنان معًا = خلط عشوائي كل جولة.",
    "sessionSetup.typeGuessSurah": "خمّن السورة",
    "sessionSetup.typeMissingWord": "كلمة مفقودة",
    "sessionSetup.start": "ابدأ الجلسة",
    "home.wordRecallHint": "لعبة مختلفة: اكتب الكلمة العربية المفقودة من الآية.",
    "home.competitionCardTitle": "تحدي جماعي",
    "home.competitionCardHint": "فرق أو لاعبون، نقاط محلية، تخمين السورة أو كلمة مفقودة.",
    "competition.setupTitle": "تحدي جماعي",
    "competition.setupSubtitle": "كل شيء على هذا الجهاز. اللاعبون يقررون من يأخذ النقطة.",
    "competition.eyebrowMode": "الشكل",
    "competition.modeTeams": "فرق",
    "competition.modeMembers": "لاعبون أفراد",
    "competition.modeHint": "الفرق أو اللاعبون يتناوبون على كل سؤال. يمكنك إضافة فرق أكثر.",
    "competition.eyebrowNames": "الأسماء",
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
    "home.scheduling": "جدولة التحديات",
    "home.schedule": "الجدولة",
    "home.upcomingSchedules": "التذكيرات القادمة",
    "home.noUpcomingSchedules": "لا توجد تذكيرات مفعلة بعد. أضف تذكيرات مجدولة أو عشوائية أدناه.",
    "home.scheduledRow": "تحدي مجدول",
    "home.randomRow": "تحدي التذكير العشوائي",
    "home.playFab": "خمن السورة",
    "home.history": "السجل",
    "home.settings": "الإعدادات",
    "home.wordRecall": "الكلمة المفقودة من الآية",
    "challenge.titleSession": "تحدي الجلسة",
    "challenge.sessionKindMixed": "مختلط",
    "challenge.sessionKindGuessSurah": "تخمين السورة",
    "challenge.sessionKindMissingWord": "كلمة مفقودة",
    "challenge.titleInstant": "التحدي الفوري",
    "challenge.titleScheduled": "التحدي المجدول",
    "challenge.titleRandom": "تحدي التذكير العشوائي",
    "challenge.mode": "النمط",
    "challenge.roundTime": "وقت الجولة",
    "challenge.readAyah": "اقرأ الآية وحدد السورة",
    "challenge.inputLabel": "اكتب اسم السورة أو رقمها",
    "challenge.inputPlaceholder": "مثال: البقرة أو 2",
    "challenge.submit": "تحقق من الإجابة",
    "challenge.reveal": "إظهار الإجابة",
    "challenge.next": "الآية التالية",
    "challenge.hint": "تلميح: يمكنك الإجابة بالعربية أو الإنجليزية أو رقم السورة.",
    "challenge.typeFirst": "اكتب اسم السورة أولا.",
    "challenge.correct": "إجابة صحيحة! هذه سورة",
    "challenge.incorrect": "ليست صحيحة بعد. حاول مرة أخرى أو انتقل لآية أخرى.",
    "challenge.timeout": "انتهى الوقت. جرّب آية جديدة.",
    "challenge.answerReveal": "الإجابة:",
    "challenge.revealRecorded": "تم تسجيل المحاولة.",
    "challenge.revealCountsIncorrect": "إظهار الإجابة يُحسب كمحاولة غير صحيحة. تم قفل الإجابة لهذه الجولة.",
    "challenge.loadError": "تعذر تحميل آية التحدي. حاول مرة أخرى.",
    "challenge.modeInstantLabel": "فوري",
    "challenge.modeScheduledLabel": "مجدول",
    "challenge.modeRandomLabel": "تذكير عشوائي",
    "challenge.sessionSubtitle": "الجلسة {current}/{total} · {correct} صحيح",
    "challenge.sessionScore": "{correct}/{total} صحيح",
    "challenge.sessionCompleteTitle": "اكتملت الجلسة",
    "challenge.sessionCompleteBody": "النتيجة النهائية: {score}. ابدأ جلسة أخرى أو راجع السجل.",
    "challenge.finish": "إنهاء الجلسة",
    "challenge.retry": "إعادة المحاولة",
    "challenge.shareAyahImage": "مشاركة صورة الآية",
    "challenge.shareUnavailable": "المشاركة غير متاحة على هذا الجهاز.",
    "challenge.shareFailed": "تعذر مشاركة الصورة. حاول مرة أخرى.",
    "challenge.shareTitle": "تحدي القرآن",
    "challenge.shareFooter": "استمر في التدريب يوميا.",
    "challenge.shareAnswerLabel": "الإجابة",
    "settings.title": "الإعدادات",
    "settings.subtitle": "خصوصيتك أولا",
    "settings.language": "اللغة",
    "settings.theme": "المظهر",
    "settings.themeDark": "داكن",
    "settings.themeLight": "فاتح",
    "settings.syncLanguageWithDevice": "مطابقة لغة الجهاز",
    "settings.syncThemeWithDevice": "مطابقة مظهر النظام",
    "settings.eyebrowPrivacy": "الخصوصية",
    "settings.eyebrowExperience": "التجربة",
    "settings.eyebrowActions": "إجراءات",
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
    "history.title": "السجل والتقدم",
    "history.subtitle": "تتبع نموك يوميا",
    "history.eyebrow": "النشاط",
    "history.emptyTitle": "لا جلسات بعد",
    "history.emptyBody": "العب تحديا ليظهر كل جولة هنا. نحتفظ بآخر 100 جلسة على هذا الجهاز فقط.",
    "history.listEyebrow": "آخر الجلسات",
    "history.filterAll": "الكل",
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
    "history.statsLine": "{correct} صحيح · {total} جولة مسجّلة",
    "history.secondsResolved": "{n} ث متبقية عند الانتهاء",
    "challenge.eyebrowRound": "الجولة",
    "challenge.eyebrowAyah": "الآية",
    "challenge.eyebrowAnswer": "إجابتك",
    "scheduled.title": "التحدي المجدول",
    "scheduled.subtitle": "تذكيرات يومية بأوقات ثابتة",
    "scheduled.eyebrowToggle": "التذكير",
    "scheduled.eyebrowTimes": "المواعيد",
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
    "random.title": "تحدي التذكير العشوائي",
    "random.subtitle": "فاجئ نفسك خلال اليوم",
    "random.eyebrowToggle": "التذكير",
    "random.eyebrowWindow": "النافذة الزمنية",
    "random.eyebrowCount": "عدد التحديات",
    "random.enableLabel": "تفعيل التذكيرات العشوائية",
    "random.windowLabel": "بداية ونهاية النافذة",
    "random.windowHint": "يتم توليد أوقات التذكير العشوائي داخل هذه النافذة عند مزامنة الجدول.",
    "random.windowStart": "بداية النافذة",
    "random.windowEnd": "نهاية النافذة",
    "random.countLabel": "تحديات يوميا",
    "random.save": "حفظ الإعداد العشوائي",
    "random.saveErrorTitle": "تعذر الحفظ",
    "random.saveOkTitle": "تم الحفظ",
    "random.saveOkBody": "تم جدولة التذكيرات العشوائية للأسبوع القادم.",
    "onboarding.eyebrow": "أبرز المزايا",
    "onboarding.chip": "بدون تسجيل",
    "onboarding.appName": "تحدي القرآن",
    "onboarding.heroBody": "درّب ذاكرتك بتحديات يومية على الآيات وتخمين السورة.",
    "onboarding.remindersTitle": "تذكيرات مرنة",
    "onboarding.remindersBody": "استخدم تذكيرات ثابتة أو تحديات تذكير عشوائية داخل نافذة زمنية.",
    "onboarding.privacyBody": "لا حساب ولا بيانات شخصية؛ كل التقدم يبقى على هذا الجهاز.",
    "onboarding.cardTitle": "حديث، مركّز، وتفاعلي",
    "onboarding.cardBody": "لعب فوري، تذكيرات مجدولة، وتحديات مفاجئة بتجربة سلسة.",
    "onboarding.cta": "ابدأ الرحلة",
    "app.loading": "جاري تجهيز تحدي القرآن...",
    "wordRecall.title": "استذكار الكلمة",
    "wordRecall.subtitle": "{surah} · آية {ayah}",
    "wordRecall.prompt": "أكمل الفراغ بكلمة واحدة كما في الآية.",
    "wordRecall.eyebrowAyah": "الآية",
    "wordRecall.eyebrowAnswer": "إجابتك",
    "wordRecall.inputLabel": "اكتب الكلمة المفقودة",
    "wordRecall.inputPlaceholder": "كلمة عربية",
    "wordRecall.submit": "تحقق",
    "wordRecall.nextAyah": "آية أخرى",
    "wordRecall.correct": "صحيح — أحسنت.",
    "wordRecall.incorrectWithWord": "ليس تماما. الكلمة هي: {word}",
    "wordRecall.typeFirst": "اكتب الكلمة أولا.",
    "wordRecall.loadError": "تعذر تحميل آية. حاول مرة أخرى.",
    "notifications.channelName": "تذكيرات التحدي",
    "notifications.title": "تحدي القرآن",
    "notifications.scheduledBody": "حان وقت التحدي المجدول.",
    "notifications.randomBody": "تحدي مفاجئ - اضغط للبدء.",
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
      const cfg = await loadChallengeConfig();
      await applyChallengeNotificationSchedule(cfg);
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
