// Shared "is this a non-null, non-array object" check.
// Import this instead of re-declaring `isPlainObject` in each module
// (enforced by the `no-restricted-syntax` rule in eslint.config.mjs).

/** @param {unknown} value @returns {boolean} */
export function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
