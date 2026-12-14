import { Dispatch, KeyboardEvent } from "react";
import { Action, moveList, moveTask } from "../state/Actions";
import { List, Task } from "../state/AppStateContext";

/** Puts focus back on an element after React re-renders it elsewhere. */
export const refocus = (selector: string) =>
  requestAnimationFrame(() =>
    document.querySelector<HTMLElement>(selector)?.focus()
  );

interface CardMoveOptions {
  taskId: string;
  listId: string;
  lists: List[];
  isVisible(task: Task): boolean;
  dispatch: Dispatch<Action>;
  announce(message: string): void;
}

/**
 * Moves a card with Alt + arrow keys: up and down within its list, left and
 * right to the top of the neighbouring list. Returns whether it handled the
 * key. Hidden (filtered-out) cards are skipped over.
 */
export const handleCardMoveKey = (
  event: KeyboardEvent,
  { taskId, listId, lists, isVisible, dispatch, announce }: CardMoveOptions
): boolean => {
  if (!event.altKey || !event.key.startsWith("Arrow")) {
    return false;
  }
  // Alt + left is "back" in some browsers.
  event.preventDefault();

  const listIndex = lists.findIndex((list) => list.id === listId);
  const list = lists[listIndex];
  const visible = list?.tasks.filter(isVisible) ?? [];
  const position = visible.findIndex((task) => task.id === taskId);
  if (position === -1) {
    return true;
  }
  const title = visible[position].text;

  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    const neighbour = visible[position + (event.key === "ArrowUp" ? -1 : 1)];
    if (!neighbour) {
      announce(`"${title}" is already at the ${event.key === "ArrowUp" ? "top" : "bottom"} of ${list.text}`);
      return true;
    }
    dispatch(moveTask(taskId, neighbour.id, listId, listId));
    const newPosition = position + (event.key === "ArrowUp" ? 0 : 2);
    announce(`Moved "${title}" to position ${newPosition} of ${visible.length} in ${list.text}`);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const target = lists[listIndex + (event.key === "ArrowLeft" ? -1 : 1)];
    if (!target) {
      announce(`"${title}" is already in the ${event.key === "ArrowLeft" ? "first" : "last"} list`);
      return true;
    }
    dispatch(moveTask(taskId, null, listId, target.id));
    announce(`Moved "${title}" to the top of ${target.text}`);
  } else {
    return false;
  }
  refocus(`[data-card-id="${CSS.escape(taskId)}"]`);
  return true;
};

interface ListMoveOptions {
  listId: string;
  lists: List[];
  dispatch: Dispatch<Action>;
  announce(message: string): void;
}

/** Moves a list left or right with Alt + arrow keys. */
export const handleListMoveKey = (
  event: KeyboardEvent,
  { listId, lists, dispatch, announce }: ListMoveOptions
): boolean => {
  if (!event.altKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) {
    return false;
  }
  event.preventDefault();
  const index = lists.findIndex((list) => list.id === listId);
  const neighbour = lists[index + (event.key === "ArrowLeft" ? -1 : 1)];
  if (index === -1 || !neighbour) {
    announce(`"${lists[index]?.text}" is already the ${event.key === "ArrowLeft" ? "first" : "last"} list`);
    return true;
  }
  dispatch(moveList(listId, neighbour.id));
  announce(
    `Moved list "${lists[index].text}" to position ${index + (event.key === "ArrowLeft" ? 0 : 2)} of ${lists.length}`
  );
  refocus(`[data-list-id="${CSS.escape(listId)}"]`);
  return true;
};
