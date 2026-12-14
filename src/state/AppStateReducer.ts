import { nanoid } from "nanoid";
import { AppState } from "./AppStateContext";
import { Action } from "./Actions";
import { findItemIndexById } from "../utils/arrayUtils";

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
      draft.lists.push({
        id: nanoid(),
        text: action.payload,
        tasks: [],
      });
      break;
    }
    case "ADD_TASK": {
      const { listId, text } = action.payload;
      const list = draft.lists.find((item) => item.id === listId);
      list?.tasks.push({ id: nanoid(), text });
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
