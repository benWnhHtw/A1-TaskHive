import { HttpError } from '../core/api/httpClient.js'
import {
  clearStoredSession,
  readStoredSession,
  writeStoredSession,
} from '../features/auth/api/authGatewayClient.js'
import { ensureMockPerson } from './personGatewayMock.js'

const ACCOUNTS_STORAGE_KEY = 'taskhive.accounts'
const MOCK_SESSION_STORAGE_KEY = 'taskhive.mock.session'

const seedAccounts = [
  {
    id: 100,
    vorname: 'Alex',
    name: 'Schneider',
    email: 'alex@taskhive.de',
    password: 'taskhive123',
    role: 'Administrator',
  },
  {
    id: 1,
    vorname: 'Mira',
    name: 'Mustermann',
    email: 'mira@taskhive.de',
    password: 'taskhive123',
    role: 'Mitglied',
  },
]

let memoryAccounts = null

function readAccounts() {
  if (typeof localStorage === 'undefined') {
    if (!memoryAccounts) {
      memoryAccounts = [...seedAccounts]
    }
    return memoryAccounts
  }

  const stored = localStorage.getItem(ACCOUNTS_STORAGE_KEY)

  if (!stored) {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(seedAccounts))
    return [...seedAccounts]
  }

  try {
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...seedAccounts]
  } catch {
    return [...seedAccounts]
  }
}

function writeAccounts(accounts) {
  if (typeof localStorage === 'undefined') {
    memoryAccounts = [...accounts]
    return
  }

  localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts))
}

function waitForMockLatency() {
  if (typeof window === 'undefined') {
    return Promise.resolve()
  }
  return new Promise((resolve) => window.setTimeout(resolve, 250))
}

export function createMockAuthGateway() {
  return {
    getCurrentSession() {
      return readStoredSession(MOCK_SESSION_STORAGE_KEY)
    },

    async registerProfile(input) {
      await waitForMockLatency()

      const normalizedEmail = String(input.email ?? '')
        .trim()
        .toLowerCase()
      const trimmedVorname = String(input.vorname ?? '').trim()
      const trimmedName = String(input.name ?? '').trim()

      const accounts = readAccounts()
      const emailExists = accounts.some((account) => account.email.toLowerCase() === normalizedEmail)

      if (emailExists) {
        throw new HttpError('Für diese E-Mail-Adresse existiert bereits ein Profil.', 409)
      }

      const linkedPerson = ensureMockPerson({
        vorname: trimmedVorname,
        name: trimmedName,
      })

      const createdAccount = {
        id: linkedPerson?.id ?? Date.now(),
        vorname: trimmedVorname,
        name: trimmedName,
        email: normalizedEmail,
        password: input.password,
        role: 'Mitglied',
      }

      writeAccounts([...accounts, createdAccount])

      return writeStoredSession(
        {
          id: createdAccount.id,
          vorname: createdAccount.vorname,
          name: createdAccount.name,
          email: createdAccount.email,
          role: createdAccount.role,
        },
        MOCK_SESSION_STORAGE_KEY,
      )
    },

    async login(credentials) {
      await waitForMockLatency()

      const normalizedEmail = String(credentials.email ?? '')
        .trim()
        .toLowerCase()
      const accounts = readAccounts()
      const matchedAccount = accounts.find(
        (account) =>
          account.email.toLowerCase() === normalizedEmail &&
          account.password === credentials.password,
      )

      if (!matchedAccount) {
        throw new HttpError('E-Mail-Adresse oder Passwort ist nicht korrekt.', 401)
      }

      return writeStoredSession(
        {
          id: matchedAccount.id,
          vorname: matchedAccount.vorname,
          name: matchedAccount.name,
          email: matchedAccount.email,
          role: matchedAccount.role ?? 'Mitglied',
        },
        MOCK_SESSION_STORAGE_KEY,
      )
    },

    async logout() {
      await waitForMockLatency()
      clearStoredSession(MOCK_SESSION_STORAGE_KEY)
    },
  }
}
