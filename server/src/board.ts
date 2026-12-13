export interface Task {
  id: string;
  text: string;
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

const isTask = (value: unknown): value is Task =>
  isObject(value) &&
  typeof value.id === "string" &&
  typeof value.text === "string";

const isList = (value: unknown): value is List =>
  isObject(value) &&
  typeof value.id === "string" &&
  typeof value.text === "string" &&
  Array.isArray(value.tasks) &&
  value.tasks.every(isTask);

export const isBoard = (value: unknown): value is Board =>
  isObject(value) && Array.isArray(value.lists) && value.lists.every(isList);

/** Strips any extra fields so only the board shape is ever stored. */
export const toBoard = (board: Board): Board => ({
  lists: board.lists.map(({ id, text, tasks }) => ({
    id,
    text,
    tasks: tasks.map((task) => ({ id: task.id, text: task.text })),
  })),
});
