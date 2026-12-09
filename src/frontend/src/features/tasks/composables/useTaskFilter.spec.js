import { describe, it, expect } from 'vitest'
import { matchesDueDateFilter } from './useTaskFilter.js'

describe('R3: Datumsfilter (Grenzwert- und Äquivalenztests)', () => {
  const today = '2026-12-04'

  it('DF-01: Überfällig - Fällig am Vortag (03.12.) und offener Status sollte true liefern', () => {
    const task = { dueDate: '2026-12-03', status: 'open' }
    const filter = { dueDateMode: 'overdue' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(true)
  })

  it('DF-02: Überfällig - Fällig heute (04.12.) sollte false liefern', () => {
    const task = { dueDate: '2026-12-04', status: 'open' }
    const filter = { dueDateMode: 'overdue' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(false)
  })

  it('DF-11: Nächste 7 Tage - Grenze überschritten (11.12.) sollte false liefern', () => {
    const task = { dueDate: '2026-12-11', status: 'open' }
    const filter = { dueDateMode: 'next7days' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(false)
  })
})