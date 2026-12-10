import fs from "node:fs";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../artifacts/court-session-management/dist/", import.meta.url));
const target = fileURLToPath(new URL("../dist/", import.meta.url));

if (!fs.existsSync(new URL("../artifacts/court-session-management/dist/index.html", import.meta.url))) {
  throw new Error("Build the court-session-management frontend before copying dist.");
}

fs.cpSync(source, target, { recursive: true });
console.log("[copy-dist] Copied the current frontend build.");
