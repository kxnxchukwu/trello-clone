import express, { NextFunction, Request, Response } from "express";
import path from "node:path";
import { isBoard, toBoard } from "./board.js";
import type { BoardStorage } from "./storage.js";

const MAX_NAME_LENGTH = 100;

/** Returns a trimmed board name, or null when it isn't a usable name. */
const parseName = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }
  const name = value.trim();
  return name && name.length <= MAX_NAME_LENGTH ? name : null;
};

const NEW_BOARD_LISTS = ["To Do", "In Progress", "Done"].map((text, index) => ({
  id: String(index),
  text,
  tasks: [],
}));

export const createApp = (storage: BoardStorage, buildDir?: string) => {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Express 5 passes errors from these async handlers to the error handler.
  app.get("/api/boards", async (_req, res) => {
    res.json(await storage.listBoards());
  });

  app.post("/api/boards", async (req, res) => {
    const name = parseName(req.body?.name);
    if (!name) {
      res.status(400).json({ error: `Name must be 1–${MAX_NAME_LENGTH} characters` });
      return;
    }
    res.status(201).json(await storage.createBoard(name, NEW_BOARD_LISTS));
  });

  app.get("/api/boards/:id", async (req, res) => {
    const board = await storage.getBoard(req.params.id);
    if (!board) {
      res.status(404).json({ error: "Board not found" });
      return;
    }
    res.json(board);
  });

  app.put("/api/boards/:id", async (req, res) => {
    if (!isBoard(req.body)) {
      res.status(400).json({ error: "Body must be a board: { lists: [...] }" });
      return;
    }
    const saved = await storage.saveLists(req.params.id, toBoard(req.body).lists);
    res.status(saved ? 204 : 404).end();
  });

  app.patch("/api/boards/:id", async (req, res) => {
    const name = parseName(req.body?.name);
    if (!name) {
      res.status(400).json({ error: `Name must be 1–${MAX_NAME_LENGTH} characters` });
      return;
    }
    const renamed = await storage.renameBoard(req.params.id, name);
    res.status(renamed ? 204 : 404).end();
  });

  app.delete("/api/boards/:id", async (req, res) => {
    const deleted = await storage.deleteBoard(req.params.id);
    res.status(deleted ? 204 : 404).end();
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // In production the same server hosts the built React app.
  if (buildDir) {
    app.use(express.static(buildDir));
    app.get("/{*path}", (_req, res, next) => {
      res.sendFile(path.join(buildDir, "index.html"), (error) => {
        if (error) {
          next();
        }
      });
    });
  }

  app.use(
    (
      error: Error & { status?: number },
      _req: Request,
      res: Response,
      _next: NextFunction
    ) => {
      // Errors such as malformed JSON carry their own 4xx status.
      if (error.status && error.status < 500) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      console.error(error);
      res.status(500).json({ error: "Something went wrong" });
    }
  );

  return app;
};
