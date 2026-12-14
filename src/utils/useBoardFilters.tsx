import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "react-router";
import { Task } from "../state/AppStateContext";
import {
  BoardFilters,
  NO_FILTERS,
  filtersFromParams,
  filtersToParams,
  isFiltering,
  matchesFilters,
} from "./filters";

interface BoardFiltersContextProps {
  filters: BoardFilters;
  setFilters(changes: Partial<BoardFilters>): void;
  clearFilters(): void;
  isActive: boolean;
  isVisible(task: Task): boolean;
}

const BoardFiltersContext = createContext<BoardFiltersContextProps | null>(null);

/**
 * Holds the board's card filters. They live in React state, so every change
 * applies immediately, and are copied to the URL so they survive a reload.
 * (Reading them straight from the URL would lag behind fast typing, because
 * the router applies URL changes in a transition.)
 */
export const BoardFiltersProvider = ({ children }: { children: ReactNode }) => {
  const [params, setParams] = useSearchParams();
  const [filters, setFiltersState] = useState(() => filtersFromParams(params));

  useEffect(() => {
    // Replace rather than push, so typing doesn't fill the back button.
    setParams(filtersToParams(filters), { replace: true });
  }, [filters, setParams]);

  const setFilters = useCallback(
    (changes: Partial<BoardFilters>) =>
      setFiltersState((current) => ({ ...current, ...changes })),
    []
  );

  const value = useMemo(
    () => ({
      filters,
      setFilters,
      clearFilters: () => setFiltersState(NO_FILTERS),
      isActive: isFiltering(filters),
      isVisible: (task: Task) => matchesFilters(task, filters),
    }),
    [filters, setFilters]
  );

  return (
    <BoardFiltersContext.Provider value={value}>
      {children}
    </BoardFiltersContext.Provider>
  );
};

export const useBoardFilters = () => {
  const context = useContext(BoardFiltersContext);
  if (!context) {
    throw new Error("useBoardFilters must be used inside BoardFiltersProvider");
  }
  return context;
};
