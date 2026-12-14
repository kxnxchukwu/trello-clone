import type { KeyboardEvent } from "react";
import { moveList, moveTask } from "../state/Actions";
import { List } from "../state/AppStateContext";
import { handleCardMoveKey, handleListMoveKey } from "./keyboardMoves";

const lists: List[] = [
  {
    id: "todo",
    text: "To Do",
    tasks: [
      { id: "a", text: "A" },
      { id: "hidden", text: "Hidden" },
      { id: "b", text: "B" },
    ],
  },
  { id: "done", text: "Done", tasks: [] },
];

const key = (keyName: string, altKey = true) =>
  ({ key: keyName, altKey, preventDefault: vi.fn() }) as unknown as KeyboardEvent;

const setup = () => ({
  dispatch: vi.fn(),
  announce: vi.fn(),
  lists,
  isVisible: (task: { id: string }) => task.id !== "hidden",
});

describe("handleCardMoveKey", () => {
  it("ignores keys without Alt", () => {
    const options = setup();
    expect(handleCardMoveKey(key("ArrowDown", false), { ...options, taskId: "a", listId: "todo" })).toBe(false);
    expect(options.dispatch).not.toHaveBeenCalled();
  });

  it("moves down past hidden cards to the next visible one", () => {
    const options = setup();
    handleCardMoveKey(key("ArrowDown"), { ...options, taskId: "a", listId: "todo" });
    expect(options.dispatch).toHaveBeenCalledWith(moveTask("a", "b", "todo", "todo"));
    expect(options.announce).toHaveBeenCalledWith('Moved "A" to position 2 of 2 in To Do');
  });

  it("moves right to the top of the next list", () => {
    const options = setup();
    handleCardMoveKey(key("ArrowRight"), { ...options, taskId: "b", listId: "todo" });
    expect(options.dispatch).toHaveBeenCalledWith(moveTask("b", null, "todo", "done"));
  });

  it("announces instead of moving at the edges", () => {
    const options = setup();
    const event = key("ArrowLeft");
    handleCardMoveKey(event, { ...options, taskId: "a", listId: "todo" });
    expect(options.dispatch).not.toHaveBeenCalled();
    expect(options.announce).toHaveBeenCalledWith('"A" is already in the first list');
    // Alt + left would otherwise navigate back in some browsers.
    expect(event.preventDefault).toHaveBeenCalled();
  });
});

describe("handleListMoveKey", () => {
  it("moves a list right", () => {
    const options = setup();
    handleListMoveKey(key("ArrowRight"), { ...options, listId: "todo" });
    expect(options.dispatch).toHaveBeenCalledWith(moveList("todo", "done"));
  });

  it("ignores up and down", () => {
    const options = setup();
    expect(handleListMoveKey(key("ArrowUp"), { ...options, listId: "todo" })).toBe(false);
  });
});
