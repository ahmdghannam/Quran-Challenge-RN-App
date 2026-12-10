import type { LinkingOptions } from "@react-navigation/native";
import * as Linking from "expo-linking";
import { RootStackParamList } from "./types";

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["quranchallenge://"],
  /**
   * Expo Go opens with an `exp://` URL. Feeding that into the path parser can yield an empty path
   * and let linking pick a default route, skipping onboarding. Only honor our app scheme here.
   */
  async getInitialURL() {
    const url = await Linking.getInitialURL();
    if (url == null) {
      return null;
    }
    return url.startsWith("quranchallenge://") ? url : null;
  },
  config: {
    screens: {
      Onboarding: "onboarding",
      MainTabs: {
        screens: {
          Home: "home",
          GameModes: "modes",
          Scheduling: "scheduling",
          History: "history",
        },
      },
      ScheduledSetup: "scheduled",
      RandomSetup: "random",
      Challenge: "challenge/:mode",
      Settings: "settings",
      WordRecall: "word-recall",
      SessionSetup: "session-setup",
      CompetitionSetup: "competition",
    },
  },
};
