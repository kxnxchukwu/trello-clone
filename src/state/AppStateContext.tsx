import {
  Dispatch,
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Action, loadLists } from "./Actions";
import { useImmerReducer } from "use-immer";
import { AppStateReducer } from "./AppStateReducer";
import { DragItem } from "../DragItem";
import {
  loadBoard,
  renameBoard as renameBoardRequest,
  saveBoard,
} from "../api/boardApi";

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
  /** The card's title. */
  text: string;
  description?: string;
  /** A calendar date, YYYY-MM-DD. */
  dueDate?: string;
  labels?: LabelColor[];
  checklist?: ChecklistItem[];
}

export interface List {
  id: string;
  text: string;
  tasks: Task[];
}

export interface AppState {
  lists: List[];
  draggedItem: DragItem | null;
}

const initialState: AppState = { draggedItem: null, lists: [] };

export type LoadStatus = "loading" | "ready" | "not-found" | "error";
export type SaveStatus = "idle" | "saving" | "saved" | "error";

/** How long to wait after the last change before saving. */
const SAVE_DELAY_MS = 600;

export interface AppStateContextProps {
  boardId: string;
  boardName: string;
  lists: List[];
  getTasksByListId(id: string): Task[];
  dispatch: Dispatch<Action>;
  draggedItem: DragItem | null;
  loadStatus: LoadStatus;
  saveStatus: SaveStatus;
  retryLoad(): void;
  renameBoard(name: string): void;
}

const AppStateContext = createContext<AppStateContextProps>(
  {} as AppStateContextProps
);

interface AppStateProviderProps {
  boardId: string;
  children: ReactNode;
}

/**
 * Holds one board's state, loading it from the server and saving changes.
 * Give it a key of the board id, so switching boards starts afresh.
 */
export const AppStateProvider = ({ boardId, children }: AppStateProviderProps) => {
  const [state, dispatch] = useImmerReducer(AppStateReducer, initialState);
  const { lists, draggedItem } = state;
  const [boardName, setBoardName] = useState("");
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  // The lists as last loaded or saved, so unchanged boards aren't re-saved.
  const savedListsRef = useRef<List[] | null>(null);
  // The lists waiting to be saved, so they can be flushed on the way out.
  const pendingListsRef = useRef<List[] | null>(null);

  const load = useCallback(async () => {
    setLoadStatus("loading");
    try {
      const board = await loadBoard(boardId);
      if (!board) {
        setLoadStatus("not-found");
        return;
      }
      dispatch(loadLists(board.lists));
      savedListsRef.current = board.lists;
      setBoardName(board.name);
      setLoadStatus("ready");
    } catch (error) {
      console.error(error);
      setLoadStatus("error");
    }
  }, [boardId, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  // Save shortly after the lists stop changing. Never save before the board
  // has loaded, or the empty initial state would overwrite it.
  useEffect(() => {
    if (loadStatus !== "ready" || lists === savedListsRef.current) {
      return;
    }
    pendingListsRef.current = lists;
    const timer = window.setTimeout(async () => {
      pendingListsRef.current = null;
      setSaveStatus("saving");
      try {
        await saveBoard(boardId, lists);
        savedListsRef.current = lists;
        setSaveStatus("saved");
      } catch (error) {
        console.error(error);
        setSaveStatus("error");
      }
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [boardId, lists, loadStatus]);

  // If the tab closes, or the user leaves this board, before a pending save
  // runs, send it right away.
  useEffect(() => {
    const flush = () => {
      if (pendingListsRef.current) {
        saveBoard(boardId, pendingListsRef.current, { keepalive: true }).catch(
          console.error
        );
        pendingListsRef.current = null;
      }
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [boardId]);

  const renameBoard = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed || trimmed === boardName) {
        return;
      }
      const previous = boardName;
      setBoardName(trimmed);
      setSaveStatus("saving");
      try {
        await renameBoardRequest(boardId, trimmed);
        setSaveStatus("saved");
      } catch (error) {
        console.error(error);
        setBoardName(previous);
        setSaveStatus("error");
      }
    },
    [boardId, boardName]
  );

  const getTasksByListId = (id: string) => {
    return lists.find((list) => list.id === id)?.tasks ?? [];
  };

  return (
    <AppStateContext.Provider
      value={{
        boardId,
        boardName,
        lists,
        getTasksByListId,
        dispatch,
        draggedItem,
        loadStatus,
        saveStatus,
        retryLoad: load,
        renameBoard,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  return useContext(AppStateContext);
};
