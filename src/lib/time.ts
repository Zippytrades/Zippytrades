import { config } from "./config";

const tz = config.timezone;

/** Parts of "now" in local business time. */
export function brisbaneNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour") % 24 };
}

/** Today's date (business timezone) as YYYY-MM-DD. */
export function brisbaneToday(now = new Date()) {
  const { year, month, day } = brisbaneNow(now);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDays(isoDate: string, days: number) {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** True when a request made now, for today, is covered by the same-day guarantee. */
export function isBeforeSameDayCutoff(now = new Date()) {
  return brisbaneNow(now).hour < config.sameDayCutoffHour;
}

export function cutoffLabel() {
  const h = config.sameDayCutoffHour;
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${suffix}`;
}

/** Format a @db.Date value (stored as UTC midnight) for display. */
export function formatDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d + "T00:00:00Z") : d;
  return new Intl.DateTimeFormat("en-AU", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(date);
}

export function formatDateTime(d: Date) {
  return new Intl.DateTimeFormat("en-AU", { timeZone: tz, dateStyle: "medium", timeStyle: "short" }).format(d);
}

export function isToday(d: Date) {
  return d.toISOString().slice(0, 10) === brisbaneToday();
}

export const windowLabels: Record<string, string> = {
  ASAP: "As soon as possible",
  MORNING: "Morning (7am to 12pm)",
  AFTERNOON: "Afternoon (12pm to 5pm)",
  EVENING: "Evening (5pm to 8pm)",
};

/** "today", "tomorrow" or "Monday 30 November" for messages. */
export function friendlyDate(d: Date) {
  const iso = d.toISOString().slice(0, 10);
  const today = brisbaneToday();
  if (iso === today) return "today";
  if (iso === addDays(today, 1)) return "tomorrow";
  return formatDate(d);
}
