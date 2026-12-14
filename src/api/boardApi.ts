import { List } from "../state/AppStateContext";

export interface BoardSummary {
  id: string;
  name: string;
  updatedAt: string;
}

export interface BoardData extends BoardSummary {
  lists: List[];
}

const request = async (url: string, init?: RequestInit) => {
  const response = await fetch(url, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (!response.ok && response.status !== 404) {
    throw new Error(`${init?.method ?? "GET"} ${url} failed: ${response.status}`);
  }
  return response;
};

const boardUrl = (id: string) => `/api/boards/${encodeURIComponent(id)}`;

export const listBoards = async (): Promise<BoardSummary[]> =>
  (await request("/api/boards")).json();

export const createBoard = async (name: string): Promise<BoardData> =>
  (
    await request("/api/boards", {
      method: "POST",
      body: JSON.stringify({ name }),
    })
  ).json();

/** Returns the board, or null when it doesn't exist. */
export const loadBoard = async (id: string): Promise<BoardData | null> => {
  const response = await request(boardUrl(id));
  return response.status === 404 ? null : response.json();
};

/**
 * Saves a board's lists. Pass keepalive when the page is closing, so the
 * browser finishes the request after the tab is gone.
 */
export const saveBoard = async (
  id: string,
  lists: List[],
  { keepalive = false } = {}
): Promise<void> => {
  const response = await request(boardUrl(id), {
    method: "PUT",
    body: JSON.stringify({ lists }),
    keepalive,
  });
  if (response.status === 404) {
    throw new Error("This board no longer exists");
  }
};

export const renameBoard = async (id: string, name: string): Promise<void> => {
  await request(boardUrl(id), {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
};

export const deleteBoard = async (id: string): Promise<void> => {
  await request(boardUrl(id), { method: "DELETE" });
};
