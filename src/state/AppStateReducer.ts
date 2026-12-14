import { nanoid } from "nanoid";
import { AppState, List, Task } from "./AppStateContext";
import { Action } from "./Actions";
import { findItemIndexById } from "../utils/arrayUtils";

/** Finds a task and the list holding it, wherever it is on the board. */
const findTask = (
  lists: List[],
  taskId: string
): { list: List; index: number; task: Task } | null => {
  for (const list of lists) {
    const index = findItemIndexById(list.tasks, taskId);
    if (index !== -1) {
      return { list, index, task: list.tasks[index] };
    }
  }
  return null;
};

/**
 * Applies an action to an Immer draft of the state. Actions that refer to a
 * list or task that no longer exists are ignored rather than corrupting the
 * board, which can happen when a throttled drag event arrives late.
 */
export const AppStateReducer = (draft: AppState, action: Action): void => {
  switch (action.type) {
    case "LOAD_LISTS": {
      draft.lists = action.payload;
      break;
    }
    case "ADD_LIST": {
      const text = action.payload.trim();
      if (text) {
        draft.lists.push({ id: nanoid(), text, tasks: [] });
      }
      break;
    }
    case "ADD_TASK": {
      const text = action.payload.text.trim();
      const list = draft.lists.find((item) => item.id === action.payload.listId);
      if (list && text) {
        list.tasks.push({ id: nanoid(), text });
      }
      break;
    }
    case "RENAME_LIST": {
      const text = action.payload.text.trim();
      const list = draft.lists.find((item) => item.id === action.payload.listId);
      if (list && text) {
        list.text = text;
      }
      break;
    }
    case "DELETE_LIST": {
      draft.lists = draft.lists.filter(
        (list) => list.id !== action.payload.listId
      );
      break;
    }
    case "UPDATE_TASK": {
      const found = findTask(draft.lists, action.payload.taskId);
      if (!found) {
        break;
      }
      const { text, ...otherChanges } = action.payload.changes;
      Object.assign(found.task, otherChanges);
      // A card always keeps a title: blank text leaves the old one.
      if (text !== undefined && text.trim()) {
        found.task.text = text.trim();
      }
      break;
    }
    case "DELETE_TASK": {
      const found = findTask(draft.lists, action.payload.taskId);
      found?.list.tasks.splice(found.index, 1);
      break;
    }
    case "MOVE_LIST": {
      const { draggedId, hoverId } = action.payload;
      const dragIndex = findItemIndexById(draft.lists, draggedId);
      const hoverIndex = findItemIndexById(draft.lists, hoverId);
      if (dragIndex === -1 || hoverIndex === -1) {
        break;
      }
      const [list] = draft.lists.splice(dragIndex, 1);
      draft.lists.splice(hoverIndex, 0, list);
      break;
    }
    case "MOVE_TASK": {
      const { draggedItemId, hoveredItemId, sourceColumnId, targetColumnId } =
        action.payload;
      const sourceList = draft.lists.find((list) => list.id === sourceColumnId);
      const targetList = draft.lists.find((list) => list.id === targetColumnId);
      if (!sourceList || !targetList) {
        break;
      }
      const dragIndex = findItemIndexById(sourceList.tasks, draggedItemId);
      if (dragIndex === -1) {
        break;
      }
      // The dragged task takes the hovered task's place; over an empty
      // list it goes to the top.
      const hoverIndex = hoveredItemId
        ? findItemIndexById(targetList.tasks, hoveredItemId)
        : 0;
      if (hoverIndex === -1) {
        break;
      }
      const [task] = sourceList.tasks.splice(dragIndex, 1);
      targetList.tasks.splice(hoverIndex, 0, task);
      break;
    }
    case "SET_DRAGGED_ITEM": {
      draft.draggedItem = action.payload;
      break;
    }
    default: {
      // Unknown actions leave the state unchanged.
      break;
    }
  }
};
