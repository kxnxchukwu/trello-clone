import express, { NextFunction, Request, Response } from "express";
import path from "path";
import { isBoard, toBoard } from "./board";
import {
  BoardStorage,
  createFileStorage,
  createPostgresStorage,
} from "./storage";

const PORT = Number(process.env.PORT) || 3001;
const BUILD_DIR = path.resolve(__dirname, "../../build");
const DATA_FILE = path.resolve(__dirname, "../data/board.json");

const createStorage = async (): Promise<BoardStorage> => {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    console.log("Storing the board in Postgres");
    return createPostgresStorage(databaseUrl);
  }
  if (process.env.NODE_ENV === "production") {
    // Heroku's disk is wiped on every restart, so a file would lose data.
    throw new Error("DATABASE_URL must be set in production");
  }
  console.log(`DATABASE_URL not set; storing the board in ${DATA_FILE}`);
  return createFileStorage(DATA_FILE);
};

const main = async () => {
  const storage = await createStorage();
  const app = express();

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/board", async (_req, res, next) => {
    try {
      const board = await storage.load();
      if (!board) {
        res.status(204).end();
        return;
      }
      res.json(board);
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/board", async (req, res, next) => {
    try {
      if (!isBoard(req.body)) {
        res.status(400).json({ error: "Body must be a board: { lists: [...] }" });
        return;
      }
      await storage.save(toBoard(req.body));
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  // In production the same server hosts the built React app.
  app.use(express.static(BUILD_DIR));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      next();
      return;
    }
    res.sendFile(path.join(BUILD_DIR, "index.html"), (error) => {
      if (error) {
        next();
      }
    });
  });

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  });

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
