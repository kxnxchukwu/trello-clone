import { AddNewItem } from "./AddNewItem";
import { Column } from "./Column";
import { CustomDragLayer } from "./CustomDragLayer";
import { addList } from "./state/Actions";
import { SaveStatus, useAppState } from "./state/AppStateContext";
import {
  AppContainer,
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

export const App = () => {
  const { lists, dispatch, loadStatus, saveStatus, retryLoad } = useAppState();

  if (loadStatus === "loading") {
    return (
      <AppContainer>
        <BoardMessage>Loading your board…</BoardMessage>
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
    <AppContainer>
      <CustomDragLayer />
      {lists.map((list) => (
        <Column key={list.id} id={list.id} columnTitle={list.text} />
      ))}
      <AddNewItem
        toggleButtonText="+ Add Another List"
        onAdd={(text) => dispatch(addList(text))}
      />
      {saveStatus !== "idle" && (
        <SaveStatusBadge role="status" $isError={saveStatus === "error"}>
          {saveStatusText[saveStatus]}
        </SaveStatusBadge>
      )}
    </AppContainer>
  );
};
