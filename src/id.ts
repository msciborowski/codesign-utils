/**
 * Dependency-free entry point: `@codesign-eu/utils/id`.
 *
 * Random public identifiers for records (`generatePublicCode`, `isPublicCode`), the same in the browser and in Node.
 *
 * Everything exported here is also reachable from the package root.
 */
export { BASE62_ALPHABET, PUBLIC_CODE_LENGTH, generatePublicCode, isPublicCode } from './services/id/index.js'
