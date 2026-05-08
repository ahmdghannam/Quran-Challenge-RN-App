import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { AppColors, darkColors, lightColors } from "../theme/palettes";

export type Language = "en" | "ar";
type ThemeMode = "dark" | "light";

type TranslationKey =
  | "common.cancel"
  | "common.done"
  | "common.ok"
  | "home.title"
  | "home.subtitle"
  | "home.today"
  | "home.noChallenge"
  | "home.configScheduled"
  | "home.configRandom"
  | "home.scheduling"
  | "home.scheduledRow"
  | "home.randomRow"
  | "home.play"
  | "home.history"
  | "home.settings"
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
  | "challenge.retry"
  | "settings.title"
  | "settings.subtitle"
  | "settings.language"
  | "settings.theme"
  | "settings.themeDark"
  | "settings.themeLight"
  | "settings.eyebrowPrivacy"
  | "settings.eyebrowExperience"
  | "settings.eyebrowActions"
  | "settings.dataPolicyHeading"
  | "settings.dataPolicyBody"
  | "settings.reducedMotion"
  | "settings.testNotif"
  | "settings.resetData"
  | "settings.notifDeniedTitle"
  | "settings.notifDeniedBody"
  | "settings.notifTestOkTitle"
  | "settings.notifTestOkBody"
  | "settings.resetPlaceholderTitle"
  | "settings.resetPlaceholderBody"
  | "history.title"
  | "history.subtitle"
  | "history.eyebrow"
  | "history.emptyTitle"
  | "history.emptyBody"
  | "history.listEyebrow"
  | "history.outcomeCorrect"
  | "history.outcomeIncorrect"
  | "history.outcomeTimeout"
  | "history.modeInstant"
  | "history.modeScheduled"
  | "history.modeRandom"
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
  | "onboarding.cardTitle"
  | "onboarding.cardBody"
  | "onboarding.cta";

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    "common.cancel": "Cancel",
    "common.done": "Done",
    "common.ok": "OK",
    "home.title": "Assalamu Alaikum",
    "home.subtitle": "Ready for your next challenge?",
    "home.today": "Today at a glance",
    "home.noChallenge": "No challenge configured yet. Start instantly or set your daily rhythm.",
    "home.configScheduled": "Scheduled: {times}",
    "home.configRandom": "Random: {count}/day · {start}–{end}",
    "home.scheduling": "Challenge Scheduling",
    "home.scheduledRow": "Scheduled challenge",
    "home.randomRow": "Random reminder challenge",
    "home.play": "Play",
    "home.history": "History",
    "home.settings": "Settings",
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
    "challenge.retry": "Retry",
    "settings.title": "Settings",
    "settings.subtitle": "Private by default",
    "settings.language": "Language",
    "settings.theme": "Theme",
    "settings.themeDark": "Dark",
    "settings.themeLight": "Light",
    "settings.eyebrowPrivacy": "Privacy",
    "settings.eyebrowExperience": "Experience",
    "settings.eyebrowActions": "Actions",
    "settings.dataPolicyHeading": "Data policy",
    "settings.dataPolicyBody": "No account, no personal data, and all progress remains on this device.",
    "settings.reducedMotion": "Reduced motion",
    "settings.testNotif": "Test notification permission",
    "settings.resetData": "Reset local data",
    "settings.notifDeniedTitle": "Notifications",
    "settings.notifDeniedBody": "Permission was not granted. Enable notifications in system settings to use reminders.",
    "settings.notifTestOkTitle": "Test scheduled",
    "settings.notifTestOkBody": "A test notification is scheduled in about 4 seconds. Tap it to open a challenge.",
    "settings.resetPlaceholderTitle": "Reset data",
    "settings.resetPlaceholderBody": "Local reset will be available in a future update.",
    "history.title": "History & progress",
    "history.subtitle": "Track your growth daily",
    "history.eyebrow": "Activity",
    "history.emptyTitle": "No sessions yet",
    "history.emptyBody": "Play a challenge to see each round here. We keep your last 100 sessions on this device only.",
    "history.listEyebrow": "Recent sessions",
    "history.outcomeCorrect": "Correct",
    "history.outcomeIncorrect": "Incorrect",
    "history.outcomeTimeout": "Time up",
    "history.modeInstant": "Instant",
    "history.modeScheduled": "Scheduled",
    "history.modeRandom": "Random",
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
    "random.windowStart": "Window opens",
    "random.windowEnd": "Window closes",
    "random.countLabel": "Challenges per day",
    "random.save": "Save random setup",
    "random.saveErrorTitle": "Could not save",
    "random.saveOkTitle": "Saved",
    "random.saveOkBody": "Random reminders are scheduled for today and tomorrow.",
    "onboarding.eyebrow": "Highlights",
    "onboarding.chip": "No login required",
    "onboarding.appName": "Quran Challenge",
    "onboarding.heroBody": "Train your memory with daily Ayah-based Surah guess challenges.",
    "onboarding.cardTitle": "Modern, focused, and gamified",
    "onboarding.cardBody": "Instant play, scheduled reminders, and random surprise challenges with smooth interactions.",
    "onboarding.cta": "Start journey",
  },
  ar: {
    "common.cancel": "إلغاء",
    "common.done": "تم",
    "common.ok": "حسنا",
    "home.title": "السلام عليكم",
    "home.subtitle": "جاهز لتحديك التالي؟",
    "home.today": "ملخص اليوم",
    "home.noChallenge": "لا يوجد تحدي مضبوط حاليا. ابدأ الآن أو اضبط جدولك اليومي.",
    "home.configScheduled": "مجدول: {times}",
    "home.configRandom": "عشوائي: {count}/يوم · {start}–{end}",
    "home.scheduling": "جدولة التحديات",
    "home.scheduledRow": "تحدي مجدول",
    "home.randomRow": "تحدي التذكير العشوائي",
    "home.play": "العب",
    "home.history": "السجل",
    "home.settings": "الإعدادات",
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
    "challenge.retry": "إعادة المحاولة",
    "settings.title": "الإعدادات",
    "settings.subtitle": "خصوصيتك أولا",
    "settings.language": "اللغة",
    "settings.theme": "المظهر",
    "settings.themeDark": "داكن",
    "settings.themeLight": "فاتح",
    "settings.eyebrowPrivacy": "الخصوصية",
    "settings.eyebrowExperience": "التجربة",
    "settings.eyebrowActions": "إجراءات",
    "settings.dataPolicyHeading": "سياسة البيانات",
    "settings.dataPolicyBody": "لا حساب ولا بيانات شخصية؛ كل التقدم يبقى على هذا الجهاز.",
    "settings.reducedMotion": "تقليل الحركة",
    "settings.testNotif": "اختبار إذن الإشعارات",
    "settings.resetData": "مسح البيانات المحلية",
    "settings.notifDeniedTitle": "الإشعارات",
    "settings.notifDeniedBody": "لم يُمنَح الإذن. فعّل الإشعارات من إعدادات النظام لاستخدام التذكيرات.",
    "settings.notifTestOkTitle": "تم جدولة الاختبار",
    "settings.notifTestOkBody": "سيتم إرسال إشعار تجريبي خلال نحو 4 ثوانٍ. اضغط عليه لفتح تحدٍ.",
    "settings.resetPlaceholderTitle": "مسح البيانات",
    "settings.resetPlaceholderBody": "ستتوفر إمكانية المسح المحلي في تحديث قادم.",
    "history.title": "السجل والتقدم",
    "history.subtitle": "تتبع نموك يوميا",
    "history.eyebrow": "النشاط",
    "history.emptyTitle": "لا جلسات بعد",
    "history.emptyBody": "العب تحديا ليظهر كل جولة هنا. نحتفظ بآخر 100 جلسة على هذا الجهاز فقط.",
    "history.listEyebrow": "آخر الجلسات",
    "history.outcomeCorrect": "صحيح",
    "history.outcomeIncorrect": "خطأ",
    "history.outcomeTimeout": "انتهى الوقت",
    "history.modeInstant": "فوري",
    "history.modeScheduled": "مجدول",
    "history.modeRandom": "عشوائي",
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
    "random.windowStart": "بداية النافذة",
    "random.windowEnd": "نهاية النافذة",
    "random.countLabel": "تحديات يوميا",
    "random.save": "حفظ الإعداد العشوائي",
    "random.saveErrorTitle": "تعذر الحفظ",
    "random.saveOkTitle": "تم الحفظ",
    "random.saveOkBody": "تم جدولة التذكيرات العشوائية لليوم والغد.",
    "onboarding.eyebrow": "أبرز المزايا",
    "onboarding.chip": "بدون تسجيل",
    "onboarding.appName": "تحدي القرآن",
    "onboarding.heroBody": "درّب ذاكرتك بتحديات يومية على الآيات وتخمين السورة.",
    "onboarding.cardTitle": "حديث، مركّز، وتفاعلي",
    "onboarding.cardBody": "لعب فوري، تذكيرات مجدولة، وتحديات مفاجئة بتجربة سلسة.",
    "onboarding.cta": "ابدأ الرحلة",
  },
};

