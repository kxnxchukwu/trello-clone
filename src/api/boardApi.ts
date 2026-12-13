import { List } from "../state/AppStateContext";

export interface SavedBoard {
  lists: List[];
}

const BOARD_URL = "/api/board";

/** Returns the saved board, or null when nothing has been saved yet. */
export const loadBoard = async (): Promise<SavedBoard | null> => {
  const response = await fetch(BOARD_URL);
  if (response.status === 204) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Loading the board failed: ${response.status}`);
  }
  return response.json();
};

/**
 * Saves the board. Pass keepalive when the page is closing, so the browser
 * finishes the request after the tab is gone.
 */
export const saveBoard = async (
  board: SavedBoard,
  { keepalive = false } = {}
): Promise<void> => {
  const response = await fetch(BOARD_URL, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(board),
    keepalive,
  });
  if (!response.ok) {
    throw new Error(`Saving the board failed: ${response.status}`);
  }
};
