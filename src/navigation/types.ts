import { ChallengeMode } from "../types/challenge";

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Scheduling: undefined;
  ScheduledSetup: undefined;
  RandomSetup: undefined;
  Challenge: { mode: ChallengeMode; sessionTotal?: 5 | 10 };
  History: undefined;
  Settings: undefined;
  WordRecall: undefined;
};
