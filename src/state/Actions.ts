import { DragItem } from "../DragItem";
import { List, Task } from "./AppStateContext";

/** The editable fields of a task. */
export type TaskChanges = Partial<Omit<Task, "id">>;

export type Action =
  | { type: "LOAD_LISTS"; payload: List[] }
  | { type: "ADD_LIST"; payload: string }
  | { type: "ADD_TASK"; payload: { text: string; listId: string } }
  | { type: "RENAME_LIST"; payload: { listId: string; text: string } }
  | { type: "DELETE_LIST"; payload: { listId: string } }
  | { type: "UPDATE_TASK"; payload: { taskId: string; changes: TaskChanges } }
  | { type: "DELETE_TASK"; payload: { taskId: string } }
  | {
      type: "MOVE_LIST";
      payload: { draggedId: string; hoverId: string };
    }
  | {
      type: "MOVE_TASK";
      payload: {
        draggedItemId: string;
        hoveredItemId: string | null;
        sourceColumnId: string;
        targetColumnId: string;
      };
    }
  | {
      type: "SET_DRAGGED_ITEM";
      payload: DragItem | null;
    };

export const addTask = (text: string, listId: string): Action => ({
  type: "ADD_TASK",
  payload: {
    text,
    listId,
  },
});

export const addList = (text: string): Action => ({
  type: "ADD_LIST",
  payload: text,
});

export const moveList = (draggedId: string, hoverId: string): Action => ({
  type: "MOVE_LIST",
  payload: {
    draggedId,
    hoverId,
  },
});

export const setDraggedItem = (draggedItem: DragItem | null): Action => ({
  type: "SET_DRAGGED_ITEM",
  payload: draggedItem,
});

export const moveTask = (
  draggedItemId: string,
  hoveredItemId: string | null,
  sourceColumnId: string,
  targetColumnId: string
): Action => ({
  type: "MOVE_TASK",
  payload: {
    draggedItemId,
    hoveredItemId,
    sourceColumnId,
    targetColumnId,
  },
});

export const loadLists = (lists: List[]): Action => ({
  type: "LOAD_LISTS",
  payload: lists,
});

export const renameList = (listId: string, text: string): Action => ({
  type: "RENAME_LIST",
  payload: { listId, text },
});

export const deleteList = (listId: string): Action => ({
  type: "DELETE_LIST",
  payload: { listId },
});

export const updateTask = (taskId: string, changes: TaskChanges): Action => ({
  type: "UPDATE_TASK",
  payload: { taskId, changes },
});

export const deleteTask = (taskId: string): Action => ({
  type: "DELETE_TASK",
  payload: { taskId },
});
