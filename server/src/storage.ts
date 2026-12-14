import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import pg from "pg";
import type { List } from "./board.js";

export interface BoardSummary {
  id: string;
  name: string;
  updatedAt: string;
}

export interface StoredBoard extends BoardSummary {
  lists: List[];
}

export interface BoardStorage {
  /** All boards, oldest first. */
  listBoards(): Promise<BoardSummary[]>;
  /** The board, or null when it doesn't exist. */
  getBoard(id: string): Promise<StoredBoard | null>;
  createBoard(name: string, lists: List[]): Promise<StoredBoard>;
  /** These return false when the board doesn't exist. */
  saveLists(id: string, lists: List[]): Promise<boolean>;
  renameBoard(id: string, name: string): Promise<boolean>;
  deleteBoard(id: string): Promise<boolean>;
}

export const newBoardId = () => randomBytes(9).toString("base64url");

/** The board a fresh install starts with. */
export const SAMPLE_LISTS: List[] = [
  {
    id: "0",
    text: "To Do",
    tasks: [{ id: "c0", text: "Generate app scaffold" }],
  },
  {
    id: "1",
    text: "In Progress",
    tasks: [{ id: "c2", text: "Learn Typescript" }],
  },
  {
    id: "2",
    text: "Done",
    tasks: [{ id: "c3", text: "Begin to use static typing" }],
  },
];

/** Starts every install with one board, so the home page is never empty. */
const seedIfEmpty = async (storage: BoardStorage) => {
  if ((await storage.listBoards()).length === 0) {
    await storage.createBoard("My board", SAMPLE_LISTS);
  }
};

/** Stores each board as a row with its lists in a JSONB column. */
export const createPostgresStorage = async (
  connectionString: string
): Promise<BoardStorage> => {
  const pool = new pg.Pool({
    connectionString,
    // Neon requires TLS; local databases usually don't support it.
    ssl: /localhost|127\.0\.0\.1/.test(connectionString)
      ? undefined
      : { rejectUnauthorized: true },
    max: 3,
  });

  // The first version stored a single board with id "default" and no name.
  // Adding the columns keeps that board as "My board".
  await pool.query(`
    CREATE TABLE IF NOT EXISTS boards (
      id         TEXT PRIMARY KEY,
      data       JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    ALTER TABLE boards ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT 'My board';
    ALTER TABLE boards ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
  `);

  type Row = { id: string; name: string; updated_at: Date; data: { lists: List[] } };
  const toSummary = (row: Row): BoardSummary => ({
    id: row.id,
    name: row.name,
    updatedAt: row.updated_at.toISOString(),
  });

  const storage: BoardStorage = {
    async listBoards() {
      const result = await pool.query<Row>(
        "SELECT id, name, updated_at FROM boards ORDER BY created_at, id"
      );
      return result.rows.map(toSummary);
    },
    async getBoard(id) {
      const result = await pool.query<Row>(
        "SELECT id, name, updated_at, data FROM boards WHERE id = $1",
        [id]
      );
      const row = result.rows[0];
      return row ? { ...toSummary(row), lists: row.data.lists } : null;
    },
    async createBoard(name, lists) {
      const result = await pool.query<Row>(
        `INSERT INTO boards (id, name, data) VALUES ($1, $2, $3)
         RETURNING id, name, updated_at, data`,
        [newBoardId(), name, JSON.stringify({ lists })]
      );
      const row = result.rows[0];
      return { ...toSummary(row), lists: row.data.lists };
    },
    async saveLists(id, lists) {
      const result = await pool.query(
        "UPDATE boards SET data = $2, updated_at = now() WHERE id = $1",
        [id, JSON.stringify({ lists })]
      );
      return result.rowCount === 1;
    },
    async renameBoard(id, name) {
      const result = await pool.query(
        "UPDATE boards SET name = $2, updated_at = now() WHERE id = $1",
        [id, name]
      );
      return result.rowCount === 1;
    },
    async deleteBoard(id) {
      const result = await pool.query("DELETE FROM boards WHERE id = $1", [id]);
      return result.rowCount === 1;
    },
  };

  await seedIfEmpty(storage);
  return storage;
};

/** Stores every board in one local JSON file. For local development only. */
export const createFileStorage = async (
  filePath: string
): Promise<BoardStorage> => {
  const read = async (): Promise<StoredBoard[]> => {
    try {
      const data = JSON.parse(await fs.readFile(filePath, "utf8"));
      // The first version saved a single board as { lists }.
      if (Array.isArray(data.lists)) {
        return [
          {
            id: "default",
            name: "My board",
            updatedAt: new Date().toISOString(),
            lists: data.lists,
          },
        ];
      }
      return data.boards;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }
      throw error;
    }
  };

  const write = async (boards: StoredBoard[]) => {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    // Write to a temp file then rename, so a crash never leaves half a file.
    const tempPath = `${filePath}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify({ boards }, null, 2));
    await fs.rename(tempPath, filePath);
  };

  /** Applies a change to one board; false when it doesn't exist. */
  const updateBoard = async (
    id: string,
    change: (board: StoredBoard) => void
  ) => {
    const boards = await read();
    const board = boards.find((item) => item.id === id);
    if (!board) {
      return false;
    }
    change(board);
    board.updatedAt = new Date().toISOString();
    await write(boards);
    return true;
  };

  const storage: BoardStorage = {
    async listBoards() {
      return (await read()).map(({ id, name, updatedAt }) => ({
        id,
        name,
        updatedAt,
      }));
    },
    async getBoard(id) {
      return (await read()).find((board) => board.id === id) ?? null;
    },
    async createBoard(name, lists) {
      const boards = await read();
      const board: StoredBoard = {
        id: newBoardId(),
        name,
        lists,
        updatedAt: new Date().toISOString(),
      };
      await write([...boards, board]);
      return board;
    },
    saveLists(id, lists) {
      return updateBoard(id, (board) => {
        board.lists = lists;
      });
    },
    renameBoard(id, name) {
      return updateBoard(id, (board) => {
        board.name = name;
      });
    },
    async deleteBoard(id) {
      const boards = await read();
      const remaining = boards.filter((board) => board.id !== id);
      if (remaining.length === boards.length) {
        return false;
      }
      await write(remaining);
      return true;
    },
  };

  await seedIfEmpty(storage);
  return storage;
};
