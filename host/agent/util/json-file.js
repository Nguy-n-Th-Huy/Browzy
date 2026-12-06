// Shared JSON-on-disk helpers for the companion's stores.
// Import these instead of re-declaring `atomicWriteJson` / `readJsonSafe` in each
// store (enforced by the `no-restricted-syntax` rule in eslint.config.mjs).

import fs from "node:fs";
import { writeJsonAtomic } from "../settings/atomic-store.js";

/**
 * Crash-safe write: unique temp file + fsync + rename (see settings/atomic-store.js).
 * Creates the parent directory if needed.
 */
export function atomicWriteJson(file, obj) {
  writeJsonAtomic(file, obj);
}

/** Read + parse JSON; return `fallback` if the file is missing or not valid JSON. */
export function readJsonSafe(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return fallback;
  }
}
