import { useEffect, useRef, useState } from "react";
import { deleteTask, updateTask } from "./state/Actions";
import { Task, useAppState } from "./state/AppStateContext";
import {
  CardDialogContainer,
  CardTitleInput,
  DangerButton,
  DialogFooter,
  DialogHeader,
  IconButton,
} from "./styles";

interface CardDialogProps {
  task: Task;
  listName: string;
  onClose(): void;
}

export const CardDialog = ({ task, listName, onClose }: CardDialogProps) => {
  const { dispatch } = useAppState();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(task.text);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const saveTitle = () => {
    if (title.trim() && title !== task.text) {
      dispatch(updateTask(task.id, { text: title }));
    } else {
      setTitle(task.text);
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Delete the card "${task.text}"?`)) {
      dispatch(deleteTask(task.id));
      onClose();
    }
  };

  return (
    <CardDialogContainer
      ref={dialogRef}
      aria-label={`Card: ${task.text}`}
      // Escape closes a <dialog> natively; keep React's state in step.
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <DialogHeader>
        <CardTitleInput
          aria-label="Card title"
          value={title}
          rows={1}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={saveTitle}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
        />
        <IconButton aria-label="Close" onClick={onClose}>
          ×
        </IconButton>
      </DialogHeader>
      <p>
        In list <strong>{listName}</strong>
      </p>
      <DialogFooter>
        <DangerButton onClick={handleDelete}>Delete card</DangerButton>
      </DialogFooter>
    </CardDialogContainer>
  );
};
