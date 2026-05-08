import { ChallengeConfig } from "../types/challenge";

const TIME_RE = /^(\d{1,2}):(\d{2})$/;

export function parseTimeParts(time: string): { hour: number; minute: number } | null {
  const trimmed = time.trim();
  const m = TIME_RE.exec(trimmed);
  if (!m) {
    return null;
  }
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) {
    return null;
  }
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }
  return { hour, minute };
}

export function normalizeTimeToken(time: string): string | null {
  const p = parseTimeParts(time);
  if (!p) {
    return null;
  }
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

export function uniqueSortedTimes(times: string[]): string[] {
  const set = new Set<string>();
  for (const t of times) {
    const n = normalizeTimeToken(t);
    if (n) {
      set.add(n);
    }
  }
  return Array.from(set).sort();
}

export function parseCommaSeparatedTimes(input: string): string[] {
  const parts = input
    .split(/[,،]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return uniqueSortedTimes(parts);
}

export function windowLengthMinutes(windowStart: string, windowEnd: string): number | null {
  const start = parseTimeParts(windowStart);
  const end = parseTimeParts(windowEnd);
  if (!start || !end) {
    return null;
  }
  const a = start.hour * 60 + start.minute;
  const b = end.hour * 60 + end.minute;
  if (b <= a) {
    return null;
  }
  return b - a + 1;
}

export function generateRandomTimesInWindow(windowStart: string, windowEnd: string, count: number): string[] {
  const span = windowLengthMinutes(windowStart, windowEnd);
  if (span == null || span < 1) {
    return [];
  }
  const maxSlots = span;
  const target = Math.min(Math.max(1, count), maxSlots);
  const unique = new Set<number>();
  const start = parseTimeParts(windowStart);
  if (!start) {
    return [];
  }
  const startMinutes = start.hour * 60 + start.minute;
  const endMinutes = startMinutes + span - 1;

  while (unique.size < target) {
    const minute = Math.floor(Math.random() * (endMinutes - startMinutes + 1)) + startMinutes;
    unique.add(minute);
  }

  return Array.from(unique)
    .sort((a, b) => a - b)
    .map((m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
}

function combineLocalDateWithTime(baseDate: Date, hhmm: string): Date | null {
  const p = parseTimeParts(hhmm);
  if (!p) {
    return null;
  }
  const d = new Date(baseDate);
  d.setHours(p.hour, p.minute, 0, 0);
  return d;
}

/** Schedulable dates: future times today (15s buffer) plus random sets for upcoming days. */
export function buildDatesForRandomSchedule(
  now: Date,
  windowStart: string,
  windowEnd: string,
  count: number,
  daysAhead = 7
): Date[] {
  if (windowLengthMinutes(windowStart, windowEnd) == null) {
    return [];
  }
  const out: Date[] = [];
  const timesToday = generateRandomTimesInWindow(windowStart, windowEnd, count);
  const cutoff = now.getTime() + 15_000;
  const todayDates = timesToday
    .map((t) => combineLocalDateWithTime(now, t))
    .filter((d): d is Date => d != null && d.getTime() > cutoff);
  out.push(...todayDates);

  for (let offset = 1; offset <= daysAhead; offset += 1) {
    const base = new Date(now);
    base.setDate(base.getDate() + offset);
    const times = generateRandomTimesInWindow(windowStart, windowEnd, count);
    out.push(...times.map((t) => combineLocalDateWithTime(base, t)).filter((d): d is Date => d != null));
  }

  return out;
}

export function validateChallengeConfig(config: ChallengeConfig): string[] {
  const errors: string[] = [];
  if (config.scheduled.enabled) {
    if (config.scheduled.times.length === 0) {
      errors.push("Scheduled mode needs at least one time.");
    }
    for (const t of config.scheduled.times) {
      if (!parseTimeParts(t)) {
        errors.push(`Invalid scheduled time: ${t}`);
      }
    }
  }
  if (config.random.enabled) {
    if (config.random.triggersPerDay <= 0) {
      errors.push("Random mode triggers/day must be greater than zero.");
    }
    if (!parseTimeParts(config.random.windowStart) || !parseTimeParts(config.random.windowEnd)) {
      errors.push("Random window must use HH:mm for start and end.");
    } else if (windowLengthMinutes(config.random.windowStart, config.random.windowEnd) == null) {
      errors.push("Random window end must be after start (same day).");
    }
  }
  return errors;
}
