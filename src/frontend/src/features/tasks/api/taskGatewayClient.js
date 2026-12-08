import { requestJson } from '@/core/api/httpClient'

const statusToFrontend = {
    OFFEN: 'open',
    IN_BEARBEITUNG: 'in_progress',
    ERLEDIGT: 'done',
}

function normalizeTask(task, fallback = {}) {
  const assignedPerson = task.person ?? task.assignee
  const rawPersonIds = Array.isArray(task.personIds)
    ? task.personIds.map((id) => Number(id)).filter((id) => !Number.isNaN(id))
    : []
  const primaryPersonId =
    task.personId ?? assignedPerson?.id ?? rawPersonIds[0] ?? fallback.personId
  const personIds =
    rawPersonIds.length > 0
      ? rawPersonIds
      : primaryPersonId != null
        ? [Number(primaryPersonId)]
        : []

  return {
    id: task.id,
    title: task.title ?? task.titel,
    description: task.description ?? task.beschreibung ?? fallback.description ?? '',
    dueDate: task.dueDate ?? task.faelligkeitsdatum,
    status: statusToFrontend[task.status],
    personId: primaryPersonId,
    personIds,
    assigneeName:
      task.assigneeName ??
      (assignedPerson ? `${assignedPerson.vorname} ${assignedPerson.name}` : fallback.assigneeName),
  }
}

export function createTaskGatewayClient(apiGatewayUrl) {
  return {
    async listTasks() {
      const tasks = await requestJson(apiGatewayUrl, '/aufgabe')
      return tasks.map((task) => normalizeTask(task))
    },

    async createTask(input) {
      const createdTask = await requestJson(apiGatewayUrl, '/aufgabe', {
        method: 'POST',
        body: {
          titel: input.title,
          beschreibung: input.description ?? '',
          faelligkeitsdatum: input.dueDate,
          status: 'OFFEN',
          personId: input.personId,
        },
      })

      return normalizeTask(createdTask, input)
    },

    async updateTask(id, input) {
      const updatedTask = await requestJson(apiGatewayUrl, `/task/${id}`, {
        method: 'PATCH',
        body: input,
      })

      return normalizeTask(updatedTask)
    },
  }
}
