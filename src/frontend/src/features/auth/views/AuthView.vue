<template>
  <div class="auth-screen">
    <div class="auth-layout">
      <aside class="auth-brand-panel" aria-label="Über TaskHive">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="m12 4 7 4v8l-7 4-7-4V8z" />
            </svg>
          </div>
          <span>TaskHive</span>
        </div>

        <div class="auth-brand-copy">
          <span class="auth-eyebrow">WG-Organisation leicht gemacht</span>
          <h1>Gemeinsam den WG-Alltag im Griff behalten.</h1>
          <p>
            Erstelle dein persönliches Profil oder melde dich an, um Aufgaben zu planen, fair zu
            verteilen und jederzeit im Blick zu behalten.
          </p>
        </div>

        <ul class="auth-feature-list">
          <li>
            <span class="auth-feature-icon" aria-hidden="true">✓</span>
            <div>
              <strong>Klare Zuständigkeiten</strong>
              <span>Jede Aufgabe ist eindeutig Mitbewohnern und Deadlines zugeordnet.</span>
            </div>
          </li>
          <li>
            <span class="auth-feature-icon" aria-hidden="true">✓</span>
            <div>
              <strong>Schneller Überblick</strong>
              <span>Filtere nach Personen und Fälligkeitsdatum mit wenigen Klicks.</span>
            </div>
          </li>
          <li>
            <span class="auth-feature-icon" aria-hidden="true">✓</span>
            <div>
              <strong>Entspanntes Zusammenleben</strong>
              <span>Erledigte Aufgaben und offene To-Dos sind für alle Mitbewohner transparent sichtbar.</span>
            </div>
          </li>
        </ul>
      </aside>

      <main class="auth-card-panel">
        <section class="auth-card" :aria-labelledby="headingId">
          <div class="auth-tabs" role="tablist" aria-label="Anmeldung oder Profilerstellung">
            <button
              id="auth-tab-login"
              type="button"
              role="tab"
              class="auth-tab"
              :class="{ 'auth-tab-active': mode === 'login' }"
              :aria-selected="mode === 'login'"
              @click="switchMode('login')"
            >
              Anmelden
            </button>
            <button
              id="auth-tab-register"
              type="button"
              role="tab"
              class="auth-tab"
              :class="{ 'auth-tab-active': mode === 'register' }"
              :aria-selected="mode === 'register'"
              @click="switchMode('register')"
            >
              Profil erstellen
            </button>
          </div>

          <header class="auth-card-header">
            <div>
              <h2 :id="headingId">
                {{ mode === 'login' ? 'Willkommen zurück' : 'Neues Profil erstellen' }}
              </h2>
              <p>
                {{
                  mode === 'login'
                    ? 'Melde dich mit deiner E-Mail-Adresse und deinem Passwort an.'
                    : 'Lege dein TaskHive-Profil an, um deiner WG beizutreten.'
                }}
              </p>
            </div>

            <div
              v-if="mode === 'register'"
              class="avatar avatar-yellow auth-preview-avatar"
              :title="previewFullName || 'Profil-Vorschau'"
              aria-hidden="true"
            >
              {{ previewInitials }}
            </div>
          </header>

          <p v-if="errorMessage" class="error auth-alert" role="alert">
            {{ errorMessage }}
          </p>

          <form
            v-if="mode === 'login'"
            class="auth-form"
            novalidate
            @submit.prevent="submitLogin"
          >
            <label class="field">
              <span>E-Mail-Adresse</span>
              <input
                v-model.trim="loginForm.email"
                type="email"
                autocomplete="email"
                placeholder="name@beispiel.de"
                :aria-invalid="Boolean(fieldErrors.email)"
                required
              />
              <small v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</small>
            </label>

            <label class="field">
              <span>Passwort</span>
              <div class="password-input-wrap">
                <input
                  v-model="loginForm.password"
                  :type="showLoginPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Dein Passwort"
                  :aria-invalid="Boolean(fieldErrors.password)"
                  required
                />
                <button
                  type="button"
                  class="password-toggle"
                  :aria-label="showLoginPassword ? 'Passwort verbergen' : 'Passwort anzeigen'"
                  @click="showLoginPassword = !showLoginPassword"
                >
                  {{ showLoginPassword ? 'Verbergen' : 'Anzeigen' }}
                </button>
              </div>
              <small v-if="fieldErrors.password" class="field-error">
                {{ fieldErrors.password }}
              </small>
            </label>

            <button type="submit" class="primary-action auth-submit" :disabled="isSubmitting">
              {{ isSubmitting ? 'Anmeldung läuft...' : 'Anmelden' }}
            </button>

            <p class="auth-switch-hint">
              Noch kein Konto?
              <button type="button" class="auth-inline-link" @click="switchMode('register')">
                Jetzt Profil erstellen
              </button>
            </p>
          </form>

          <form v-else class="auth-form" novalidate @submit.prevent="submitRegistration">
            <div class="form-grid auth-name-grid">
              <label class="field">
                <span>Vorname</span>
                <input
                  v-model.trim="registerForm.vorname"
                  type="text"
                  autocomplete="given-name"
                  placeholder="z. B. Lena"
                  :aria-invalid="Boolean(fieldErrors.vorname)"
                  required
                />
                <small v-if="fieldErrors.vorname" class="field-error">
                  {{ fieldErrors.vorname }}
                </small>
              </label>

              <label class="field">
                <span>Nachname</span>
                <input
                  v-model.trim="registerForm.name"
                  type="text"
                  autocomplete="family-name"
                  placeholder="z. B. Weber"
                  :aria-invalid="Boolean(fieldErrors.name)"
                  required
                />
                <small v-if="fieldErrors.name" class="field-error">
                  {{ fieldErrors.name }}
                </small>
              </label>
            </div>

            <label class="field">
              <span>E-Mail-Adresse</span>
              <input
                v-model.trim="registerForm.email"
                type="email"
                autocomplete="email"
                placeholder="lena.weber@beispiel.de"
                :aria-invalid="Boolean(fieldErrors.email)"
                required
              />
              <small v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</small>
            </label>

            <label class="field">
              <span>Passwort</span>
              <div class="password-input-wrap">
                <input
                  v-model="registerForm.password"
                  :type="showRegisterPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  :placeholder="`Mindestens ${MIN_PASSWORD_LENGTH} Zeichen`"
                  :aria-invalid="Boolean(fieldErrors.password)"
                  required
                />
                <button
                  type="button"
                  class="password-toggle"
                  :aria-label="showRegisterPassword ? 'Passwort verbergen' : 'Passwort anzeigen'"
                  @click="showRegisterPassword = !showRegisterPassword"
                >
                  {{ showRegisterPassword ? 'Verbergen' : 'Anzeigen' }}
                </button>
              </div>
              <small v-if="fieldErrors.password" class="field-error">
                {{ fieldErrors.password }}
              </small>
              <small v-else class="field-hint">
                Mindestens {{ MIN_PASSWORD_LENGTH }} Zeichen.
              </small>
            </label>

            <label class="field">
              <span>Passwort bestätigen</span>
              <input
                v-model="registerForm.passwordConfirm"
                :type="showRegisterPassword ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Passwort wiederholen"
                :aria-invalid="Boolean(fieldErrors.passwordConfirm)"
                required
              />
              <small v-if="fieldErrors.passwordConfirm" class="field-error">
                {{ fieldErrors.passwordConfirm }}
              </small>
            </label>

            <button type="submit" class="primary-action auth-submit" :disabled="isSubmitting">
              {{ isSubmitting ? 'Profil wird erstellt...' : 'Profil erstellen' }}
            </button>

            <p class="auth-switch-hint">
              Bereits registriert?
              <button type="button" class="auth-inline-link" @click="switchMode('login')">
                Hier anmelden
              </button>
            </p>
          </form>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'

