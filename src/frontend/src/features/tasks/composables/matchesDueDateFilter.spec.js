import { describe, it, expect } from 'vitest'
import { matchesDueDateFilter } from './useTaskFilter.js'

describe('R3: Datumsfilter (matchesDueDateFilter)', () => {
  const today = '2026-12-04' 

  it('DF-01: Überfällig - Fällig am Vortag (03.12.) und offener Status liefert true', () => {
    const task = { dueDate: '2026-12-03', status: 'open' }
    const filter = { dueDateMode: 'overdue' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(true)
  }) 

  it('DF-02: Überfällig - Fällig heute (04.12.) liefert false', () => {
    const task = { dueDate: '2026-12-04', status: 'open' }
    const filter = { dueDateMode: 'overdue' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(false)
  })

  it('DF-03: Heute - Fällig am selben Tag (04.12.) liefert true', () => {
    const task = { dueDate: '2026-12-04', status: 'open' }
    const filter = { dueDateMode: 'today' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(true)
  })

  it('DF-04: Nächste 7 Tage - Grenze überschritten (11.12.) liefert false', () => {
    const task = { dueDate: '2026-12-11', status: 'open' }
    const filter = { dueDateMode: 'next7days' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(false)
  })

  it('DF-05: Exaktes Datum - Fällig am Wunschdatum liefert true', () => {
    const task = { dueDate: '2026-12-15', status: 'open' }
    const filter = { dueDateMode: 'exact', exactDate: '2026-12-15' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(true)
  })

  it('DF-06: Zeitraum (Range) - Invertierter Bereich (from nach to) wird automatisch korrigiert', () => {
    const task = { dueDate: '2026-12-05', status: 'open' }
    // from ist nach to – der Code swappt das intern automatisch!
    const filter = { dueDateMode: 'range', dateFrom: '2026-12-10', dateTo: '2026-12-01' }
    expect(matchesDueDateFilter(task, filter, today)).toBe(true)
  })
})