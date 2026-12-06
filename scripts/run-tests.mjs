#!/usr/bin/env node
// Runs every *.test.mjs / *.test.js in the repo (plain Node, no framework).
// Why: `host/package.json` "test" used to list 3 files by hand, so ~120 tests
// never ran. This runner discovers files by glob, so a new test is picked up
// automatically — do NOT add per-file lists to package.json scripts.
//
// Usage: node scripts/run-tests.mjs [substring-filter]   (env TEST_JOBS, TEST_TIMEOUT_MS)
import { spawn } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set(["node_modules", ".git", "vendor", "build", "benchmark", "REAL", "openspec", "plans", "scratch"]);
const TIMEOUT_MS = Number(process.env.TEST_TIMEOUT_MS) || 180_000;
const JOBS = Number(process.env.TEST_JOBS) || Math.max(1, Math.min(4, os.cpus().length));
const filter = process.argv[2] || "";

function findTests(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name)) findTests(full, out);
    } else if (/\.test\.(mjs|js)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

const tests = findTests(root).map((f) => path.relative(root, f)).filter((f) => f.includes(filter)).sort();
if (tests.length === 0) {
  console.error("No tests found");
  process.exit(1);
}

function run(file) {
  return new Promise((resolve) => {
    // host/ tests resolve deps from host/node_modules, so cwd stays at the repo root
    // exactly like the manual `node test/x.test.mjs` flow in test/README.md.
    const child = spawn(process.execPath, [file], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (d) => (output += d));
    child.stderr.on("data", (d) => (output += d));
    const timer = setTimeout(() => {
      output += `\n[run-tests] timed out after ${TIMEOUT_MS}ms\n`;
      child.kill("SIGKILL");
    }, TIMEOUT_MS);
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ file, code, output });
    });
  });
}

const failures = [];
let next = 0;
async function worker() {
  while (next < tests.length) {
    const file = tests[next++];
    let res = await run(file);
    if (res.code !== 0) {
      // Some tests are timing-sensitive under parallel load; one retry separates flakes from real failures.
      console.log(`retry ${file} (exit ${res.code})`);
      res = await run(file);
    }
    if (res.code === 0) {
      console.log(`ok   ${file}`);
    } else {
      console.log(`FAIL ${file} (exit ${res.code})`);
      failures.push(res);
    }
  }
}
await Promise.all(Array.from({ length: JOBS }, worker));

for (const f of failures) {
  console.log(`\n===== ${f.file} =====\n${f.output.split("\n").slice(-40).join("\n")}`);
}
console.log(`\n${tests.length - failures.length}/${tests.length} test files passed`);
process.exit(failures.length ? 1 : 0);
