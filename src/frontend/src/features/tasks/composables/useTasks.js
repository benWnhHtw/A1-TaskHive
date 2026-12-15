import { onMounted, ref } from 'vue'

import { apiGateway } from '@/core/api/apiGateway'

export function useTasks() {
  const tasks = ref([])
  const isLoading = ref(false)
  const errorMessage = ref('')

  async function loadTasks() {
    isLoading.value = true
    errorMessage.value = ''

    try {
      tasks.value = await apiGateway.tasks.listTasks()
    } catch {
      errorMessage.value =
        'Aufgaben konnten nicht vom Backend geladen werden. Prüfe, ob das Backend auf Port 8080 läuft.'
    } finally {
      isLoading.value = false
    }
  }

  async function createTask(input) {
    errorMessage.value = ''

    try {
      const createdTask = await apiGateway.tasks.createTask(input)
      tasks.value = [createdTask, ...tasks.value]
      return true
    } catch (error) {
      errorMessage.value =
        error?.message && !error.message.startsWith('API request failed')
          ? error.message
          : 'Aufgabe konnte nicht im Backend erstellt werden.'
      return false
    }
  }

  async function updateTaskStatus(taskId, status) {
    errorMessage.value = ''

    try {
      const updatedTask = await apiGateway.tasks.updateTask(taskId, { status })
      tasks.value = tasks.value.map((task) => {
        if (task.id !== taskId) {
          return task
        }

        const mergedPersonIds =
          Array.isArray(updatedTask.personIds) && updatedTask.personIds.length > 0
            ? updatedTask.personIds
            : task.personIds

        return {
          ...task,
          ...updatedTask,
          personId: updatedTask.personId ?? task.personId,
          personIds: mergedPersonIds,
          assigneeName: updatedTask.assigneeName || task.assigneeName,
        }
      })
      return true
    } catch {
      errorMessage.value = 'Aufgabenstatus konnte nicht aktualisiert werden.'
      return false
    }
  }

  function startTaskProgress(taskId) {
    return updateTaskStatus(taskId, 'in_progress')
  }

  function markTaskDone(taskId) {
    return updateTaskStatus(taskId, 'done')
  }

  onMounted(loadTasks)

  return {
    tasks,
    isLoading,
    errorMessage,
    loadTasks,
    createTask,
    updateTaskStatus,
    startTaskProgress,
    markTaskDone,
  }
}
