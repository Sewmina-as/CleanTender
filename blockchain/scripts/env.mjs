// Loads only the Blockfrost key from backend/.env (or a local .env), so the key lives in one place.
// Values already set in the terminal always win. Nothing else from those files is read.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const WANTED = ["BLOCKFROST_KEY", "BLOCKFROST_PROJECT_ID"];

for (const rel of ["../../backend/.env", "./.env"]) {
  const file = fileURLToPath(new URL(rel, import.meta.url));
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (!m || !WANTED.includes(m[1])) continue;
    const value = m[2].replace(/^["']|["']$/g, "");
    if (value && !process.env[m[1]]) process.env[m[1]] = value;
  }
}
// The backend calls it BLOCKFROST_PROJECT_ID; the scripts call it BLOCKFROST_KEY.
process.env.BLOCKFROST_KEY ??= process.env.BLOCKFROST_PROJECT_ID;
