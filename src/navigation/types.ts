import { ChallengeMode, SessionQuestionType } from "../types/challenge";
import type { CompetitionConfig } from "../types/competition";

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Scheduling: undefined;
  ScheduledSetup: undefined;
  RandomSetup: undefined;
  Challenge: {
    mode: ChallengeMode;
    sessionTotal?: number;
    sessionQuestionType?: SessionQuestionType;
  };
  SessionSetup: undefined;
  History: undefined;
  Settings: undefined;
  WordRecall: undefined;
  CompetitionSetup: undefined;
  CompetitionPlay: { config: CompetitionConfig };
};
