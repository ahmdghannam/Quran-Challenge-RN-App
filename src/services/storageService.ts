import AsyncStorage from "@react-native-async-storage/async-storage";
import { ChallengeConfig, UserProgress } from "../types/challenge";

const STORAGE_VERSION = 1;
const KEYS = {
  challengeConfig: "qc:challengeConfig:v1",
  userProgress: "qc:userProgress:v1",
  appMeta: "qc:appMeta:v1",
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

export async function loadChallengeConfig(): Promise<ChallengeConfig> {
  const raw = await AsyncStorage.getItem(KEYS.challengeConfig);
  return raw ? (JSON.parse(raw) as ChallengeConfig) : defaultChallengeConfig;
}

export async function saveChallengeConfig(config: ChallengeConfig): Promise<void> {
  await AsyncStorage.setItem(KEYS.challengeConfig, JSON.stringify(config));
}
