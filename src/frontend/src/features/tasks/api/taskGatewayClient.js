import { requestJson } from '../../../core/api/httpClient.js'

export const STATUS_TO_FRONTEND = {
  OFFEN: 'open',
  IN_BEARBEITUNG: 'in_progress',
  ERLEDIGT: 'done',
  open: 'open',
  in_progress: 'in_progress',
  done: 'done',
}

export const STATUS_TO_BACKEND = {
  open: 'OFFEN',
  in_progress: 'IN_BEARBEITUNG',
  done: 'ERLEDIGT',
  OFFEN: 'OFFEN',
  IN_BEARBEITUNG: 'IN_BEARBEITUNG',
  ERLEDIGT: 'ERLEDIGT',
}

function collectPersonIds(source = {}) {
  const ids = []

  if (Array.isArray(source.personIds)) {
    ids.push(...source.personIds)
  }

  if (source.personId != null && source.personId !== '') {
    ids.push(source.personId)
  }

  return [...new Set(ids.map((id) => Number(id)).filter((id) => !Number.isNaN(id) && id > 0))]
}

export function normalizeTask(task = {}, fallback = {}) {
  const assignedPerson = task.person ?? task.assignee
  const backendPersonIds = collectPersonIds(task)
  const fallbackPersonIds = collectPersonIds(fallback)
  const personIds = backendPersonIds.length > 0 ? backendPersonIds : fallbackPersonIds
  const primaryPersonId = assignedPerson?.id != null ? Number(assignedPerson.id) : personIds[0]

  return {
    id: task.id,
    title: task.title ?? task.titel ?? fallback.title ?? '',
    description: task.description ?? task.beschreibung ?? fallback.description ?? '',
    dueDate: task.dueDate ?? task.faelligkeitsdatum ?? fallback.dueDate ?? '',
    status: STATUS_TO_FRONTEND[task.status] ?? 'open',
    personId: primaryPersonId ?? null,
    personIds,
    assigneeName:
      task.assigneeName ??
      (assignedPerson
        ? `${assignedPerson.vorname} ${assignedPerson.name}`.trim()
        : (fallback.assigneeName ?? '')),
  }
}

export function createTaskGatewayClient(apiGatewayUrl) {
  return {
    async listTasks() {
      const tasks = await requestJson(apiGatewayUrl, '/aufgabe')
      return (Array.isArray(tasks) ? tasks : []).map((task) => normalizeTask(task))
    },

    async createTask(input) {
      const requestedPersonIds = collectPersonIds(input)

      const createdTask = await requestJson(apiGatewayUrl, '/aufgabe', {
        method: 'POST',
        body: {
          titel: String(input.title ?? '').trim(),
          beschreibung: input.description ?? '',
          faelligkeitsdatum: input.dueDate,
          status: 'OFFEN',
          personIds: requestedPersonIds,
        },
      })

      const returnedPersonIds = collectPersonIds(createdTask)
      const missingPersonIds = requestedPersonIds.filter((id) => !returnedPersonIds.includes(id))

      if (createdTask?.id != null && missingPersonIds.length > 0) {
        await Promise.all(
          missingPersonIds.map((personId) =>
            requestJson(apiGatewayUrl, `/person/${personId}/aufgabe/${createdTask.id}`, {
              method: 'POST',
            }),
          ),
        )
      }

      return normalizeTask(
        {
          ...createdTask,
          personIds: requestedPersonIds.length > 0 ? requestedPersonIds : returnedPersonIds,
        },
        input,
      )
    },

    async updateTask(id, input) {
      const requestedStatus = typeof input === 'string' ? input : input?.status
      const backendStatus = STATUS_TO_BACKEND[requestedStatus] ?? 'OFFEN'

      const updatedTask = await requestJson(apiGatewayUrl, `/aufgabe/${id}/status`, {
        method: 'PATCH',
        body: backendStatus,
      })

      return normalizeTask(updatedTask)
    },
  }
}
