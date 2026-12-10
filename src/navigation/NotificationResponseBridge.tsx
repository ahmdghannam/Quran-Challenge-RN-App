import { CommonActions } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";
import { navigationRef } from "./navigationRef";

type NotifChallengeMode = "scheduled" | "random";

function readChallengeMode(data: Record<string, unknown> | undefined): NotifChallengeMode | null {
  const v = data?.challengeType;
  if (v === "scheduled" || v === "random") {
    return v;
  }
  return null;
}

function navigateToChallenge(mode: NotifChallengeMode): void {
  const run = () => {
    if (!navigationRef.isReady()) {
      return;
    }
    navigationRef.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: "MainTabs" }, { name: "Challenge", params: { mode } }],
      })
    );
  };

  if (navigationRef.isReady()) {
    run();
    return;
  }

  let attempts = 0;
  const id = setInterval(() => {
    attempts += 1;
    if (navigationRef.isReady()) {
      clearInterval(id);
      run();
    } else if (attempts > 100) {
      clearInterval(id);
    }
  }, 50);
}

export function NotificationResponseBridge() {
  const last = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!last || last.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }
    const mode = readChallengeMode(last.notification.request.content.data as Record<string, unknown> | undefined);
    if (mode) {
      navigateToChallenge(mode);
      void Notifications.clearLastNotificationResponseAsync();
    }
  }, [last]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
        return;
      }
      const mode = readChallengeMode(response.notification.request.content.data as Record<string, unknown> | undefined);
      if (mode) {
        navigateToChallenge(mode);
      }
    });
    return () => sub.remove();
  }, []);

  return null;
}
