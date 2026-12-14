import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { App } from "./App";
import { List } from "./state/AppStateContext";

interface FakeBoard {
  id: string;
  name: string;
  updatedAt: string;
  lists: List[];
}

let boards: FakeBoard[];
let saves: { id: string; lists: List[] }[];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/** A tiny in-memory version of the server's /api/boards routes. */
const fakeFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input);
  const method = init?.method ?? "GET";
  const body = init?.body ? JSON.parse(String(init.body)) : undefined;
  if (url === "/api/boards" && method === "GET") {
    return json(boards.map(({ lists: _lists, ...summary }) => summary));
  }
  if (url === "/api/boards" && method === "POST") {
    const board = { id: "new", name: body.name, updatedAt: "", lists: [] };
    boards.push(board);
    return json(board, 201);
  }
  const id = decodeURIComponent(url.replace("/api/boards/", ""));
  const board = boards.find((item) => item.id === id);
  if (!board) {
    return json({ error: "Board not found" }, 404);
  }
  if (method === "PUT") {
    board.lists = body.lists;
    saves.push({ id, lists: body.lists });
    return new Response(null, { status: 204 });
  }
  return json(board);
};

const renderAt = (path: string) => {
  window.history.pushState({}, "", path);
  return render(
    <DndProvider backend={HTML5Backend}>
      <App />
    </DndProvider>
  );
};

beforeEach(() => {
  boards = [
    {
      id: "b1",
      name: "Work",
      updatedAt: "",
      lists: [
        {
          id: "l1",
          text: "To Do",
          tasks: [
            { id: "t1", text: "Write report", labels: ["red"] },
            { id: "t2", text: "Email Sam" },
          ],
        },
        { id: "l2", text: "Done", tasks: [] },
      ],
    },
    { id: "b2", name: "Home", updatedAt: "", lists: [] },
  ];
  saves = [];
  vi.stubGlobal("fetch", vi.fn(fakeFetch));
  vi.spyOn(window, "confirm").mockReturnValue(true);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const lastSave = () => saves[saves.length - 1]?.lists;

describe("App", () => {
  it("lists boards on the home page", async () => {
    renderAt("/");
    expect(await screen.findByRole("link", { name: "Work" })).toHaveAttribute(
      "href",
      "/boards/b1"
    );
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
  });

  it("creates a board and opens it", async () => {
    const user = userEvent.setup();
    renderAt("/");
    await user.type(await screen.findByLabelText("New board name"), "Garden");
    await user.click(screen.getByRole("button", { name: "Create board" }));
    expect(await screen.findByRole("heading", { name: "Garden" })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/boards/new");
  });

  it("shows a board's lists and cards", async () => {
    renderAt("/boards/b1");
    expect(await screen.findByRole("heading", { name: "Work" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open card Write report" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it("says when a board doesn't exist", async () => {
    renderAt("/boards/missing");
    expect(await screen.findByText(/This board doesn't exist/)).toBeInTheDocument();
  });

  it("adds a card and saves the board", async () => {
    const user = userEvent.setup();
    renderAt("/boards/b1");
    const [addToTodo] = await screen.findAllByText("+ Add Another Item");
    await user.click(addToTodo);
    await user.type(screen.getByLabelText("New card title"), "Call bank{Enter}");
    expect(screen.getByRole("button", { name: "Open card Call bank" })).toBeInTheDocument();
    await waitFor(() =>
      expect(lastSave()?.[0].tasks.map((task) => task.text)).toEqual([
        "Write report",
        "Email Sam",
        "Call bank",
      ])
    );
  });

  it("edits card details in the dialog", async () => {
    const user = userEvent.setup();
    renderAt("/boards/b1");
    await user.click(await screen.findByRole("button", { name: "Open card Email Sam" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Description"), "About the invoice");
    await user.click(within(dialog).getByRole("button", { name: "Green label" }));
    await user.type(within(dialog).getByLabelText("New checklist item"), "Attach PDF{Enter}");
    await user.click(within(dialog).getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(lastSave()?.[0].tasks[1]).toMatchObject({
        text: "Email Sam",
        description: "About the invoice",
        labels: ["green"],
        checklist: [{ text: "Attach PDF", done: false }],
      })
    );
  });

  it("deletes a card", async () => {
    const user = userEvent.setup();
    renderAt("/boards/b1");
    await user.click(await screen.findByRole("button", { name: "Open card Write report" }));
    await user.click(screen.getByRole("button", { name: "Delete card" }));
    expect(screen.queryByRole("button", { name: "Open card Write report" })).not.toBeInTheDocument();
    await waitFor(() => expect(lastSave()?.[0].tasks).toHaveLength(1));
  });

  it("filters cards by search and label", async () => {
    const user = userEvent.setup();
    renderAt("/boards/b1");
    await user.type(await screen.findByLabelText("Search cards"), "email");
    expect(screen.queryByRole("button", { name: "Open card Write report" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open card Email Sam" })).toBeInTheDocument();
    expect(screen.getByText("Showing 1 of 2 cards")).toBeInTheDocument();
    expect(window.location.search).toBe("?q=email");

    await user.click(screen.getByRole("button", { name: "Clear" }));
    const labelFilters = screen.getByRole("group", { name: "Filter by label" });
    await user.click(within(labelFilters).getByRole("button", { name: "Red label" }));
    expect(screen.getByRole("button", { name: "Open card Write report" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open card Email Sam" })).not.toBeInTheDocument();
  });

  it("moves a card with the keyboard", async () => {
    const user = userEvent.setup();
    renderAt("/boards/b1");
    (await screen.findByRole("button", { name: "Open card Write report" })).focus();
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await waitFor(() =>
      expect(lastSave()?.[1].tasks.map((task) => task.text)).toEqual(["Write report"])
    );
  });
});
