import { useRef } from "react";
import { useAppState } from "./state/AppStateContext";
import { CardContainer } from "./styles";
import { isHidden } from "./utils/isHidden";
import { useItemDrag } from "./utils/useItemDrag";
import { useDrop } from "react-dnd";
import { useThrottledCallback } from "./utils/useThrottledCallback";
import { setDraggedItem, moveTask } from "./state/Actions";

export interface CardProps {
  cardText: string;
  id: string;
  columnId: string;
  isPreview?: boolean;
  onOpen?(taskId: string): void;
}

export const Card = ({
  cardText,
  id,
  columnId,
  isPreview,
  onOpen,
}: CardProps) => {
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
      {cardText}
    </CardContainer>
  );
};
