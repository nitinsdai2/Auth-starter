import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prismaDir = path.join(__dirname, "..", "prisma");
const dbFile = path.join(prismaDir, "dev.db");

fs.mkdirSync(prismaDir, { recursive: true });

if (!fs.existsSync(dbFile)) {
  fs.closeSync(fs.openSync(dbFile, "a"));
}

console.log(`Database file ready at ${dbFile}`);
