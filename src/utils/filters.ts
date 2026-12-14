import { LABEL_COLORS, LabelColor, Task } from "../state/AppStateContext";
import { getDueStatus } from "./dates";

export const DUE_FILTERS = [
  "any",
  "overdue",
  "due-soon",
  "has-date",
  "no-date",
] as const;

export type DueFilter = (typeof DUE_FILTERS)[number];

export interface BoardFilters {
  query: string;
  labels: LabelColor[];
  due: DueFilter;
}

export const NO_FILTERS: BoardFilters = { query: "", labels: [], due: "any" };

export const isFiltering = (filters: BoardFilters) =>
  filters.query.trim() !== "" || filters.labels.length > 0 || filters.due !== "any";

const matchesQuery = (task: Task, query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  const haystack = [
    task.text,
    task.description ?? "",
    ...(task.checklist ?? []).map((item) => item.text),
  ];
  return haystack.some((text) => text.toLowerCase().includes(needle));
};

const matchesDue = (task: Task, due: DueFilter, now: Date) => {
  switch (due) {
    case "any":
      return true;
    case "has-date":
      return Boolean(task.dueDate);
    case "no-date":
      return !task.dueDate;
    default:
      return Boolean(task.dueDate) && getDueStatus(task.dueDate!, now) === due;
  }
};

/**
 * Whether a card passes every active filter. Labels match when the card has
 * any of the selected labels.
 */
export const matchesFilters = (
  task: Task,
  filters: BoardFilters,
  now = new Date()
) =>
  matchesQuery(task, filters.query) &&
  (filters.labels.length === 0 ||
    filters.labels.some((label) => task.labels?.includes(label))) &&
  matchesDue(task, filters.due, now);

/** Reads filters from URL search params, ignoring anything unrecognised. */
export const filtersFromParams = (params: URLSearchParams): BoardFilters => {
  const due = params.get("due") as DueFilter | null;
  return {
    query: params.get("q") ?? "",
    labels: (params.get("labels") ?? "")
      .split(",")
      .filter((label): label is LabelColor =>
        LABEL_COLORS.includes(label as LabelColor)
      ),
    due: due && DUE_FILTERS.includes(due) ? due : "any",
  };
};

/** Writes filters to URL search params, leaving out the defaults. */
export const filtersToParams = (filters: BoardFilters): URLSearchParams => {
  const params = new URLSearchParams();
  if (filters.query) {
    params.set("q", filters.query);
  }
  if (filters.labels.length) {
    params.set("labels", filters.labels.join(","));
  }
  if (filters.due !== "any") {
    params.set("due", filters.due);
  }
  return params;
};
