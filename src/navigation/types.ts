import type { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { MaterialTopTabScreenProps } from "@react-navigation/material-top-tabs";
import { ChallengeMode, SessionQuestionType } from "../types/challenge";
import type { CompetitionConfig } from "../types/competition";

export type HomeTabParamList = {
  Home: undefined;
  GameModes: undefined;
  Scheduling: undefined;
  History: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<HomeTabParamList> | undefined;
  ScheduledSetup: undefined;
  RandomSetup: undefined;
  Challenge: {
    mode: ChallengeMode;
    sessionTotal?: number;
    /** One or both types; if both, each round picks randomly. */
    sessionQuestionKinds?: SessionQuestionType[];
  };
  SessionSetup: undefined;
  Settings: undefined;
  WordRecall: undefined;
  CompetitionSetup: undefined;
  CompetitionPlay: { config: CompetitionConfig };
};

export type HomeTabScreenProps<RouteName extends keyof HomeTabParamList> =
  CompositeScreenProps<
    MaterialTopTabScreenProps<HomeTabParamList, RouteName>,
    NativeStackScreenProps<RootStackParamList, "MainTabs">
  >;
