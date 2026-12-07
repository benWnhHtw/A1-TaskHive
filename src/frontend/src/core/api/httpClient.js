export class HttpError extends Error {
  constructor(message, status, details = null) {
    super(message)
    this.status = status
    this.details = details
  }
}

export async function requestJson(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (!response.ok) {
    let errorDetails = null
    try {
      errorDetails = await response.json()
    } catch {
      errorDetails = null
    }

    const serverMessage =
      errorDetails?.fehler ?? errorDetails?.message ?? `API request failed: ${response.status}`

    throw new HttpError(serverMessage, response.status, errorDetails)
  }

  if (response.status === 204) {
    return undefined
  }

  return response.json()
}
