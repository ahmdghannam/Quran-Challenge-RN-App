import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { ChallengeConfig } from "../types/challenge";
import {
  buildDatesForRandomSchedule,
  parseTimeParts,
  uniqueSortedTimes,
  validateChallengeConfig,
} from "./challengeScheduler";

export const CHALLENGE_NOTIFICATION_CHANNEL = "challenge-reminders";

export async function ensureNotificationChannel(): Promise<void> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHALLENGE_NOTIFICATION_CHANNEL, {
      name: "Challenge Reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export async function registerForPushNotificationsAsync(): Promise<boolean> {
  await ensureNotificationChannel();
  const settings = await Notifications.getPermissionsAsync();
  let granted = settings.granted;

  if (!granted) {
    const request = await Notifications.requestPermissionsAsync();
    granted = request.granted;
  }

  return granted;
}

export async function applyChallengeNotificationSchedule(config: ChallengeConfig): Promise<void> {
  try {
    await ensureNotificationChannel();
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
            title: "Quran Challenge",
            body: "Time for your scheduled challenge.",
            data: { challengeType: "scheduled" },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: parts.hour,
            minute: parts.minute,
            channelId: CHALLENGE_NOTIFICATION_CHANNEL,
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
            title: "Quran Challenge",
            body: "Surprise challenge — tap to play.",
            data: { challengeType: "random" },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date,
            channelId: CHALLENGE_NOTIFICATION_CHANNEL,
          },
        });
      }
    }
  } catch {
    // Scheduling can fail without notification permission or on unsupported hosts.
  }
}

/** Fire a notification shortly so the user can verify permission and tap-through routing. */
export async function scheduleTestChallengeNotification(delayMs = 4000): Promise<void> {
  try {
    await ensureNotificationChannel();
    const date = new Date(Date.now() + delayMs);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Quran Challenge",
        body: "Test reminder — tap to open a challenge.",
        data: { challengeType: "scheduled" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId: CHALLENGE_NOTIFICATION_CHANNEL,
      },
    });
  } catch {
    // Ignore if scheduling is unavailable.
  }
}

export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}

export async function cancelAllChallengeNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
