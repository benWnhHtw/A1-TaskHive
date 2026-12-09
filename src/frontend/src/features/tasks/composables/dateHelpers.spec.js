import { describe, it, expect } from 'vitest'
import { normalizeIsoDate, addDaysToIsoDate } from './useTaskFilter.js'

describe('R3: Datums-Hilfsfunktionen', () => {
  it('HF-01: normalizeIsoDate bereinigt Strings korrekt oder liefert Leerstring', () => {
    expect(normalizeIsoDate(' 2026-12-04 extra text ')).toBe('2026-12-04')
    expect(normalizeIsoDate('ungültig')).toBe('')
    expect(normalizeIsoDate(null)).toBe('')
  })

  it('HF-02: addDaysToIsoDate addiert Tage korrekt', () => {
    expect(addDaysToIsoDate('2026-12-04', 3)).toBe('2026-12-07')
  })
})