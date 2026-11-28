import { describe, expect, it } from 'vitest'
import { toPersonNameCase } from './personName.js'

describe('toPersonNameCase', () => {
  it('capitalises the first letter of every word and lower-cases the rest', () => {
    expect(toPersonNameCase('MARCIN')).toBe('Marcin')
    expect(toPersonNameCase('marcin')).toBe('Marcin')
    expect(toPersonNameCase('JORGE MANUEL COSTAM')).toBe('Jorge Manuel Costam')
  })

  it('handles letters outside ASCII', () => {
    expect(toPersonNameCase('mAŁGORZATA')).toBe('Małgorzata')
    expect(toPersonNameCase('ŁUKASZ ŻÓŁTOWSKI')).toBe('Łukasz Żółtowski')
    expect(toPersonNameCase('JOSÉ NÚÑEZ')).toBe('José Núñez')
    expect(toPersonNameCase('ΣΩΚΡΆΤΗΣ')).toBe('Σωκράτης')
  })

  it('keeps combining marks inside the word', () => {
    expect(toPersonNameCase('JOSÉ PÉREZ')).toBe('José Pérez')
  })

  it('starts a new word after a hyphen or an apostrophe', () => {
    expect(toPersonNameCase('anna-MARIA')).toBe('Anna-Maria')
    expect(toPersonNameCase("O'NEIL")).toBe("O'Neil")
    expect(toPersonNameCase('d’ARTAGNAN')).toBe('D’Artagnan')
  })

  it('returns one trimmed line', () => {
    expect(toPersonNameCase('  jan \n  KOWALSKI ')).toBe('Jan Kowalski')
    expect(toPersonNameCase('   ')).toBe('')
  })

  it('applies the rules of a given locale', () => {
    expect(toPersonNameCase('İSMAİL', 'tr')).toBe('İsmail')
    expect(toPersonNameCase('ismail', 'tr')).toBe('İsmail')
  })
})
