import { useEffect, useRef, useState } from "react";
import { nanoid } from "nanoid";
import { LABEL_STYLES } from "./labels";
import { TaskChanges, deleteTask, updateTask } from "./state/Actions";
import {
  ChecklistItem,
  LABEL_COLORS,
  LabelColor,
  Task,
  useAppState,
} from "./state/AppStateContext";
import {
  CardDialogContainer,
  CardTitleInput,
  ChecklistAddRow,
  ChecklistItemRow,
  ChecklistProgress,
  DangerButton,
  DescriptionInput,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DueDateRow,
  IconButton,
  LabelToggle,
  LabelToggles,
  SecondaryButton,
  SectionTitle,
  TextInput,
} from "./styles";
import { formatDueDate, getDueStatus } from "./utils/dates";

interface CardDialogProps {
  task: Task;
  listName: string;
  onClose(): void;
}

const dueStatusText = {
  overdue: "Overdue",
  "due-soon": "Due soon",
  upcoming: "",
};

export const CardDialog = ({ task, listName, onClose }: CardDialogProps) => {
  const { dispatch } = useAppState();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(task.text);
  const [description, setDescription] = useState(task.description ?? "");
  const [newItemText, setNewItemText] = useState("");

  const labels = task.labels ?? [];
  const checklist = task.checklist ?? [];
  const doneCount = checklist.filter((item) => item.done).length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const update = (changes: TaskChanges) => dispatch(updateTask(task.id, changes));

  const saveTitle = () => {
    if (title.trim() && title !== task.text) {
      update({ text: title });
    } else {
      setTitle(task.text);
    }
  };

  const saveDescription = () => {
    const trimmed = description.trim();
    if (trimmed !== (task.description ?? "")) {
      update({ description: trimmed || undefined });
    }
  };

  const toggleLabel = (color: LabelColor) => {
    const next = labels.includes(color)
      ? labels.filter((label) => label !== color)
      : // Keep labels in palette order however they were picked.
        LABEL_COLORS.filter((label) => label === color || labels.includes(label));
    update({ labels: next.length ? next : undefined });
  };

  const setChecklist = (next: ChecklistItem[]) =>
    update({ checklist: next.length ? next : undefined });

  const addChecklistItem = () => {
    const text = newItemText.trim();
    if (!text) {
      return;
    }
    setChecklist([...checklist, { id: nanoid(), text, done: false }]);
    setNewItemText("");
  };

  /** Closes the dialog, saving any edit still in a focused field. */
  const close = () => {
    saveTitle();
    saveDescription();
    onClose();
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
      onClose={close}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === dialogRef.current) {
          close();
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
        <IconButton aria-label="Close" onClick={close}>
          ×
        </IconButton>
      </DialogHeader>
      <p>
        In list <strong>{listName}</strong>
      </p>

      <DialogSection>
        <SectionTitle id="labels-title">Labels</SectionTitle>
        <LabelToggles role="group" aria-labelledby="labels-title">
          {LABEL_COLORS.map((color) => (
            <LabelToggle
              key={color}
              $color={LABEL_STYLES[color].color}
              aria-pressed={labels.includes(color)}
              aria-label={`${LABEL_STYLES[color].name} label`}
              onClick={() => toggleLabel(color)}
            >
              {labels.includes(color) ? "✓" : ""}
            </LabelToggle>
          ))}
        </LabelToggles>
      </DialogSection>

      <DialogSection>
        <SectionTitle as="label" htmlFor="due-date">
          Due date
        </SectionTitle>
        <DueDateRow>
          <TextInput
            id="due-date"
            type="date"
            value={task.dueDate ?? ""}
            onChange={(event) =>
              update({ dueDate: event.target.value || undefined })
            }
          />
          {task.dueDate && (
            <>
              <span>
                {formatDueDate(task.dueDate)}
                {dueStatusText[getDueStatus(task.dueDate)] &&
                  ` · ${dueStatusText[getDueStatus(task.dueDate)]}`}
              </span>
              <SecondaryButton onClick={() => update({ dueDate: undefined })}>
                Remove
              </SecondaryButton>
            </>
          )}
        </DueDateRow>
      </DialogSection>

      <DialogSection>
        <SectionTitle as="label" htmlFor="description">
          Description
        </SectionTitle>
        <DescriptionInput
          id="description"
          placeholder="Add more detail…"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          onBlur={saveDescription}
        />
      </DialogSection>

      <DialogSection>
        <SectionTitle>
          Checklist
          {checklist.length > 0 && (
            <ChecklistProgress>
              {doneCount}/{checklist.length}
            </ChecklistProgress>
          )}
        </SectionTitle>
        {checklist.map((item) => (
          <ChecklistItemRow key={item.id} $done={item.done}>
            <input
              type="checkbox"
              checked={item.done}
              aria-label={item.text}
              onChange={() =>
                setChecklist(
                  checklist.map((other) =>
                    other.id === item.id ? { ...other, done: !other.done } : other
                  )
                )
              }
            />
            <span>{item.text}</span>
            <IconButton
              aria-label={`Remove ${item.text}`}
              onClick={() =>
                setChecklist(checklist.filter((other) => other.id !== item.id))
              }
            >
              ×
            </IconButton>
          </ChecklistItemRow>
        ))}
        <ChecklistAddRow>
          <TextInput
            aria-label="New checklist item"
            placeholder="Add an item"
            value={newItemText}
            onChange={(event) => setNewItemText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                addChecklistItem();
              }
            }}
          />
          <SecondaryButton onClick={addChecklistItem}>Add</SecondaryButton>
        </ChecklistAddRow>
      </DialogSection>

      <DialogFooter>
        <DangerButton onClick={handleDelete}>Delete card</DangerButton>
      </DialogFooter>
    </CardDialogContainer>
  );
};
