import * as Notifications from "expo-notifications";
import { getStoredLanguagePreference, getTranslation } from "../state/appPreferences";
import { ChallengeConfig } from "../types/challenge";
import {
  buildDatesForRandomSchedule,
  parseTimeParts,
  uniqueSortedTimes,
  validateChallengeConfig,
} from "./challengeScheduler";

export async function registerForPushNotificationsAsync(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  let granted = settings.granted;

  if (!granted) {
    const request = await Notifications.requestPermissionsAsync();
    granted = request.granted;
  }

  return granted;
}

export async function applyChallengeNotificationSchedule(config: ChallengeConfig): Promise<void> {
  const language = await getStoredLanguagePreference();
  const title = getTranslation(language, "notifications.title");
  const errors = validateChallengeConfig(config);
  if (errors.length > 0) {
    return;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();

  if (config.scheduled.enabled) {
    const times = uniqueSortedTimes(config.scheduled.times);
    for (const token of times) {
      const parts = parseTimeParts(token);
      if (!parts) {
        continue;
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body: getTranslation(language, "notifications.scheduledBody"),
          data: { challengeType: "scheduled" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: parts.hour,
          minute: parts.minute,
        },
      });
    }
  }

  if (config.random.enabled) {
    const dates = buildDatesForRandomSchedule(
      new Date(),
      config.random.windowStart,
      config.random.windowEnd,
      config.random.triggersPerDay
    );
    for (const date of dates) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body: getTranslation(language, "notifications.randomBody"),
          data: { challengeType: "random" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date,
        },
      });
    }
  }
}

/** Fire a notification shortly so the user can verify permission and tap-through routing. */
export async function scheduleTestChallengeNotification(delayMs = 4000): Promise<void> {
  const language = await getStoredLanguagePreference();
  const date = new Date(Date.now() + delayMs);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: getTranslation(language, "notifications.title"),
      body: getTranslation(language, "notifications.testBody"),
      data: { challengeType: "scheduled" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
    },
  });
}

export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}

export async function cancelAllChallengeNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
