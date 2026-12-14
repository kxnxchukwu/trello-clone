import { produce } from "immer";
import {
  addList,
  addTask,
  deleteList,
  deleteTask,
  loadLists,
  moveList,
  moveTask,
  renameList,
  setDraggedItem,
  updateTask,
} from "./Actions";
import { Action } from "./Actions";
import { AppState } from "./AppStateContext";
import { AppStateReducer } from "./AppStateReducer";

const reduce = (state: AppState, action: Action) =>
  produce(state, (draft) => AppStateReducer(draft, action));

const makeState = (): AppState => ({
  draggedItem: null,
  lists: [
    {
      id: "todo",
      text: "To Do",
      tasks: [
        { id: "a", text: "A" },
        { id: "b", text: "B" },
      ],
    },
    { id: "done", text: "Done", tasks: [{ id: "c", text: "C" }] },
    { id: "empty", text: "Empty", tasks: [] },
  ],
});

const taskIds = (state: AppState, listId: string) =>
  state.lists.find((list) => list.id === listId)!.tasks.map((task) => task.id);

describe("AppStateReducer", () => {
  it("replaces the lists with a loaded board", () => {
    const lists = [{ id: "x", text: "Loaded", tasks: [] }];
    expect(reduce(makeState(), loadLists(lists)).lists).toEqual(lists);
  });

  it("adds a list with a generated id", () => {
    const next = reduce(makeState(), addList("New"));
    const added = next.lists[next.lists.length - 1];
    expect(added.text).toBe("New");
    expect(added.tasks).toEqual([]);
    expect(added.id).toEqual(expect.any(String));
  });

  it("adds a task to the given list", () => {
    const next = reduce(makeState(), addTask("D", "done"));
    expect(next.lists[1].tasks.map((task) => task.text)).toEqual(["C", "D"]);
  });

  it("moves a list to the hovered list's position", () => {
    const next = reduce(makeState(), moveList("todo", "empty"));
    expect(next.lists.map((list) => list.id)).toEqual([
      "done",
      "empty",
      "todo",
    ]);
  });

  it("reorders a task within its list", () => {
    const next = reduce(makeState(), moveTask("a", "b", "todo", "todo"));
    expect(taskIds(next, "todo")).toEqual(["b", "a"]);
  });

  it("moves a task to another list at the hovered task", () => {
    const next = reduce(makeState(), moveTask("b", "c", "todo", "done"));
    expect(taskIds(next, "todo")).toEqual(["a"]);
    expect(taskIds(next, "done")).toEqual(["b", "c"]);
  });

  it("moves a task into an empty list", () => {
    const next = reduce(makeState(), moveTask("a", null, "todo", "empty"));
    expect(taskIds(next, "todo")).toEqual(["b"]);
    expect(taskIds(next, "empty")).toEqual(["a"]);
  });

  it("tracks the dragged item", () => {
    const item = { type: "COLUMN" as const, id: "todo", text: "To Do" };
    expect(reduce(makeState(), setDraggedItem(item)).draggedItem).toEqual(item);
  });
});

describe("AppStateReducer with missing items", () => {
  it("ignores unknown actions instead of throwing", () => {
    const state = makeState();
    const next = reduce(state, { type: "NOPE" } as unknown as Action);
    expect(next).toEqual(state);
  });

  it("ignores moves that refer to missing tasks or lists", () => {
    const state = makeState();
    expect(reduce(state, moveTask("zzz", "a", "todo", "todo"))).toEqual(state);
    expect(reduce(state, moveTask("a", "zzz", "todo", "done"))).toEqual(state);
    expect(reduce(state, moveTask("a", null, "todo", "gone"))).toEqual(state);
    expect(reduce(state, moveList("gone", "todo"))).toEqual(state);
    expect(reduce(state, addTask("x", "gone"))).toEqual(state);
  });
});

describe("AppStateReducer editing", () => {
  it("ignores blank new lists and cards", () => {
    const state = makeState();
    expect(reduce(state, addList("   "))).toEqual(state);
    expect(reduce(state, addTask("  ", "todo"))).toEqual(state);
  });

  it("renames a list, trimming the name", () => {
    const next = reduce(makeState(), renameList("done", "  Finished "));
    expect(next.lists[1].text).toBe("Finished");
  });

  it("keeps the old name when renaming to blank", () => {
    const next = reduce(makeState(), renameList("done", " "));
    expect(next.lists[1].text).toBe("Done");
  });

  it("deletes a list with its cards", () => {
    const next = reduce(makeState(), deleteList("todo"));
    expect(next.lists.map((list) => list.id)).toEqual(["done", "empty"]);
  });

  it("updates a card's title in whichever list holds it", () => {
    const next = reduce(makeState(), updateTask("c", { text: "New C" }));
    expect(next.lists[1].tasks[0].text).toBe("New C");
  });

  it("keeps a card's title when updated to blank", () => {
    const next = reduce(makeState(), updateTask("c", { text: "" }));
    expect(next.lists[1].tasks[0].text).toBe("C");
  });

  it("deletes a card", () => {
    const next = reduce(makeState(), deleteTask("a"));
    expect(taskIds(next, "todo")).toEqual(["b"]);
  });
});
