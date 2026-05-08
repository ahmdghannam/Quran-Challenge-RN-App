import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export async function registerForPushNotificationsAsync(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  let granted = settings.granted;

  if (!granted) {
    const request = await Notifications.requestPermissionsAsync();
    granted = request.granted;
  }

  if (granted && Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("challenge-reminders", {
      name: "Challenge Reminders",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  return granted;
}

export async function scheduleChallengeNotification(date: Date, challengeType: string): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Quran Challenge",
      body: "Your challenge is ready.",
      data: { challengeType },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: "challenge-reminders",
    },
  });
}

export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}
