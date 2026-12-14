import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  BoardSummary,
  createBoard,
  deleteBoard,
  listBoards,
} from "./api/boardApi";
import {
  BoardMessage,
  BoardTile,
  BoardTileDelete,
  BoardTiles,
  BoardsPageContainer,
  NewBoardForm,
  NewItemButton,
  RetryButton,
  TextInput,
} from "./styles";

type Status = "loading" | "ready" | "error";

export const BoardsPage = () => {
  const navigate = useNavigate();
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [newName, setNewName] = useState("");
  const [actionError, setActionError] = useState("");

  const load = async () => {
    setStatus("loading");
    try {
      setBoards(await listBoards());
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };

  useEffect(() => {
    document.title = "Boards · Trello Clone";
    load();
  }, []);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    const name = newName.trim();
    if (!name) {
      return;
    }
    try {
      const board = await createBoard(name);
      navigate(`/boards/${board.id}`);
    } catch (error) {
      console.error(error);
      setActionError("Couldn't create the board. Try again.");
    }
  };

  const handleDelete = async (board: BoardSummary) => {
    if (!window.confirm(`Delete the board "${board.name}" and everything on it?`)) {
      return;
    }
    try {
      await deleteBoard(board.id);
      setBoards((current) => current.filter((item) => item.id !== board.id));
    } catch (error) {
      console.error(error);
      setActionError("Couldn't delete the board. Try again.");
    }
  };

  return (
    <BoardsPageContainer>
      <h1>Your boards</h1>
      {status === "loading" && <BoardMessage>Loading boards…</BoardMessage>}
      {status === "error" && (
        <BoardMessage role="alert">
          Couldn't load your boards.
          <RetryButton onClick={load}>Try again</RetryButton>
        </BoardMessage>
      )}
      {status === "ready" && (
        <BoardTiles>
          {boards.map((board) => (
            <li key={board.id}>
              <BoardTile as={Link} to={`/boards/${board.id}`}>
                {board.name}
              </BoardTile>
              <BoardTileDelete
                aria-label={`Delete board ${board.name}`}
                onClick={() => handleDelete(board)}
              >
                ×
              </BoardTileDelete>
            </li>
          ))}
        </BoardTiles>
      )}
      <NewBoardForm onSubmit={handleCreate}>
        <TextInput
          aria-label="New board name"
          placeholder="New board name"
          maxLength={100}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <NewItemButton type="submit">Create board</NewItemButton>
      </NewBoardForm>
      {actionError && <BoardMessage role="alert">{actionError}</BoardMessage>}
    </BoardsPageContainer>
  );
};
