import { requestJson } from '../../../core/api/httpClient.js'

export function normalizePerson(person = {}) {
  return {
    id: person.id != null ? Number(person.id) : null,
    vorname: String(person.vorname ?? '').trim(),
    name: String(person.name ?? '').trim(),
    erreichbarkeit: person.erreichbarkeit ?? true,
    age: person.age ?? null,
    zimmerId: person.zimmerId ?? null,
    aufgabeIds: Array.isArray(person.aufgabeIds)
      ? person.aufgabeIds.map((id) => Number(id)).filter((id) => !Number.isNaN(id))
      : [],
  }
}

export function createPersonGatewayClient(apiGatewayUrl) {
  return {
    async listPersons() {
      const persons = await requestJson(apiGatewayUrl, '/person')
      return (Array.isArray(persons) ? persons : []).map((person) => normalizePerson(person))
    },

    async getPersonById(id) {
      const person = await requestJson(apiGatewayUrl, `/person/${id}`)
      return person ? normalizePerson(person) : null
    },

    async createPerson(input) {
      const created = await requestJson(apiGatewayUrl, '/person', {
        method: 'POST',
        body: {
          vorname: String(input.vorname ?? '').trim(),
          name: String(input.name ?? '').trim(),
          erreichbarkeit: input.erreichbarkeit ?? true,
          age: Number(input.age ?? 20),
          zimmerId: Number(input.zimmerId ?? 1),
        },
      })
      return normalizePerson(created)
    },

    async assignTaskToPerson(personId, aufgabeId) {
      const updated = await requestJson(
        apiGatewayUrl,
        `/person/${Number(personId)}/aufgabe/${Number(aufgabeId)}`,
        {
          method: 'POST',
        },
      )
      return normalizePerson(updated)
    },
  }
}
