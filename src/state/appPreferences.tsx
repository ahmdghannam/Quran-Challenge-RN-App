import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { AppColors, darkColors, lightColors } from "../theme/palettes";

type Language = "en" | "ar";
type ThemeMode = "dark" | "light";

type TranslationKey =
  | "home.title"
  | "home.subtitle"
  | "home.today"
  | "home.noChallenge"
  | "home.scheduling"
  | "home.play"
  | "home.history"
  | "home.settings"
  | "challenge.title"
  | "challenge.mode"
  | "challenge.roundTime"
  | "challenge.readAyah"
  | "challenge.inputLabel"
  | "challenge.inputPlaceholder"
  | "challenge.submit"
  | "challenge.next"
  | "challenge.hint"
  | "challenge.typeFirst"
  | "challenge.correct"
  | "challenge.incorrect"
  | "challenge.timeout"
  | "challenge.answerReveal"
  | "settings.title"
  | "settings.subtitle"
  | "settings.language"
  | "settings.theme"
  | "settings.themeDark"
  | "settings.themeLight";

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    "home.title": "Assalamu Alaikum",
    "home.subtitle": "Ready for your next challenge?",
    "home.today": "Today at a glance",
    "home.noChallenge": "No challenge configured yet. Start instantly or set your daily rhythm.",
    "home.scheduling": "Challenge Scheduling",
    "home.play": "Play",
    "home.history": "History",
    "home.settings": "Settings",
    "challenge.title": "Instant Challenge",
    "challenge.mode": "Mode",
    "challenge.roundTime": "Round time",
    "challenge.readAyah": "Read and identify the Surah",
    "challenge.inputLabel": "Type Surah name or number",
    "challenge.inputPlaceholder": "Example: Al-Baqarah or 2",
    "challenge.submit": "Submit Answer",
    "challenge.next": "Next Ayah",
    "challenge.hint": "Hint: You can answer in Arabic, English, or Surah number.",
    "challenge.typeFirst": "Type a Surah name first.",
    "challenge.correct": "Correct! This is Surah",
    "challenge.incorrect": "Not quite. Try again or reveal the answer.",
    "challenge.timeout": "Time up. Reveal the answer and try the next Ayah.",
    "challenge.answerReveal": "Answer:",
    "settings.title": "Settings",
    "settings.subtitle": "Private by default",
    "settings.language": "Language",
    "settings.theme": "Theme",
    "settings.themeDark": "Dark",
    "settings.themeLight": "Light",
  },
  ar: {
    "home.title": "السلام عليكم",
    "home.subtitle": "جاهز لتحديك التالي؟",
    "home.today": "ملخص اليوم",
    "home.noChallenge": "لا يوجد تحدي مضبوط حاليا. ابدأ الآن أو اضبط جدولك اليومي.",
    "home.scheduling": "جدولة التحديات",
    "home.play": "العب",
    "home.history": "السجل",
    "home.settings": "الإعدادات",
    "challenge.title": "التحدي الفوري",
    "challenge.mode": "النمط",
    "challenge.roundTime": "وقت الجولة",
    "challenge.readAyah": "اقرأ الآية وحدد السورة",
    "challenge.inputLabel": "اكتب اسم السورة أو رقمها",
    "challenge.inputPlaceholder": "مثال: البقرة أو 2",
    "challenge.submit": "تحقق من الإجابة",
    "challenge.next": "الآية التالية",
    "challenge.hint": "تلميح: يمكنك الإجابة بالعربية أو الإنجليزية أو رقم السورة.",
    "challenge.typeFirst": "اكتب اسم السورة أولا.",
    "challenge.correct": "إجابة صحيحة! هذه سورة",
    "challenge.incorrect": "ليست صحيحة بعد. حاول مرة أخرى أو انتقل لآية أخرى.",
    "challenge.timeout": "انتهى الوقت. جرّب آية جديدة.",
    "challenge.answerReveal": "الإجابة:",
    "settings.title": "الإعدادات",
    "settings.subtitle": "خصوصيتك أولا",
    "settings.language": "اللغة",
    "settings.theme": "المظهر",
    "settings.themeDark": "داكن",
    "settings.themeLight": "فاتح",
  },
};

type AppPreferencesContextValue = {
  language: Language;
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

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      language,
      themeMode,
      colors: themeMode === "dark" ? darkColors : lightColors,
      setLanguage,
      setThemeMode,
      t: (key) => translations[language][key],
    }),
    [language, themeMode]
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
