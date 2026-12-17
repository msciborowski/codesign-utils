import { afterEach, describe, expect, it, vi } from 'vitest'
import { BASE62_ALPHABET, PUBLIC_CODE_LENGTH, generatePublicCode, isPublicCode } from './publicCode.js'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('generatePublicCode', () => {
  it('gives 20 base62 characters by default', () => {
    const code = generatePublicCode()

    expect(PUBLIC_CODE_LENGTH).toBe(20)
    expect(code).toMatch(/^[0-9A-Za-z]{20}$/)
  })

  it('takes a length and an alphabet', () => {
    expect(generatePublicCode(8)).toMatch(/^[0-9A-Za-z]{8}$/)
    expect(generatePublicCode(32, '0123456789abcdef')).toMatch(/^[0-9a-f]{32}$/)
    expect(generatePublicCode(5000)).toHaveLength(5000)
  })

  it('does not repeat codes', () => {
    const codes = new Set(Array.from({ length: 10000 }, () => generatePublicCode()))

    expect(codes.size).toBe(10000)
  })

  it('uses the secure random source', () => {
    const spy = vi.spyOn(globalThis.crypto, 'getRandomValues')

    generatePublicCode()

    expect(spy).toHaveBeenCalled()
  })

  it('rejects bytes that would favour the first characters of the alphabet', () => {
    // 62 * 4 = 248: bytes 248–255 are dropped and the missing characters come from the next batch.
    const batches = [Uint8Array.from([248, 255, 0]), Uint8Array.from([61, 10])]

    const fill = (array: Uint8Array) => {
      const batch = batches.shift() ?? new Uint8Array()

      array.set(batch.subarray(0, array.length))

      return array
    }

    vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation(fill as typeof globalThis.crypto.getRandomValues)

    expect(generatePublicCode(3)).toBe(`0${BASE62_ALPHABET[61]}a`)
  })

  it('spreads characters evenly over the alphabet', () => {
    const counts = new Map<string, number>()
    const sample = generatePublicCode(62 * 2000)

    for (const character of sample) {
      counts.set(character, (counts.get(character) ?? 0) + 1)
    }

    expect(counts.size).toBe(62)
    // Expected 2000 per character; the bounds are far outside normal random variation (standard deviation ≈ 44).
    counts.forEach(count => {
      expect(count).toBeGreaterThan(1700)
      expect(count).toBeLessThan(2300)
    })
  })

  it('refuses to fall back to an insecure random source', () => {
    vi.stubGlobal('crypto', undefined)

    expect(() => generatePublicCode()).toThrow(/cryptographically secure/)
  })

  it('rejects an invalid length or alphabet', () => {
    expect(() => generatePublicCode(0)).toThrow(RangeError)
    expect(() => generatePublicCode(2.5)).toThrow(RangeError)
    expect(() => generatePublicCode(10, 'a')).toThrow(RangeError)
    expect(() => generatePublicCode(10, 'abca')).toThrow(RangeError)
  })
})

describe('isPublicCode', () => {
  it('accepts a generated code', () => {
    expect(isPublicCode(generatePublicCode())).toBe(true)
    expect(isPublicCode(generatePublicCode(12), 12)).toBe(true)
  })

  it('rejects a wrong shape', () => {
    expect(isPublicCode('p5QM0cLXpuvShzkGHmo')).toBe(false)
    expect(isPublicCode('p5QM0cLXpuvShzkGHmo-')).toBe(false)
    expect(isPublicCode('12')).toBe(false)
    expect(isPublicCode(undefined)).toBe(false)
    expect(isPublicCode(null)).toBe(false)
    expect(isPublicCode('ABCDEF', 6, '0123456789abcdef')).toBe(false)
  })
})
