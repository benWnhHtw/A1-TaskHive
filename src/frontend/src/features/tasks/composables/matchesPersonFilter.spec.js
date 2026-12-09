import { describe, it, expect } from 'vitest'
import { matchesPersonFilter } from './useTaskFilter.js'

describe('R3: Personenfilter (matchesPersonFilter)', () => {
  it('PF-01: Filter greift korrekt über einzelne personId', () => {
    const task = { personId: 5 }
    const selectedPersonIds = [5, 10]
    expect(matchesPersonFilter(task, selectedPersonIds, [])).toBe(true)
  })

  it('PF-02: Text-Fallback über assigneeName (Vor- und Nachname)', () => {
    const task = { assigneeName: 'Max Mustermann' }
    const persons = [{ id: 1, vorname: 'Max', name: 'Mustermann' }]
    const selectedPersonIds = [1]
    expect(matchesPersonFilter(task, selectedPersonIds, persons)).toBe(true)
  })

  it('PF-03: Keine Filter ausgewählt (leere Liste) liefert immer true', () => {
    const task = { personId: 5 }
    expect(matchesPersonFilter(task, [], [])).toBe(true)
  })
})