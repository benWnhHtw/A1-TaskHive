const PERSONS_STORAGE_KEY = 'taskhive.persons'

const seedPersons = [
  { id: 1, name: 'Mustermann', vorname: 'Mira' },
  { id: 2, name: 'Becker', vorname: 'Jonas' },
  { id: 3, name: 'Schulz', vorname: 'Lea' },
]

let memoryPersons = null

function readPersons() {
  if (typeof localStorage === 'undefined') {
    if (!memoryPersons) {
      memoryPersons = [...seedPersons]
    }
    return memoryPersons
  }

  const stored = localStorage.getItem(PERSONS_STORAGE_KEY)

  if (!stored) {
    localStorage.setItem(PERSONS_STORAGE_KEY, JSON.stringify(seedPersons))
    return [...seedPersons]
  }

  try {
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...seedPersons]
  } catch {
    return [...seedPersons]
  }
}

function writePersons(persons) {
  if (typeof localStorage === 'undefined') {
    memoryPersons = [...persons]
    return
  }

  localStorage.setItem(PERSONS_STORAGE_KEY, JSON.stringify(persons))
}

function waitForMockLatency() {
  if (typeof window === 'undefined') {
    return Promise.resolve()
  }
  return new Promise((resolve) => window.setTimeout(resolve, 250))
}

export function findMockPerson(personId) {
  return readPersons().find((person) => person.id === Number(personId))
}

export function findMockPersonByName(assigneeName = '') {
  const normalized = String(assigneeName).trim().toLowerCase()

  if (!normalized) {
    return undefined
  }

  return readPersons().find((person) => {
    const fullName = `${person.vorname} ${person.name}`.toLowerCase()
    return normalized === fullName || normalized === person.vorname.toLowerCase()
  })
}

export function ensureMockPerson({ vorname, name }) {
  const trimmedFirstName = String(vorname ?? '').trim()
  const trimmedLastName = String(name ?? '').trim()

  if (!trimmedFirstName || !trimmedLastName) {
    return null
  }

  const persons = readPersons()
  const existing = persons.find(
    (person) =>
      person.vorname.toLowerCase() === trimmedFirstName.toLowerCase() &&
      person.name.toLowerCase() === trimmedLastName.toLowerCase(),
  )

  if (existing) {
    return existing
  }

  const nextId = persons.reduce((maxId, person) => Math.max(maxId, Number(person.id) || 0), 0) + 1
  const createdPerson = {
    id: nextId,
    vorname: trimmedFirstName,
    name: trimmedLastName,
  }

  writePersons([...persons, createdPerson])
  return createdPerson
}

export function createMockPersonGateway() {
  return {
    async listPersons() {
      await waitForMockLatency()
      return readPersons()
    },
  }
}
