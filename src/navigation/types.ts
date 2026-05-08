import { ChallengeMode } from "../types/challenge";

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  ScheduledSetup: undefined;
  RandomSetup: undefined;
  Challenge: { mode: ChallengeMode };
  History: undefined;
  Settings: undefined;
};
