import { KeyboardEvent, useState } from "react";
import { Link } from "react-router";
import { useAppState } from "./state/AppStateContext";
import { FilterBar } from "./FilterBar";
import {
  BoardHeaderBar,
  BoardNameButton,
  BoardNameInput,
  HeaderLink,
} from "./styles";

export const BoardHeader = () => {
  const { boardName, renameBoard } = useAppState();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(boardName);

  const save = () => {
    renameBoard(draft);
    setIsEditing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      save();
    } else if (event.key === "Escape") {
      setIsEditing(false);
    }
  };

  return (
    <BoardHeaderBar>
      <HeaderLink as={Link} to="/">
        ← All boards
      </HeaderLink>
      {isEditing ? (
        <BoardNameInput
          aria-label="Board name"
          autoFocus
          maxLength={100}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <BoardNameButton
          title="Rename board"
          onClick={() => {
            setDraft(boardName);
            setIsEditing(true);
          }}
        >
          <h1>{boardName}</h1>
        </BoardNameButton>
      )}
      <FilterBar />
    </BoardHeaderBar>
  );
};
