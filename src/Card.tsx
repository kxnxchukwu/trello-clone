import { useRef } from "react";
import { Task, useAppState } from "./state/AppStateContext";
import { CardFace } from "./CardFace";
import { CardContainer } from "./styles";
import { isHidden } from "./utils/isHidden";
import { useItemDrag } from "./utils/useItemDrag";
import { useDrop } from "react-dnd";
import { useThrottledCallback } from "./utils/useThrottledCallback";
import { setDraggedItem, moveTask } from "./state/Actions";

export interface CardProps {
  task: Task;
  columnId: string;
  isPreview?: boolean;
  onOpen?(taskId: string): void;
}

export const Card = ({
  task,
  columnId,
  isPreview,
  onOpen,
}: CardProps) => {
  const { id, text: cardText } = task;
  const { draggedItem, dispatch } = useAppState();
  const ref = useRef<HTMLDivElement>(null);

  const { drag } = useItemDrag({
    type: "CARD",
    id,
    text: cardText,
    columnId,
  });

  const hover = useThrottledCallback(200, () => {
    if (!draggedItem || draggedItem.type !== "CARD" || draggedItem.id === id) {
      return;
    }
    dispatch(moveTask(draggedItem.id, id, draggedItem.columnId, columnId));
    dispatch(setDraggedItem({ ...draggedItem, columnId }));
  });

  const [, drop] = useDrop({ accept: "CARD", hover });

  drag(drop(ref));

  return (
    <CardContainer
      ref={ref}
      $isPreview={isPreview}
      $isHidden={isHidden(draggedItem, "CARD", id, isPreview)}
      role="button"
      tabIndex={isPreview ? -1 : 0}
      aria-label={`Open card ${cardText}`}
      onClick={() => onOpen?.(id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen?.(id);
        }
      }}
    >
      <CardFace task={task} />
    </CardContainer>
  );
};
