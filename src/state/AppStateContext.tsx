import {
  Dispatch,
  ReactElement,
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
import { loadBoard, saveBoard } from "../api/boardApi";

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

const appData: AppState = {
  draggedItem: null,
  lists: [
    {
      id: "0",
      text: "To Do",
      tasks: [{ id: "c0", text: "Generate app scaffold" }],
    },
    {
      id: "1",
      text: "In Progress",
      tasks: [{ id: "c2", text: "Learn Typescript" }],
    },
    {
      id: "2",
      text: "Done",
      tasks: [{ id: "c3", text: "Begin to use static typing" }],
    },
  ],
};

export type LoadStatus = "loading" | "ready" | "error";
export type SaveStatus = "idle" | "saving" | "saved" | "error";

/** How long to wait after the last change before saving. */
const SAVE_DELAY_MS = 600;

export interface AppStateContextProps {
  lists: List[];
  getTasksByListId(id: string): Task[];
  dispatch: Dispatch<Action>;
  draggedItem: DragItem | null;
  loadStatus: LoadStatus;
  saveStatus: SaveStatus;
  retryLoad(): void;
}

const AppStateContext = createContext<AppStateContextProps>(
  {} as AppStateContextProps
);

export const AppStateProvider = ({ children }: { children: ReactElement }) => {
  const [state, dispatch] = useImmerReducer(AppStateReducer, appData);
  const { lists, draggedItem } = state;
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  // The lists as last loaded or saved, so unchanged boards aren't re-saved.
  const savedListsRef = useRef<List[] | null>(null);
  // The lists waiting to be saved, so they can be flushed when the tab closes.
  const pendingListsRef = useRef<List[] | null>(null);

  const load = useCallback(async () => {
    setLoadStatus("loading");
    try {
      const board = await loadBoard();
      if (board) {
        dispatch(loadLists(board.lists));
        savedListsRef.current = board.lists;
      } else {
        // Nothing saved yet: start from the sample board and save it.
        savedListsRef.current = null;
      }
      setLoadStatus("ready");
    } catch (error) {
      console.error(error);
      setLoadStatus("error");
    }
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  // Save shortly after the lists stop changing. Never save before the board
  // has loaded, or the sample data would overwrite the saved board.
  useEffect(() => {
    if (loadStatus !== "ready" || lists === savedListsRef.current) {
      return;
    }
    pendingListsRef.current = lists;
    const timer = window.setTimeout(async () => {
      pendingListsRef.current = null;
      setSaveStatus("saving");
      try {
        await saveBoard({ lists });
        savedListsRef.current = lists;
        setSaveStatus("saved");
      } catch (error) {
        console.error(error);
        setSaveStatus("error");
      }
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [lists, loadStatus]);

  // If the tab closes before a pending save runs, send it right away.
  useEffect(() => {
    const flush = () => {
      if (pendingListsRef.current) {
        saveBoard({ lists: pendingListsRef.current }, { keepalive: true });
        pendingListsRef.current = null;
      }
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, []);

  const getTasksByListId = (id: string) => {
    return lists.find((list) => list.id === id)?.tasks ?? [];
  };

  return (
    <AppStateContext.Provider
      value={{
        lists,
        getTasksByListId,
        dispatch,
        draggedItem,
        loadStatus,
        saveStatus,
        retryLoad: load,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  return useContext(AppStateContext);
};