import { getInitialsFromProfile, MIN_PASSWORD_LENGTH } from '@/features/auth/composables/useAuth'

defineProps({
  isSubmitting: {
    type: Boolean,
    default: false,
  },
  errorMessage: {
    type: String,
    default: '',
  },
  fieldErrors: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['login', 'register', 'mode-change'])

const mode = ref('register')
const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)

const headingId = computed(() =>
  mode.value === 'login' ? 'auth-heading-login' : 'auth-heading-register',
)

const loginForm = reactive({
  email: '',
  password: '',
})

const registerForm = reactive({
  vorname: '',
  name: '',
  email: '',
  password: '',
  passwordConfirm: '',
})

const previewFullName = computed(() =>
  `${registerForm.vorname} ${registerForm.name}`.trim(),
)

const previewInitials = computed(() =>
  getInitialsFromProfile({
    vorname: registerForm.vorname,
    name: registerForm.name,
    email: registerForm.email,
  }),
)

function switchMode(nextMode) {
  if (mode.value === nextMode) {
    return
  }

  mode.value = nextMode
  emit('mode-change', nextMode)
}

function submitLogin() {
  emit('login', {
    email: loginForm.email,
    password: loginForm.password,
  })
}

function submitRegistration() {
  emit('register', {
    vorname: registerForm.vorname,
    name: registerForm.name,
    email: registerForm.email,
    password: registerForm.password,
    passwordConfirm: registerForm.passwordConfirm,
  })
}
</script>
