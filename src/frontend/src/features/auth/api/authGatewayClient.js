import { requestJson } from '../../../core/api/httpClient.js'
import { normalizeAuthProfile } from '../utils/authValidation.js'

const SESSION_STORAGE_KEY = 'taskhive.session'
let memorySession = null

function readStorage(key) {
  if (typeof localStorage === 'undefined') {
    return memorySession
  }
  return localStorage.getItem(key)
}

function writeStorage(key, value) {
  if (typeof localStorage === 'undefined') {
    memorySession = value
    return
  }
  localStorage.setItem(key, value)
}

function removeStorage(key) {
  if (typeof localStorage === 'undefined') {
    memorySession = null
    return
  }
  localStorage.removeItem(key)
}

export { normalizeAuthProfile }

export function readStoredSession() {
  const raw = readStorage(SESSION_STORAGE_KEY)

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

export function writeStoredSession(profile) {
  const normalized = normalizeAuthProfile(profile)
  writeStorage(SESSION_STORAGE_KEY, JSON.stringify(normalized))
  return normalized
}

export function clearStoredSession() {
  removeStorage(SESSION_STORAGE_KEY)
}

export function createAuthGatewayClient(apiGatewayUrl) {
  return {
    getCurrentSession() {
      return readStoredSession()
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

      return writeStoredSession(normalizeAuthProfile(response, requestBody))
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

      return writeStoredSession(normalizeAuthProfile(response, requestBody))
    },

    async logout() {
      const current = readStoredSession()
      clearStoredSession()

      if (current?.token) {
        try {
          await requestJson(apiGatewayUrl, '/auth/logout', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${current.token}`,
            },
          })
        } catch {
          // Lokale Abmeldung bleibt auch bei fehlendem Logout-Endpunkt erfolgreich
        }
      }
    },
  }
}
