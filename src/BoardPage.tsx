import { useEffect, useState } from "react";
import { Link } from "react-router";
import { BoardHeader } from "./BoardHeader";
import { AnnouncerProvider, VisuallyHidden } from "./utils/announcer";
import { AddNewItem } from "./AddNewItem";
import { CardDialog } from "./CardDialog";
import { Column } from "./Column";
import { CustomDragLayer } from "./CustomDragLayer";
import { addList } from "./state/Actions";
import { SaveStatus, useAppState } from "./state/AppStateContext";
import {
  AppContainer,
  BoardLayout,
  BoardMessage,
  RetryButton,
  SaveStatusBadge,
} from "./styles";

const saveStatusText: Record<SaveStatus, string> = {
  idle: "",
  saving: "Saving…",
  saved: "All changes saved",
  error: "Couldn't save. Your next change will try again.",
};

export const BoardPage = () => {
  const { boardName, lists, dispatch, loadStatus, saveStatus, retryLoad } =
    useAppState();
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);

  const openList = openTaskId
    ? lists.find((list) => list.tasks.some((task) => task.id === openTaskId))
    : undefined;
  const openTask = openList?.tasks.find((task) => task.id === openTaskId);

  useEffect(() => {
    document.title = boardName ? `${boardName} · Trello Clone` : "Trello Clone";
  }, [boardName]);

  if (loadStatus === "loading") {
    return (
      <AppContainer>
        <BoardMessage>Loading your board…</BoardMessage>
      </AppContainer>
    );
  }

  if (loadStatus === "not-found") {
    return (
      <AppContainer>
        <BoardMessage role="alert">
          This board doesn't exist. It may have been deleted.
          <RetryButton as={Link} to="/">
            All boards
          </RetryButton>
        </BoardMessage>
      </AppContainer>
    );
  }

  if (loadStatus === "error") {
    return (
      <AppContainer>
        <BoardMessage role="alert">
          Couldn't load your board.
          <RetryButton onClick={retryLoad}>Try again</RetryButton>
        </BoardMessage>
      </AppContainer>
    );
  }

  return (
    <AnnouncerProvider>
      <BoardLayout>
        <VisuallyHidden id="card-instructions">
          Press Enter to open. Press Alt with the up or down arrow to move the
          card within its list, or Alt with left or right to move it to another
          list.
        </VisuallyHidden>
        <VisuallyHidden id="list-instructions">
          Press Enter to rename. Press Alt with the left or right arrow to move
          the list.
        </VisuallyHidden>
        <BoardHeader />
        <AppContainer>
          <CustomDragLayer />
          {lists.map((list) => (
            <Column
              key={list.id}
              id={list.id}
              columnTitle={list.text}
              onOpenTask={setOpenTaskId}
            />
          ))}
          <AddNewItem
            toggleButtonText="+ Add Another List"
            inputLabel="New list name"
            onAdd={(text) => dispatch(addList(text))}
          />
          {openTask && openList && (
            <CardDialog
              key={openTask.id}
              task={openTask}
              listName={openList.text}
              onClose={() => setOpenTaskId(null)}
            />
          )}
          {saveStatus !== "idle" && (
            <SaveStatusBadge role="status" $isError={saveStatus === "error"}>
              {saveStatusText[saveStatus]}
            </SaveStatusBadge>
          )}
        </AppContainer>
      </BoardLayout>
    </AnnouncerProvider>
  );
};
