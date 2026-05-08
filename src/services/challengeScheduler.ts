import { ChallengeConfig } from "../types/challenge";

export function generateRandomTimesInWindow(
  windowStart: string,
  windowEnd: string,
  count: number
): string[] {
  const [startH, startM] = windowStart.split(":").map(Number);
  const [endH, endM] = windowEnd.split(":").map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  const unique = new Set<number>();

  while (unique.size < count && unique.size < Math.max(1, endMinutes - startMinutes)) {
    const minute = Math.floor(Math.random() * (endMinutes - startMinutes + 1)) + startMinutes;
    unique.add(minute);
  }

  return Array.from(unique)
    .sort((a, b) => a - b)
    .map((m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
}

export function validateChallengeConfig(config: ChallengeConfig): string[] {
  const errors: string[] = [];
  if (config.scheduled.enabled && config.scheduled.times.length === 0) {
    errors.push("Scheduled mode needs at least one time.");
  }
  if (config.random.enabled && config.random.triggersPerDay <= 0) {
    errors.push("Random mode triggers/day must be greater than zero.");
  }
  return errors;
}
