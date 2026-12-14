export const LABEL_COLORS = [
  "green",
  "yellow",
  "orange",
  "red",
  "purple",
  "blue",
] as const;

export type LabelColor = (typeof LABEL_COLORS)[number];

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  text: string;
  description?: string;
  dueDate?: string;
  labels?: LabelColor[];
  checklist?: ChecklistItem[];
}

export interface List {
  id: string;
  text: string;
  tasks: Task[];
}

export interface Board {
  lists: List[];
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isOptional = <T>(
  value: unknown,
  check: (value: unknown) => value is T
): value is T | undefined => value === undefined || check(value);

const isString = (value: unknown): value is string => typeof value === "string";

const isIsoDate = (value: unknown): value is string =>
  isString(value) &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value));

const isLabelColor = (value: unknown): value is LabelColor =>
  LABEL_COLORS.includes(value as LabelColor);

const isChecklistItem = (value: unknown): value is ChecklistItem =>
  isObject(value) &&
  isString(value.id) &&
  isString(value.text) &&
  typeof value.done === "boolean";

const isArrayOf =
  <T>(check: (value: unknown) => value is T) =>
  (value: unknown): value is T[] =>
    Array.isArray(value) && value.every(check);

const isTask = (value: unknown): value is Task =>
  isObject(value) &&
  isString(value.id) &&
  isString(value.text) &&
  isOptional(value.description, isString) &&
  isOptional(value.dueDate, isIsoDate) &&
  isOptional(value.labels, isArrayOf(isLabelColor)) &&
  isOptional(value.checklist, isArrayOf(isChecklistItem));

const isList = (value: unknown): value is List =>
  isObject(value) &&
  isString(value.id) &&
  isString(value.text) &&
  isArrayOf(isTask)(value.tasks);

export const isBoard = (value: unknown): value is Board =>
  isObject(value) && isArrayOf(isList)(value.lists);

const toTask = (task: Task): Task => ({
  id: task.id,
  text: task.text,
  ...(task.description ? { description: task.description } : {}),
  ...(task.dueDate ? { dueDate: task.dueDate } : {}),
  ...(task.labels?.length ? { labels: [...new Set(task.labels)] } : {}),
  ...(task.checklist?.length
    ? {
        checklist: task.checklist.map(({ id, text, done }) => ({
          id,
          text,
          done,
        })),
      }
    : {}),
});

/** Strips any extra fields so only the board shape is ever stored. */
export const toBoard = (board: Board): Board => ({
  lists: board.lists.map(({ id, text, tasks }) => ({
    id,
    text,
    tasks: tasks.map(toTask),
  })),
});
