export type DueStatus = "overdue" | "due-soon" | "upcoming";

/** Today's date in the user's time zone, as YYYY-MM-DD. */
export const todayIso = (now = new Date()): string => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const DAY_MS = 24 * 60 * 60 * 1000;

const daysBetween = (fromIso: string, toIso: string) =>
  Math.round((Date.parse(toIso) - Date.parse(fromIso)) / DAY_MS);

/** Overdue before today, due soon today or tomorrow, otherwise upcoming. */
export const getDueStatus = (dueDate: string, now = new Date()): DueStatus => {
  const days = daysBetween(todayIso(now), dueDate);
  if (days < 0) {
    return "overdue";
  }
  return days <= 1 ? "due-soon" : "upcoming";
};

/** Formats YYYY-MM-DD as a short date, e.g. "14 Dec", adding the year when it isn't this year. */
export const formatDueDate = (dueDate: string, now = new Date()): string => {
  const date = new Date(`${dueDate}T00:00:00Z`);
  const sameYear = date.getUTCFullYear() === now.getFullYear();
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  });
};
