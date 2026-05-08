export type ChallengeMode = "instant" | "scheduled" | "random";

export type AyahPayload = {
  ayahNumber: number;
  ayahTextArabic: string;
  surahNumber: number;
  surahNameArabic: string;
  surahNameEnglish: string;
};

export type ScheduledConfig = {
  enabled: boolean;
  times: string[];
};

export type RandomConfig = {
  enabled: boolean;
  windowStart: string;
  windowEnd: string;
  triggersPerDay: number;
};

export type ChallengeConfig = {
  scheduled: ScheduledConfig;
  random: RandomConfig;
};

export type UserProgress = {
  completedCount: number;
  streakDays: number;
  history: Array<{ dateIso: string; mode: ChallengeMode }>;
};
