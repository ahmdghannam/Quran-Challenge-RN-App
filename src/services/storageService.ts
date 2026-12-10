import AsyncStorage from "@react-native-async-storage/async-storage";
import { uniqueSortedTimes } from "./challengeScheduler";
import {
  ChallengeConfig,
  ChallengeMode,
  ChallengeOutcome,
  ChallengeSessionRecord,
  PracticeMode,
  UserProgress,
} from "../types/challenge";

const STORAGE_VERSION = 1;
const MAX_SESSION_HISTORY = 100;

const KEYS = {
  challengeConfig: "qc:challengeConfig:v1",
  userProgress: "qc:userProgress:v1",
  pinnedPracticeMode: "qc:pinnedPracticeMode:v1",
  appMeta: "qc:appMeta:v1",
  onboardingComplete: "qc:onboardingComplete:v1",
} as const;

export const defaultChallengeConfig: ChallengeConfig = {
  scheduled: { enabled: false, times: ["08:00"] },
  random: {
    enabled: false,
    windowStart: "08:00",
    windowEnd: "22:00",
    triggersPerDay: 2,
  },
};

export const defaultUserProgress: UserProgress = {
  completedCount: 0,
  streakDays: 0,
  history: [],
};

function localDateKey(iso: string): string | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return null;
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDaysKey(dateKey: string, deltaDays: number): string | null {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) {
    return null;
  }
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + deltaDays);
  return localDateKey(d.toISOString());
}

function computeStreakDays(history: ChallengeSessionRecord[]): number {
  const correctDays = new Set(
    history
      .filter((entry) => entry.outcome === "correct")
      .map((entry) => localDateKey(entry.endedAt))
      .filter((key): key is string => key != null)
  );
  let cursor = localDateKey(new Date().toISOString());
  if (cursor && !correctDays.has(cursor)) {
    cursor = addDaysKey(cursor, -1);
  }
  let streak = 0;
  while (cursor && correctDays.has(cursor)) {
    streak += 1;
    cursor = addDaysKey(cursor, -1);
  }
  return streak;
}

function isChallengeMode(v: string): v is ChallengeMode {
  return v === "instant" || v === "scheduled" || v === "random" || v === "wordRecall";
}

function isChallengeOutcome(v: string): v is ChallengeOutcome {
  return v === "correct" || v === "incorrect" || v === "timeout";
}

function normalizeHistory(raw: unknown): ChallengeSessionRecord[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const out: ChallengeSessionRecord[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") {
      continue;
    }
    const o = item as Record<string, unknown>;
    if (
      typeof o.id === "string" &&
      typeof o.endedAt === "string" &&
      typeof o.mode === "string" &&
      isChallengeMode(o.mode) &&
      typeof o.outcome === "string" &&
      isChallengeOutcome(o.outcome) &&
      typeof o.surahNumber === "number" &&
      typeof o.surahNameEnglish === "string" &&
      typeof o.surahNameArabic === "string" &&
      typeof o.ayahNumber === "number" &&
      typeof o.secondsRemaining === "number"
    ) {
      out.push(o as ChallengeSessionRecord);
      continue;
    }
    if (typeof o.dateIso === "string" && typeof o.mode === "string" && isChallengeMode(o.mode)) {
      out.push({
        id: `mig-${o.dateIso}-${o.mode}`,
        endedAt: o.dateIso,
        mode: o.mode,
        outcome: "correct",
        surahNumber: 0,
        surahNameEnglish: "—",
        surahNameArabic: "",
        ayahNumber: 0,
        secondsRemaining: 0,
      });
    }
  }
  return out.slice(0, MAX_SESSION_HISTORY);
}

export async function hydrateStorage(): Promise<void> {
  const meta = await AsyncStorage.getItem(KEYS.appMeta);
  if (!meta) {
    await AsyncStorage.multiSet([
      [KEYS.challengeConfig, JSON.stringify(defaultChallengeConfig)],
      [KEYS.userProgress, JSON.stringify(defaultUserProgress)],
      [KEYS.appMeta, JSON.stringify({ version: STORAGE_VERSION })],
    ]);
  }
}

