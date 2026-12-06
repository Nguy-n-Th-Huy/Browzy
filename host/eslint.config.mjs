// Minimal lint config for the companion (host/). Run: `npm run lint`.
// Only rules that stop a *recurring* mess are enabled; do not add style rules here.
export default [
  {
    files: ["**/*.js", "**/*.mjs"],
    ignores: ["node_modules/**", "codemode/worker/**", "agent/spike/**"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module" },
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "FunctionDeclaration[id.name='isPlainObject']",
          message: "Do not re-declare isPlainObject. Import it: `import { isPlainObject } from \"<rel>/agent/util/is-plain-object.js\"`."
        },
        {
          selector: "FunctionDeclaration[id.name=/^(atomicWriteJson|readJsonSafe)$/]",
          message: "Do not re-declare this helper. Import it from agent/util/json-file.js (atomic writes live in agent/settings/atomic-store.js)."
        }
      ]
    }
  },
  {
    // The one place these helpers are allowed to be declared.
    files: ["agent/util/**"],
    rules: { "no-restricted-syntax": "off" }
  }
];
