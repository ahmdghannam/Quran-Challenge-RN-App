import { LinkingOptions } from "@react-navigation/native";
import { RootStackParamList } from "./types";

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["quranchallenge://"],
  config: {
    screens: {
      Onboarding: "onboarding",
      Home: "home",
      ScheduledSetup: "scheduled",
      RandomSetup: "random",
      Challenge: "challenge/:mode",
      History: "history",
      Settings: "settings",
    },
  },
};
