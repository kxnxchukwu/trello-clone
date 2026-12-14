// @vitest-environment node
import { isBoard, toBoard } from "./board.js";

const task = (extra: Record<string, unknown> = {}) => ({
  lists: [{ id: "l", text: "List", tasks: [{ id: "t", text: "Task", ...extra }] }],
});

describe("isBoard", () => {
  it("accepts a plain board", () => {
    expect(isBoard({ lists: [] })).toBe(true);
    expect(isBoard(task())).toBe(true);
  });

  it("accepts cards with details", () => {
    expect(
      isBoard(
        task({
          description: "Notes",
          dueDate: "2026-12-31",
          labels: ["green", "red"],
          checklist: [{ id: "c", text: "Step", done: false }],
        })
      )
    ).toBe(true);
  });

  it.each([
    ["a missing lists array", {}],
    ["a list without tasks", { lists: [{ id: "l", text: "List" }] }],
    ["a numeric id", task({ id: 1 })],
    ["a badly formatted due date", task({ dueDate: "31/12/2026" })],
    ["an impossible due date", task({ dueDate: "2026-13-45" })],
    ["an unknown label colour", task({ labels: ["pink"] })],
    ["a checklist item without done", task({ checklist: [{ id: "c", text: "x" }] })],
    ["a non-string description", task({ description: 5 })],
  ])("rejects %s", (_name, value) => {
    expect(isBoard(value)).toBe(false);
  });
});

describe("toBoard", () => {
  it("strips unknown fields and empty details", () => {
    const board = task({
      extra: "dropped",
      description: "",
      labels: ["red", "red"],
      checklist: [{ id: "c", text: "Step", done: true, extra: 1 }],
    });
    expect(isBoard(board)).toBe(true);
    expect(toBoard(board as never)).toEqual({
      lists: [
        {
          id: "l",
          text: "List",
          tasks: [
            {
              id: "t",
              text: "Task",
              labels: ["red"],
              checklist: [{ id: "c", text: "Step", done: true }],
            },
          ],
        },
      ],
    });
  });
});
