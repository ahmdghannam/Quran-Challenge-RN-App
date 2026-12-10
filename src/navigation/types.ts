import { ChallengeMode, SessionQuestionType } from "../types/challenge";
import type { CompetitionConfig } from "../types/competition";

type TabRouteParams = {
  tabAnimation?: "slide_from_left" | "slide_from_right" | "none";
};

export type RootStackParamList = {
  Onboarding: undefined;
  Home: TabRouteParams | undefined;
  GameModes: TabRouteParams | undefined;
  Scheduling: TabRouteParams | undefined;
  ScheduledSetup: undefined;
  RandomSetup: undefined;
  Challenge: {
    mode: ChallengeMode;
    sessionTotal?: number;
    /** One or both types; if both, each round picks randomly. */
    sessionQuestionKinds?: SessionQuestionType[];
  };
  SessionSetup: undefined;
  History: TabRouteParams | undefined;
  Settings: undefined;
  WordRecall: undefined;
  CompetitionSetup: undefined;
  CompetitionPlay: { config: CompetitionConfig };
};
