// @vitest-environment node
import pg from "pg";
import { createPostgresStorage } from "./storage.js";

// Runs only against a real database: set TEST_DATABASE_URL (CI does). The
// tests drop and recreate the boards table, so never point it at real data.
const databaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(!databaseUrl)("Postgres storage", () => {
  let client: pg.Client;

  beforeAll(async () => {
    client = new pg.Client({ connectionString: databaseUrl });
    await client.connect();
  });

  afterAll(async () => {
    await client.end();
  });

  beforeEach(async () => {
    await client.query("DROP TABLE IF EXISTS boards");
  });

  it("seeds a fresh database with one board", async () => {
    const storage = await createPostgresStorage(databaseUrl!);
    const boards = await storage.listBoards();
    expect(boards.map((board) => board.name)).toEqual(["My board"]);
  });

  it("upgrades the single-board table without losing the board", async () => {
    const lists = [{ id: "l", text: "Kept", tasks: [] }];
    await client.query(`
      CREATE TABLE boards (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
    await client.query("INSERT INTO boards (id, data) VALUES ('default', $1)", [
      JSON.stringify({ lists }),
    ]);

    const storage = await createPostgresStorage(databaseUrl!);
    expect(await storage.getBoard("default")).toMatchObject({
      id: "default",
      name: "My board",
      lists,
    });
    // Starting again neither re-seeds nor changes anything.
    const again = await createPostgresStorage(databaseUrl!);
    expect(await again.listBoards()).toHaveLength(1);
  });

  it("creates, saves, renames and deletes boards", async () => {
    const storage = await createPostgresStorage(databaseUrl!);
    const board = await storage.createBoard("Trip", []);
    const lists = [{ id: "x", text: "Pack", tasks: [{ id: "t", text: "Socks" }] }];

    expect(await storage.saveLists(board.id, lists)).toBe(true);
    expect(await storage.renameBoard(board.id, "Summer")).toBe(true);
    expect(await storage.getBoard(board.id)).toMatchObject({ name: "Summer", lists });
    expect((await storage.listBoards()).map((item) => item.name)).toEqual([
      "My board",
      "Summer",
    ]);

    expect(await storage.deleteBoard(board.id)).toBe(true);
    expect(await storage.getBoard(board.id)).toBeNull();
    expect(await storage.saveLists("missing", [])).toBe(false);
    expect(await storage.renameBoard("missing", "X")).toBe(false);
    expect(await storage.deleteBoard("missing")).toBe(false);
  });
});
