import path from "node:path";
import { createApp } from "./app.js";
import {
  type BoardStorage,
  createFileStorage,
  createPostgresStorage,
} from "./storage.js";

const PORT = Number(process.env.PORT) || 3001;
const BUILD_DIR = path.resolve(import.meta.dirname, "../../build");
const DATA_FILE = path.resolve(import.meta.dirname, "../data/board.json");

const createStorage = async (): Promise<BoardStorage> => {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    console.log("Storing boards in Postgres");
    return createPostgresStorage(databaseUrl);
  }
  if (process.env.NODE_ENV === "production") {
    // Heroku's disk is wiped on every restart, so a file would lose data.
    throw new Error("DATABASE_URL must be set in production");
  }
  console.log(`DATABASE_URL not set; storing boards in ${DATA_FILE}`);
  return createFileStorage(DATA_FILE);
};

const main = async () => {
  const app = createApp(await createStorage(), BUILD_DIR);
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