export async function loadUserProgress(): Promise<UserProgress> {
  const raw = await AsyncStorage.getItem(KEYS.userProgress);
  if (!raw) {
    return defaultUserProgress;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedCount: typeof parsed.completedCount === "number" ? parsed.completedCount : 0,
      streakDays: computeStreakDays(normalizeHistory(parsed.history)),
      history: normalizeHistory(parsed.history),
    };
  } catch {
    return defaultUserProgress;
  }
}

export async function saveUserProgress(progress: UserProgress): Promise<void> {
  const history = progress.history.slice(0, MAX_SESSION_HISTORY);
  await AsyncStorage.setItem(KEYS.userProgress, JSON.stringify({ ...progress, history }));
}

export async function loadPinnedPracticeMode(): Promise<PracticeMode | null> {
  const raw = await AsyncStorage.getItem(KEYS.pinnedPracticeMode);
  if (raw === "guessSurah" || raw === "missingWord" || raw === "session" || raw === "competition") {
    return raw;
  }
  return null;
}

export async function savePinnedPracticeMode(mode: PracticeMode | null): Promise<void> {
  if (mode === null) {
    await AsyncStorage.removeItem(KEYS.pinnedPracticeMode);
    return;
  }
  await AsyncStorage.setItem(KEYS.pinnedPracticeMode, mode);
}

function newSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function appendChallengeSession(
  entry: Omit<ChallengeSessionRecord, "id">
): Promise<void> {
  const progress = await loadUserProgress();
  const record: ChallengeSessionRecord = { ...entry, id: newSessionId() };
  const history = [record, ...progress.history].slice(0, MAX_SESSION_HISTORY);
  const completedCount =
    entry.outcome === "correct" ? progress.completedCount + 1 : progress.completedCount;
  await saveUserProgress({ ...progress, history, completedCount, streakDays: computeStreakDays(history) });
}

export async function resetLocalData(options: { resetOnboarding?: boolean } = {}): Promise<void> {
  const pairs: [string, string][] = [
    [KEYS.challengeConfig, JSON.stringify(defaultChallengeConfig)],
    [KEYS.userProgress, JSON.stringify(defaultUserProgress)],
    [KEYS.appMeta, JSON.stringify({ version: STORAGE_VERSION })],
  ];
  if (options.resetOnboarding) {
    pairs.push([KEYS.onboardingComplete, "0"]);
  }
  await Promise.all([AsyncStorage.multiSet(pairs), AsyncStorage.removeItem(KEYS.pinnedPracticeMode)]);
}

export async function loadChallengeConfig(): Promise<ChallengeConfig> {
  const raw = await AsyncStorage.getItem(KEYS.challengeConfig);
  if (!raw) {
    return defaultChallengeConfig;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ChallengeConfig>;
    const scheduled = parsed.scheduled ?? defaultChallengeConfig.scheduled;
    const random = parsed.random ?? defaultChallengeConfig.random;
    return {
      scheduled: {
        enabled: Boolean(scheduled.enabled),
        times: uniqueSortedTimes(Array.isArray(scheduled.times) ? scheduled.times : defaultChallengeConfig.scheduled.times),
      },
      random: {
        enabled: Boolean(random.enabled),
        windowStart: typeof random.windowStart === "string" ? random.windowStart : defaultChallengeConfig.random.windowStart,
        windowEnd: typeof random.windowEnd === "string" ? random.windowEnd : defaultChallengeConfig.random.windowEnd,
        triggersPerDay:
          typeof random.triggersPerDay === "number" ? random.triggersPerDay : defaultChallengeConfig.random.triggersPerDay,
      },
    };
  } catch {
    return defaultChallengeConfig;
  }
}

export async function saveChallengeConfig(config: ChallengeConfig): Promise<void> {
  await AsyncStorage.setItem(KEYS.challengeConfig, JSON.stringify(config));
}

export async function loadOnboardingComplete(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(KEYS.onboardingComplete);
  return raw === "1";
}

export async function setOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(KEYS.onboardingComplete, "1");
}