type AppPreferencesContextValue = {
  language: Language;
  isRtl: boolean;
  direction: "ltr" | "rtl";
  themeMode: ThemeMode;
  colors: AppColors;
  setLanguage: (language: Language) => void;
  setThemeMode: (mode: ThemeMode) => void;
  t: (key: TranslationKey) => string;
};

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);
const STORAGE_KEY = "qc:appPreferences:v1";

export function AppPreferencesProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState<Language>("en");
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    const hydrate = async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }
      try {
        const parsed = JSON.parse(raw) as { language?: Language; themeMode?: ThemeMode };
        if (parsed.language) {
          setLanguage(parsed.language);
        }
        if (parsed.themeMode) {
          setThemeMode(parsed.themeMode);
        }
      } catch {
        // Ignore malformed stored preferences.
      }
    };
    void hydrate();
  }, []);

  useEffect(() => {
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ language, themeMode }));
  }, [language, themeMode]);

  const isRtl = language === "ar";
  const direction = isRtl ? "rtl" : "ltr";

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      language,
      isRtl,
      direction,
      themeMode,
      colors: themeMode === "dark" ? darkColors : lightColors,
      setLanguage,
      setThemeMode,
      t: (key) => translations[language][key],
    }),
    [direction, isRtl, language, themeMode]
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
