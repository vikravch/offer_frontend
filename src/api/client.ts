import {
  ApiError,
  type ApiErrorDetail,
  type ApiRequestOptions,
  type QueryParamValue,
} from './types'

export const DEFAULT_API_BASE_URL = '/api'
export const DEFAULT_API_TIMEOUT_MS = 10_000

export type FetchLike = (
  input: RequestInfo | URL,
  init?: RequestInit,
) => Promise<Response>

export interface ApiClientOptions {
  baseUrl?: string
  fetch?: FetchLike
  defaultHeaders?: HeadersInit
  timeoutMs?: number
}

export interface ApiClient {
  readonly baseUrl: string
  request<T>(path: string, options?: ApiRequestOptions): Promise<T>
  get<T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>): Promise<T>
  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ): Promise<T>
  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ): Promise<T>
  delete<T = void>(
    path: string,
    options?: Omit<ApiRequestOptions, 'method' | 'body'>,
  ): Promise<T>
}

export function resolveApiBaseUrl(explicitBaseUrl?: string): string {
  const configured = explicitBaseUrl ?? import.meta.env.VITE_API_BASE_URL
  const normalized = configured?.trim()
  if (!normalized) {
    return DEFAULT_API_BASE_URL
  }
  return normalized.replace(/\/+$/, '')
}

function buildRequestUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, QueryParamValue>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const combinedPath = `${baseUrl}${normalizedPath}`

  if (!query) {
    return combinedPath
  }

  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && String(value).length > 0) {
      params.set(key, String(value))
    }
  }

  const queryString = params.toString()
  if (!queryString) {
    return combinedPath
  }

  const separator = combinedPath.includes('?') ? '&' : '?'
  return `${combinedPath}${separator}${queryString}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseErrorDetails(raw: unknown): ApiErrorDetail[] {
  if (!Array.isArray(raw)) {
    return []
  }

  const details: ApiErrorDetail[] = []
  for (const entry of raw) {
    if (isRecord(entry) && typeof entry.message === 'string') {
      details.push(
        typeof entry.field === 'string'
          ? { field: entry.field, message: entry.message }
          : { message: entry.message },
      )
    }
  }
  return details
}

async function createHttpError(response: Response): Promise<ApiError> {
  const fallbackMessage = response.statusText
    ? `Request failed with status ${response.status} (${response.statusText}).`
    : `Request failed with status ${response.status}.`

  let text: string
  try {
    text = (await response.text()).trim()
  } catch {
    return new ApiError(fallbackMessage, { status: response.status })
  }

  if (!text) {
    return new ApiError(fallbackMessage, { status: response.status })
  }

  try {
    const parsed: unknown = JSON.parse(text)
    if (isRecord(parsed) && isRecord(parsed.error)) {
      const message =
        typeof parsed.error.message === 'string' && parsed.error.message.trim()
          ? parsed.error.message.trim()
          : fallbackMessage
      const details = parseErrorDetails(parsed.error.details)

      return new ApiError(message, {
        status: response.status,
        ...(typeof parsed.error.code === 'string' ? { code: parsed.error.code } : {}),
        ...(details.length > 0 ? { details } : {}),
        ...(typeof parsed.error.requestId === 'string'
          ? { requestId: parsed.error.requestId }
          : {}),
      })
    }

    if (isRecord(parsed) && typeof parsed.message === 'string' && parsed.message.trim()) {
      return new ApiError(parsed.message.trim(), { status: response.status })
    }
  } catch {
    return new ApiError(text, { status: response.status })
  }

  return new ApiError(fallbackMessage, { status: response.status })
}

function createAbortSignal(
  externalSignal: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal | undefined; cleanup: () => void; didTimeout: () => boolean } {
  if (timeoutMs <= 0) {
    return {
      signal: externalSignal,
      cleanup: () => {},
      didTimeout: () => false,
    }
  }

  const controller = new AbortController()
  let timedOut = false

  const timerId = setTimeout(() => {
    timedOut = true
    controller.abort(new DOMException('Request timed out.', 'TimeoutError'))
  }, timeoutMs)

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason)
  }

  if (externalSignal) {
    if (externalSignal.aborted) {
      onExternalAbort()
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timerId)
      externalSignal?.removeEventListener('abort', onExternalAbort)
    },
    didTimeout: () => timedOut,
  }
}

export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  const baseUrl = resolveApiBaseUrl(options.baseUrl)
  const fetchImpl: FetchLike =
    options.fetch ?? ((input, init) => globalThis.fetch(input, init))
  const defaultTimeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS

  async function request<T>(
    path: string,
    requestOptions: ApiRequestOptions = {},
  ): Promise<T> {
    const url = buildRequestUrl(baseUrl, path, requestOptions.query)
    const headers = new Headers(options.defaultHeaders)
    headers.set('Accept', 'application/json')

    if (requestOptions.headers) {
      const extraHeaders = new Headers(requestOptions.headers)
      extraHeaders.forEach((value, key) => {
        headers.set(key, value)
      })
    }

    const hasBody = requestOptions.body !== undefined
    if (hasBody && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    const timeoutMs = requestOptions.timeoutMs ?? defaultTimeoutMs
    const { signal, cleanup, didTimeout } = createAbortSignal(
      requestOptions.signal,
      timeoutMs,
    )

    let response: Response
    try {
      const init: RequestInit = {
        method: requestOptions.method ?? 'GET',
        headers,
      }
      if (hasBody) {
        init.body = JSON.stringify(requestOptions.body)
      }
      if (signal) {
        init.signal = signal
      }
      response = await fetchImpl(url, init)
    } catch (error) {
      if (didTimeout()) {
        throw new ApiError('The backend request timed out.', {
          status: 0,
          code: 'TIMEOUT',
          cause: error,
        })
      }
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error
      }
      throw new ApiError(
        'Could not reach the backend server. Check that it is running and reachable.',
        {
          status: 0,
          code: 'NETWORK_ERROR',
          cause: error,
        },
      )
    } finally {
      cleanup()
    }

    if (!response.ok) {
      throw await createHttpError(response)
    }

    if (response.status === 204) {
      return undefined as T
    }

    const rawText = await response.text()
    if (!rawText.trim()) {
      return undefined as T
    }

    try {
      return JSON.parse(rawText) as T
    } catch (error) {
      throw new ApiError('The backend returned an invalid JSON response.', {
        status: response.status,
        code: 'INVALID_RESPONSE',
        cause: error,
      })
    }
  }

  return {
    baseUrl,
    request,
    get(path, requestOptions) {
      return request(path, { ...requestOptions, method: 'GET' })
    },
    post(path, body, requestOptions) {
      return request(path, { ...requestOptions, method: 'POST', body })
    },
    patch(path, body, requestOptions) {
      return request(path, { ...requestOptions, method: 'PATCH', body })
    },
    delete(path, requestOptions) {
      return request(path, { ...requestOptions, method: 'DELETE' })
    },
  }
}
