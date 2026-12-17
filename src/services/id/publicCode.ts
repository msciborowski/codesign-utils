/** Digits, lower-case and upper-case Latin letters: 62 characters that are safe in a URL path without encoding. */
export const BASE62_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Default length of a public code: 20 base62 characters, about 119 random bits. */
export const PUBLIC_CODE_LENGTH = 20

/** `crypto.getRandomValues` fills at most 65 536 bytes per call. */
const MAX_RANDOM_CHUNK = 65536

const assertLength = (length: number) => {
  if (!Number.isInteger(length) || length < 1) {
    throw new RangeError(`Public code length must be a positive integer, got ${length}.`)
  }
}

const assertAlphabet = (alphabet: string) => {
  if (alphabet.length < 2 || alphabet.length > 256) {
    throw new RangeError(`Alphabet must have between 2 and 256 characters, got ${alphabet.length}.`)
  }

  if (new Set(alphabet.split('')).size !== alphabet.length) {
    throw new RangeError('Alphabet must not repeat characters.')
  }
}

const randomBytes = (size: number): Uint8Array => {
  const cryptoSource = (globalThis as { crypto?: { getRandomValues?: (array: Uint8Array) => Uint8Array } }).crypto

  if (!cryptoSource?.getRandomValues) {
    throw new Error('A cryptographically secure random source (globalThis.crypto.getRandomValues) is required.')
  }

  return cryptoSource.getRandomValues(new Uint8Array(Math.min(size, MAX_RANDOM_CHUNK)))
}

/**
 * A random public identifier of a record, for URLs, links in e-mails and API responses, so that the database key (an
 * auto-increment number) never leaves the application and nobody can tell how many records there are or in which order
 * they were made. `generatePublicCode()` gives 20 base62 characters, e.g. `p5QM0cLXpuvShzkGHmoj`.
 *
 * Uses the cryptographically secure `globalThis.crypto.getRandomValues` (browsers and Node 19+), never `Math.random`.
 * Every character of the alphabet is equally likely: random bytes at or above the largest multiple of the alphabet size
 * that fits in a byte are rejected instead of being folded with `%`. Store the code in a column with a unique index
 * and generate a new one on the rare conflict.
 */
export const generatePublicCode = (length: number = PUBLIC_CODE_LENGTH, alphabet: string = BASE62_ALPHABET): string => {
  assertLength(length)
  assertAlphabet(alphabet)

  const limit = 256 - (256 % alphabet.length)
  let code = ''

  while (code.length < length) {
    const bytes = randomBytes(length - code.length)

    for (let index = 0; index < bytes.length && code.length < length; index += 1) {
      if (bytes[index] < limit) {
        code += alphabet[bytes[index] % alphabet.length]
      }
    }
  }

  return code
}

/**
 * Whether `value` looks like a code from `generatePublicCode` with the same length and alphabet — for validating route
 * parameters before a database lookup. It checks the shape only, not that such a record exists.
 */
export const isPublicCode = (value: string | null | undefined, length: number = PUBLIC_CODE_LENGTH, alphabet: string = BASE62_ALPHABET): value is string => {
  assertLength(length)
  assertAlphabet(alphabet)

  if (typeof value !== 'string' || value.length !== length) {
    return false
  }

  for (let index = 0; index < value.length; index += 1) {
    if (alphabet.indexOf(value[index]) === -1) {
      return false
    }
  }

  return true
}
