import { parseTimeParts } from "../services/challengeScheduler";

export function dateToHhmm(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Interprets HH:mm in local time on today's calendar date. */
export function hhmmToLocalDate(hhmm: string, fallbackHour = 8, fallbackMinute = 0): Date {
  const p = parseTimeParts(hhmm);
  const d = new Date();
  if (p) {
    d.setHours(p.hour, p.minute, 0, 0);
  } else {
    d.setHours(fallbackHour, fallbackMinute, 0, 0);
  }
  return d;
}
