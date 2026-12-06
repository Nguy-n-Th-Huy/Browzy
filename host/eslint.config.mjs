// Minimal lint config for the companion (host/). Run: `npm run lint`.
// Only rules that stop a *recurring* mess are enabled; do not add style rules here.
export default [
  {
    files: ["**/*.js", "**/*.mjs"],
    ignores: ["node_modules/**", "codemode/worker/**", "agent/spike/**"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module" },
    rules: {
      // An empty `catch {}` hides real failures. Either handle the error, or keep the
      // block empty but put a comment inside saying WHY ignoring it is safe
      // (a block that contains a comment is accepted).
      // Warn for now: ~130 legacy empty catches remain in extension/ and the rest of host/;
      // clean them up file by file, then raise this to "error".
      "no-empty": ["warn", { allowEmptyCatch: false }]
    }
  }
];
