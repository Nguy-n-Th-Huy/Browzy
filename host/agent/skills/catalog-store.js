// Durable catalog storage: one small JSON document, written atomically.
//
// Mirrors the write-then-rename pattern host/agent/storage/transcript-store.js
// already uses for its meta.json, so a crash mid-write never leaves a
// half-written catalog.json a later read chokes on.

import { catalogFile, ensureSkillsRoot } from "./paths.js";
import { atomicWriteJson, readJsonSafe } from "../util/json-file.js";

export function loadCatalog() {
  const data = readJsonSafe(catalogFile(), { version: 1, skills: [] });
  if (!data || !Array.isArray(data.skills)) return { version: 1, skills: [] };
  return data;
}

export function saveCatalog(catalog) {
  ensureSkillsRoot();
  atomicWriteJson(catalogFile(), { version: 1, skills: catalog.skills });
}

export function getSkillRecord(name) {
  return loadCatalog().skills.find((s) => s.name === name) || null;
}

export function upsertSkillRecord(record) {
  const catalog = loadCatalog();
  const idx = catalog.skills.findIndex((s) => s.name === record.name);
  if (idx === -1) catalog.skills.push(record);
  else catalog.skills[idx] = record;
  saveCatalog(catalog);
  return record;
}

export function removeSkillRecord(name) {
  const catalog = loadCatalog();
  catalog.skills = catalog.skills.filter((s) => s.name !== name);
  saveCatalog(catalog);
}
