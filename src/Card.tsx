import { useRef } from "react";
import { Task, useAppState } from "./state/AppStateContext";
import { CardFace } from "./CardFace";
import { useAnnounce } from "./utils/announcer";
import { handleCardMoveKey } from "./utils/keyboardMoves";
import { useBoardFilters } from "./utils/useBoardFilters";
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
  const { draggedItem, dispatch, lists } = useAppState();
  const { isVisible } = useBoardFilters();
  const announce = useAnnounce();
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
      aria-describedby={isPreview ? undefined : "card-instructions"}
      data-card-id={isPreview ? undefined : id}
      onClick={() => onOpen?.(id)}
      onKeyDown={(event) => {
        const moved = handleCardMoveKey(event, {
          taskId: id,
          listId: columnId,
          lists,
          isVisible,
          dispatch,
          announce,
        });
        if (!moved && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onOpen?.(id);
        }
      }}
    >
      <CardFace task={task} />
    </CardContainer>
  );
};
