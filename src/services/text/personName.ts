/** A letter that starts a word: at the start or after anything but a letter or a combining mark (`-`, `'`, a space). */
// The constructor keeps the `u` flag out of the ES5 type check; the build targets modern runtimes.
const WORD_START = new RegExp('(^|[^\\p{L}\\p{M}])(\\p{L})', 'gu')

/**
 * A person's first name or surname the way it is shown on a page or a certificate: one trimmed line, every word with a
 * capital first letter and the rest lower-case, also after a hyphen or an apostrophe. `JORGE MANUEL` and
 * `jorge manuel` become `Jorge Manuel`, `anna-MARIA` becomes `Anna-Maria`, `o'neil` becomes `O'Neil`.
 *
 * Without `locale` the case mapping is the locale-independent Unicode one (`toLowerCase` / `toUpperCase`), so the result
 * does not depend on the machine; pass a locale only where its rules differ, e.g. `'tr'` for the dotted and dotless i.
 * Particles and prefixes are not special: `van der berg` becomes `Van Der Berg`, `MCDONALD` becomes `Mcdonald`.
 */
export const toPersonNameCase = (value: string, locale?: string | readonly string[]): string => {
  const lower = (text: string) => (locale === undefined ? text.toLowerCase() : text.toLocaleLowerCase(locale as string | string[]))
  const upper = (text: string) => (locale === undefined ? text.toUpperCase() : text.toLocaleUpperCase(locale as string | string[]))

  return lower(value.replace(/\s+/g, ' ').trim()).replace(WORD_START, (_match, before: string, letter: string) => before + upper(letter))
}
