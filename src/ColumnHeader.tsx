import { KeyboardEvent, useState } from "react";
import { deleteList, renameList } from "./state/Actions";
import { useAppState } from "./state/AppStateContext";
import { useAnnounce } from "./utils/announcer";
import { handleListMoveKey } from "./utils/keyboardMoves";
import {
  ColumnHeaderContainer,
  ColumnTitleButton,
  ColumnTitleInput,
  IconButton,
} from "./styles";

interface ColumnHeaderProps {
  id: string;
  title: string;
  taskCount: number;
  isPreview?: boolean;
}

export const ColumnHeader = ({
  id,
  title,
  taskCount,
  isPreview,
}: ColumnHeaderProps) => {
  const { dispatch, lists } = useAppState();
  const announce = useAnnounce();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(title);

  const startEditing = () => {
    setDraft(title);
    setIsEditing(true);
  };

  const save = () => {
    dispatch(renameList(id, draft));
    setIsEditing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      save();
    } else if (event.key === "Escape") {
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    const message =
      taskCount > 0
        ? `Delete "${title}" and its ${taskCount} card${taskCount === 1 ? "" : "s"}?`
        : `Delete "${title}"?`;
    if (window.confirm(message)) {
      dispatch(deleteList(id));
    }
  };

  return (
    <ColumnHeaderContainer>
      {isEditing ? (
        <ColumnTitleInput
          aria-label="List name"
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <ColumnTitleButton
          title="Rename list"
          aria-describedby={isPreview ? undefined : "list-instructions"}
          data-list-id={isPreview ? undefined : id}
          tabIndex={isPreview ? -1 : undefined}
          onClick={isPreview ? undefined : startEditing}
          onKeyDown={(event) =>
            handleListMoveKey(event, { listId: id, lists, dispatch, announce })
          }
        >
          {title}
        </ColumnTitleButton>
      )}
      {!isPreview && !isEditing && (
        <IconButton aria-label={`Delete list ${title}`} onClick={handleDelete}>
          ×
        </IconButton>
      )}
    </ColumnHeaderContainer>
  );
};
