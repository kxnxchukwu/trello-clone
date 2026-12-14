import { useEffect, useState } from "react";
import { Link } from "react-router";
import { BoardHeader } from "./BoardHeader";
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
    <BoardLayout>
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
  );
};
