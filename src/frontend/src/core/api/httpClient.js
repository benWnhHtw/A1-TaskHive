export class HttpError extends Error {
  constructor(message, status, details = null) {
    super(message)
    this.status = status
    this.details = details
  }
}

export async function requestJson(baseUrl, path, options = {}) {
  let response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new HttpError(
      'Backend ist nicht erreichbar. Bitte prüfe, ob der Backend-Server auf Port 8080 läuft.',
      0,
    )
  }

  const rawText =
    typeof response.text === 'function'
      ? await response.text()
      : typeof response.json === 'function'
        ? JSON.stringify(await response.json())
        : ''

  let parsedBody = null

  if (rawText) {
    try {
      parsedBody = JSON.parse(rawText)
    } catch {
      parsedBody = null
    }
  }

  if (!response.ok) {
    const validationError = parsedBody?.errors?.[0]?.defaultMessage
    const serverMessage =
      parsedBody?.fehler ??
      validationError ??
      parsedBody?.detail ??
      parsedBody?.message ??
      (response.status >= 500 && !parsedBody
        ? 'Backend auf Port 8080 antwortet nicht. Prüfe, ob das Spring-Boot-Backend gestartet ist.'
        : `API request failed: ${response.status}`)

    throw new HttpError(serverMessage, response.status, parsedBody)
  }

  if (response.status === 204 || !rawText) {
    return undefined
  }

  return parsedBody
}
