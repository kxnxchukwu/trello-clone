import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router";
import { BoardPage } from "./BoardPage";
import { BoardsPage } from "./BoardsPage";
import { AppStateProvider } from "./state/AppStateContext";
import { BoardFiltersProvider } from "./utils/useBoardFilters";

const BoardRoute = () => {
  const { boardId = "" } = useParams();
  return (
    // The key resets all board state when moving to another board.
    <AppStateProvider key={boardId} boardId={boardId}>
      <BoardFiltersProvider>
        <BoardPage />
      </BoardFiltersProvider>
    </AppStateProvider>
  );
};

export const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<BoardsPage />} />
      <Route path="/boards/:boardId" element={<BoardRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);
