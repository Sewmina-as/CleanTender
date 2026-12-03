<<<<<<< HEAD
// Loads only the Blockfrost key from backend/.env (or a local .env), so the key lives in one place.
=======
// Loads the few settings the scripts need from backend/.env (or a local .env), so keys live in one place.
>>>>>>> fix-backend
// Values already set in the terminal always win. Nothing else from those files is read.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

<<<<<<< HEAD
const WANTED = ["BLOCKFROST_KEY", "BLOCKFROST_PROJECT_ID"];

for (const rel of ["../../backend/.env", "./.env"]) {
=======
const WANTED = [
  "BLOCKFROST_KEY", "BLOCKFROST_PROJECT_ID", "BLOCKFROST_BASE_URL",
  "ADMIN_API_KEY",            // open-tender.mjs publishes the tender through the API with it
  "WALLET_DIR",
  "API_URL",                  // defaults to http://localhost:8000
  "MIDNIGHT_DEPLOY_COMMAND",  // how open-tender.mjs runs deploy-tender.ts (see that file)
];

const profile = process.env.CT_PROFILE;
if (profile === "test") throw new Error("Chain scripts are disabled in test profile.");
if (profile && !["demo", "production"].includes(profile)) throw new Error("Invalid CT_PROFILE");
const profileFiles = profile === "production" ? ["../../backend/.env.production"] : ["../../backend/.env", "./.env"];
for (const rel of profileFiles) {
>>>>>>> fix-backend
  const file = fileURLToPath(new URL(rel, import.meta.url));
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (!m || !WANTED.includes(m[1])) continue;
<<<<<<< HEAD
    const value = m[2].replace(/^["']|["']$/g, "");
=======
    // Remove quotes only when they wrap the WHOLE value ("abc" or 'abc'). A command such as
    // wsl ... bash -ic "cd x && y" ends with a quote that belongs to it and must stay.
    const raw = m[2];
    const value = /^(["']).*\1$/.test(raw) ? raw.slice(1, -1) : raw;
>>>>>>> fix-backend
    if (value && !process.env[m[1]]) process.env[m[1]] = value;
  }
}
// The backend calls it BLOCKFROST_PROJECT_ID; the scripts call it BLOCKFROST_KEY.
<<<<<<< HEAD
process.env.BLOCKFROST_KEY ??= process.env.BLOCKFROST_PROJECT_ID;
=======
if (profile) process.env.BLOCKFROST_KEY = process.env.BLOCKFROST_PROJECT_ID || "";
else process.env.BLOCKFROST_KEY ??= process.env.BLOCKFROST_PROJECT_ID;
>>>>>>> fix-backend
