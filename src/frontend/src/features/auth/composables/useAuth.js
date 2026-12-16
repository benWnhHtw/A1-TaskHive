import { computed, ref } from 'vue'

import { apiGateway } from '@/core/api/apiGateway'
import {
  getInitialsFromProfile,
  isValidEmail,
  MIN_PASSWORD_LENGTH,
  validateLoginInput,
  validateRegistrationInput,
} from '@/features/auth/utils/authValidation'

export {
  getInitialsFromProfile,
  isValidEmail,
  MIN_PASSWORD_LENGTH,
  validateLoginInput,
  validateRegistrationInput,
}

export function useAuth(authGateway = apiGateway.auth) {
  const currentUser = ref(authGateway.getCurrentSession())
  const isSubmitting = ref(false)
  const authErrorMessage = ref('')
  const fieldErrors = ref({})

  const isAuthenticated = computed(() => Boolean(currentUser.value))

  function clearAuthErrors() {
    authErrorMessage.value = ''
    fieldErrors.value = {}
  }

  async function registerProfile(input) {
    clearAuthErrors()

    const validation = validateRegistrationInput(input)
    if (!validation.isValid) {
      fieldErrors.value = validation.fieldErrors
      return false
    }

    isSubmitting.value = true

    try {
      currentUser.value = await authGateway.registerProfile({
        vorname: input.vorname.trim(),
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      })
      return true
    } catch (error) {
      if (error?.status === 409) {
        authErrorMessage.value = 'Für diese E-Mail-Adresse existiert bereits ein Profil.'
      } else {
        authErrorMessage.value =
          error?.message && !error.message.startsWith('API request failed')
            ? error.message
            : 'Profil konnte nicht erstellt werden. Bitte prüfe die API-Verbindung.'
      }
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  async function login(credentials) {
    clearAuthErrors()

    const validation = validateLoginInput(credentials)
    if (!validation.isValid) {
      fieldErrors.value = validation.fieldErrors
      return false
    }

    isSubmitting.value = true

    try {
      currentUser.value = await authGateway.login({
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      })
      return true
    } catch (error) {
      if (error?.status === 401) {
        authErrorMessage.value = 'E-Mail-Adresse oder Passwort ist nicht korrekt.'
      } else {
        authErrorMessage.value =
          error?.message && !error.message.startsWith('API request failed')
            ? error.message
            : 'Anmeldung fehlgeschlagen. Bitte prüfe die API-Verbindung.'
      }
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  async function logout() {
    clearAuthErrors()
    await authGateway.logout()
    currentUser.value = null
  }

  return {
    currentUser,
    isAuthenticated,
    isSubmitting,
    authErrorMessage,
    fieldErrors,
    clearAuthErrors,
    registerProfile,
    login,
    logout,
  }
}
