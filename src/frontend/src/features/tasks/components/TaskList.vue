<template>
  <section class="task-board" aria-label="Aufgabenliste">
    <div class="board-column">
      <div class="column-heading">
        <span><i class="status-dot status-open"></i>Offen</span>
        <strong>{{ openTasks.length }}</strong>
      </div>

      <p v-if="openTasks.length === 0" class="empty-column">Keine offenen Aufgaben.</p>

      <article v-for="task in openTasks" :key="task.id" class="task-card">
        <span class="task-icon" aria-hidden="true">✦</span>
        <h3>{{ task.title }}</h3>
        <p v-if="task.description" class="task-description">{{ task.description }}</p>
        <div class="task-meta">
          <span class="task-status task-status-open">Offen</span>
          <span>◷ {{ formatIsoDateDe(task.dueDate) }}</span>
        </div>
        <div class="task-footer">
          <span class="assignee-chip">{{ getInitials(task.assigneeName) }}</span>
          <span>{{ task.assigneeName || 'Nicht zugewiesen' }}</span>
        </div>
        <div class="task-card-actions">
          <button
            type="button"
            class="task-secondary-button"
            @click="$emit('startProgress', task.id)"
          >
            Starten
          </button>
          <button type="button" @click="$emit('markDone', task.id)">Erledigen</button>
        </div>
      </article>
    </div>

    <div class="board-column">
      <div class="column-heading">
        <span><i class="status-dot status-progress"></i>In Bearbeitung</span>
        <strong>{{ inProgressTasks.length }}</strong>
      </div>

      <p v-if="inProgressTasks.length === 0" class="empty-column">
        Noch keine Aufgaben in Bearbeitung.
      </p>

      <article v-for="task in inProgressTasks" :key="task.id" class="task-card">
        <span class="task-icon" aria-hidden="true">◐</span>
        <h3>{{ task.title }}</h3>
        <p v-if="task.description" class="task-description">{{ task.description }}</p>
        <div class="task-meta">
          <span class="task-status task-status-progress">In Bearbeitung</span>
          <span>◷ {{ formatIsoDateDe(task.dueDate) }}</span>
        </div>
        <div class="task-footer">
          <span class="assignee-chip">{{ getInitials(task.assigneeName) }}</span>
          <span>{{ task.assigneeName || 'Nicht zugewiesen' }}</span>
        </div>
        <button type="button" @click="$emit('markDone', task.id)">Erledigen</button>
      </article>
    </div>

    <div class="board-column">
      <div class="column-heading">
        <span><i class="status-dot status-done"></i>Erledigt</span>
        <strong>{{ doneTasks.length }}</strong>
      </div>

      <p v-if="doneTasks.length === 0" class="empty-column">Keine erledigten Aufgaben.</p>

      <article v-for="task in doneTasks" :key="task.id" class="task-card task-card-done">
        <span class="task-icon" aria-hidden="true">◎</span>
        <h3>{{ task.title }}</h3>
        <p v-if="task.description" class="task-description">{{ task.description }}</p>
        <div class="task-meta">
          <span class="task-status task-status-done">Erledigt</span>
          <span>◷ {{ formatIsoDateDe(task.dueDate) }}</span>
        </div>
        <div class="task-footer">
          <span class="assignee-chip">{{ getInitials(task.assigneeName) }}</span>
          <span>{{ task.assigneeName || 'Nicht zugewiesen' }}</span>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

import { formatIsoDateDe } from '@/features/tasks/composables/useTaskFilter'

const props = defineProps({
  tasks: {
    type: Array,
    required: true,
  },
})

defineEmits(['startProgress', 'markDone'])

const openTasks = computed(() => props.tasks.filter((task) => task.status === 'open'))
const inProgressTasks = computed(() =>
  props.tasks.filter((task) => task.status === 'in_progress'),
)
const doneTasks = computed(() => props.tasks.filter((task) => task.status === 'done'))

function getInitials(name = '') {
  const cleaned = String(name).trim()
  if (!cleaned || cleaned === 'Nicht zugewiesen') {
    return '–'
  }

  return cleaned
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
</script>
