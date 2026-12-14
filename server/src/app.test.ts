// @vitest-environment node
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { createApp } from "./app.js";
import { createFileStorage } from "./storage.js";

let dir: string;
let server: Server;
let base: string;

const start = async () => {
  const storage = await createFileStorage(path.join(dir, "board.json"));
  server = createApp(storage).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;
};

const send = (method: string, url: string, body?: unknown) =>
  fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

beforeEach(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), "boards-"));
});

afterEach(async () => {
  server?.close();
  await rm(dir, { recursive: true, force: true });
});

describe("boards API", () => {
  it("starts a fresh install with one sample board", async () => {
    await start();
    const boards = await (await send("GET", "/boards")).json();
    expect(boards).toHaveLength(1);
    expect(boards[0].name).toBe("My board");
  });

  it("keeps a board saved by the single-board version", async () => {
    const lists = [{ id: "l", text: "Old list", tasks: [] }];
    await writeFile(path.join(dir, "board.json"), JSON.stringify({ lists }));
    await start();
    const board = await (await send("GET", "/boards/default")).json();
    expect(board).toMatchObject({ id: "default", name: "My board", lists });
  });

  it("creates, saves, renames and deletes a board", async () => {
    await start();
    const created = await send("POST", "/boards", { name: "  Holiday  " });
    expect(created.status).toBe(201);
    const { id, name, lists } = await created.json();
    expect(name).toBe("Holiday");
    expect(lists.map((list: { text: string }) => list.text)).toEqual([
      "To Do",
      "In Progress",
      "Done",
    ]);

    const newLists = [{ id: "x", text: "Packing", tasks: [{ id: "t", text: "Socks" }] }];
    expect((await send("PUT", `/boards/${id}`, { lists: newLists })).status).toBe(204);
    expect((await send("PATCH", `/boards/${id}`, { name: "Trip" })).status).toBe(204);
    expect(await (await send("GET", `/boards/${id}`)).json()).toMatchObject({
      name: "Trip",
      lists: newLists,
    });

    expect((await send("DELETE", `/boards/${id}`)).status).toBe(204);
    expect((await send("GET", `/boards/${id}`)).status).toBe(404);
    const saved = JSON.parse(await readFile(path.join(dir, "board.json"), "utf8"));
    expect(saved.boards).toHaveLength(1);
  });

  it("rejects bad names and bad boards", async () => {
    await start();
    expect((await send("POST", "/boards", { name: "   " })).status).toBe(400);
    expect((await send("POST", "/boards", { name: "x".repeat(101) })).status).toBe(400);
    expect((await send("PUT", "/boards/default", { lists: "nope" })).status).toBe(400);
    const malformed = await fetch(`${base}/boards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad",
    });
    expect(malformed.status).toBe(400);
  });

  it("returns 404 for boards that don't exist", async () => {
    await start();
    expect((await send("GET", "/boards/nope")).status).toBe(404);
    expect((await send("PUT", "/boards/nope", { lists: [] })).status).toBe(404);
    expect((await send("PATCH", "/boards/nope", { name: "X" })).status).toBe(404);
    expect((await send("DELETE", "/boards/nope")).status).toBe(404);
    expect((await send("GET", "/unknown")).status).toBe(404);
  });
});
