import { requestJson } from '../../../core/api/httpClient.js'
import { normalizeAuthProfile } from '../utils/authValidation.js'

const API_SESSION_STORAGE_KEY = 'taskhive.api.session'
const memoryStore = new Map()

function readStorage(key) {
  if (typeof localStorage === 'undefined') {
    return memoryStore.get(key) ?? null
  }
  return localStorage.getItem(key)
}

function writeStorage(key, value) {
  if (typeof localStorage === 'undefined') {
    memoryStore.set(key, value)
    return
  }
  localStorage.setItem(key, value)
}

function removeStorage(key) {
  if (typeof localStorage === 'undefined') {
    memoryStore.delete(key)
    return
  }
  localStorage.removeItem(key)
}

export { normalizeAuthProfile }

export function readStoredSession(storageKey = API_SESSION_STORAGE_KEY) {
  const raw = readStorage(storageKey)

  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw)
    if (!parsed?.email && !parsed?.vorname) {
      return null
    }
    return normalizeAuthProfile(parsed)
  } catch {
    return null
  }
}

export function writeStoredSession(profile, storageKey = API_SESSION_STORAGE_KEY) {
  const normalized = normalizeAuthProfile(profile)
  writeStorage(storageKey, JSON.stringify(normalized))
  return normalized
}

export function clearStoredSession(storageKey = API_SESSION_STORAGE_KEY) {
  removeStorage(storageKey)
}

export function createAuthGatewayClient(apiGatewayUrl) {
  return {
    getCurrentSession() {
      return readStoredSession(API_SESSION_STORAGE_KEY)
    },

    async registerProfile(input) {
      const requestBody = {
        vorname: input.vorname.trim(),
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
      }

      const response = await requestJson(apiGatewayUrl, '/auth/register', {
        method: 'POST',
        body: requestBody,
      })

      return writeStoredSession(normalizeAuthProfile(response, requestBody), API_SESSION_STORAGE_KEY)
    },

    async login(credentials) {
      const requestBody = {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      }

      const response = await requestJson(apiGatewayUrl, '/auth/login', {
        method: 'POST',
        body: requestBody,
      })

      return writeStoredSession(normalizeAuthProfile(response, requestBody), API_SESSION_STORAGE_KEY)
    },

    async logout() {
      clearStoredSession(API_SESSION_STORAGE_KEY)
    },
  }
}
