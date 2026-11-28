/**
 * Dependency-free entry point: `@codesign-eu/utils/text`.
 *
 * Small text helpers that behave the same in the browser and in Node, e.g. `toPersonNameCase` for the way a person's
 * name is written on a page or a certificate.
 *
 * Everything exported here is also reachable from the package root.
 */
export { toPersonNameCase } from './services/text/index.js'
