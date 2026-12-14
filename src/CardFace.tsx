import { LABEL_STYLES } from "./labels";
import { Task } from "./state/AppStateContext";
import { Badge, CardBadges, CardLabel, CardLabels } from "./styles";
import { formatDueDate, getDueStatus } from "./utils/dates";

/** What a card shows on the board: labels, title and detail badges. */
export const CardFace = ({ task }: { task: Task }) => {
  const checklist = task.checklist ?? [];
  const doneCount = checklist.filter((item) => item.done).length;
  const dueStatus = task.dueDate ? getDueStatus(task.dueDate) : null;

  return (
    <>
      {task.labels && task.labels.length > 0 && (
        <CardLabels>
          {task.labels.map((color) => (
            <CardLabel
              key={color}
              $color={LABEL_STYLES[color].color}
              title={`${LABEL_STYLES[color].name} label`}
            />
          ))}
        </CardLabels>
      )}
      {task.text}
      {(task.dueDate || task.description || checklist.length > 0) && (
        <CardBadges>
          {task.dueDate && dueStatus && (
            <Badge
              $tone={dueStatus}
              title={dueStatus === "overdue" ? "Overdue" : "Due date"}
            >
              ◷ {formatDueDate(task.dueDate)}
            </Badge>
          )}
          {task.description && <Badge title="Has a description">≡</Badge>}
          {checklist.length > 0 && (
            <Badge
              $tone={doneCount === checklist.length ? "done" : undefined}
              title="Checklist items done"
            >
              ☑ {doneCount}/{checklist.length}
            </Badge>
          )}
        </CardBadges>
      )}
    </>
  );
};
