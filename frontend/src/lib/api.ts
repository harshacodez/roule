/**
 * Minimal fetch-based API client (replaces axios for smaller bundle).
 */

export type ApiError = {
  response: { status: number; data?: unknown }
  message?: string
}

export function isApiError(err: unknown): err is ApiError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'response' in err &&
    typeof (err as ApiError).response?.status === 'number'
  )
}

async function handleResponse<T>(res: Response): Promise<T> {
  const text = await res.text()
  const data = text ? (JSON.parse(text) as T) : (undefined as T)
  if (!res.ok) {
    const error: ApiError = {
      response: { status: res.status, data },
      message: (data as { message?: string })?.message,
    }
    throw error
  }
  return data as T
}

export async function apiGet<T = unknown>(
  url: string,
  options?: { headers?: Record<string, string> }
): Promise<T> {
  const res = await fetch(url, {
    method: 'GET',
    headers: { ...options?.headers },
  })
  return handleResponse<T>(res)
}

function isBinaryBody(body: unknown): body is ArrayBuffer | Uint8Array | Blob {
  return (
    body instanceof ArrayBuffer ||
    (typeof Uint8Array !== 'undefined' && body instanceof Uint8Array) ||
    (typeof Blob !== 'undefined' && body instanceof Blob)
  )
}

export async function apiPost<T = unknown>(
  url: string,
  body?: unknown,
  options?: { headers?: Record<string, string> }
): Promise<T> {
  const isBinary = body !== undefined && isBinaryBody(body)
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...(isBinary ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
    body:
      body === undefined
        ? undefined
        : isBinary
          ? (body as BodyInit)
          : JSON.stringify(body),
  })
  return handleResponse<T>(res)
}

export async function apiPut<T = unknown>(
  url: string,
  body?: unknown,
  options?: { headers?: Record<string, string> }
): Promise<T> {
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  return handleResponse<T>(res)
}
