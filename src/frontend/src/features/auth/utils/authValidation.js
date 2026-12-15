const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 72
export const MAX_TEXT_LENGTH = 255

export function isValidEmail(email = '') {
  const trimmed = String(email).trim()
  return trimmed.length <= MAX_TEXT_LENGTH && EMAIL_PATTERN.test(trimmed)
}

export function normalizeAuthProfile(payload = {}, fallback = {}) {
  const userSource = payload.user ?? payload.profile ?? payload.person ?? payload

  return {
    id: userSource.id != null ? Number(userSource.id) : (fallback.id ?? null),
    vorname: String(userSource.vorname ?? userSource.firstName ?? fallback.vorname ?? '').trim(),
    name: String(userSource.name ?? userSource.lastName ?? fallback.name ?? '').trim(),
    email: String(userSource.email ?? fallback.email ?? '')
      .trim()
      .toLowerCase(),
    role: userSource.role ?? fallback.role ?? 'Mitglied',
    token: payload.token ?? payload.accessToken ?? fallback.token ?? null,
  }
}

export function validateRegistrationInput(input = {}) {
  const fieldErrors = {}
  const vorname = String(input.vorname ?? '').trim()
  const name = String(input.name ?? '').trim()
  const email = String(input.email ?? '').trim()
  const password = String(input.password ?? '')
  const passwordConfirm =
    input.passwordConfirm !== undefined ? String(input.passwordConfirm) : password

  if (vorname.length < 2) {
    fieldErrors.vorname = 'Bitte gib deinen Vornamen ein (mind. 2 Zeichen).'
  } else if (vorname.length > MAX_TEXT_LENGTH) {
    fieldErrors.vorname = `Der Vorname darf maximal ${MAX_TEXT_LENGTH} Zeichen lang sein.`
  }

  if (name.length < 2) {
    fieldErrors.name = 'Bitte gib deinen Nachnamen ein (mind. 2 Zeichen).'
  } else if (name.length > MAX_TEXT_LENGTH) {
    fieldErrors.name = `Der Nachname darf maximal ${MAX_TEXT_LENGTH} Zeichen lang sein.`
  }

  if (!email) {
    fieldErrors.email = 'Bitte gib eine E-Mail-Adresse ein.'
  } else if (!isValidEmail(email)) {
    fieldErrors.email = 'Bitte gib eine gültige E-Mail-Adresse ein.'
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    fieldErrors.password = `Das Passwort muss mindestens ${MIN_PASSWORD_LENGTH} Zeichen lang sein.`
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    fieldErrors.password = `Das Passwort darf maximal ${MAX_PASSWORD_LENGTH} Zeichen lang sein.`
  }

  if (input.passwordConfirm !== undefined && passwordConfirm !== password) {
    fieldErrors.passwordConfirm = 'Die Passwörter stimmen nicht überein.'
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  }
}

export function validateLoginInput(input = {}) {
  const fieldErrors = {}
  const email = String(input.email ?? '').trim()
  const password = String(input.password ?? '')

  if (!email) {
    fieldErrors.email = 'Bitte gib deine E-Mail-Adresse ein.'
  } else if (!isValidEmail(email)) {
    fieldErrors.email = 'Bitte gib eine gültige E-Mail-Adresse ein.'
  }

  if (!password) {
    fieldErrors.password = 'Bitte gib dein Passwort ein.'
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  }
}

export function getInitialsFromProfile(profile) {
  if (!profile) {
    return 'TH'
  }

  const initials = `${profile.vorname?.[0] ?? ''}${profile.name?.[0] ?? ''}`.toUpperCase()
  return initials || (profile.email?.[0]?.toUpperCase() ?? 'TH')
}
