import { promises as fs } from "node:fs";
import path from "node:path";
import pg from "pg";
import type { Board } from "./board.js";

export interface BoardStorage {
  /** Returns the saved board, or null when nothing has been saved yet. */
  load(): Promise<Board | null>;
  save(board: Board): Promise<void>;
}

const BOARD_ID = "default";

/** Stores the board as one JSONB row in Postgres (Neon in production). */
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

  await pool.query(`
    CREATE TABLE IF NOT EXISTS boards (
      id         TEXT PRIMARY KEY,
      data       JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  return {
    async load() {
      const result = await pool.query<{ data: Board }>(
        "SELECT data FROM boards WHERE id = $1",
        [BOARD_ID]
      );
      return result.rows[0]?.data ?? null;
    },
    async save(board) {
      await pool.query(
        `INSERT INTO boards (id, data, updated_at)
         VALUES ($1, $2, now())
         ON CONFLICT (id) DO UPDATE
           SET data = EXCLUDED.data, updated_at = now()`,
        [BOARD_ID, JSON.stringify(board)]
      );
    },
  };
};

/** Stores the board in a local JSON file. For local development only. */
export const createFileStorage = (filePath: string): BoardStorage => ({
  async load() {
    try {
      return JSON.parse(await fs.readFile(filePath, "utf8")) as Board;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return null;
      }
      throw error;
    }
  },
  async save(board) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    // Write to a temp file then rename, so a crash never leaves half a file.
    const tempPath = `${filePath}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(board, null, 2));
    await fs.rename(tempPath, filePath);
  },
});
