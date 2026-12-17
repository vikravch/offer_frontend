export interface ApiErrorDetail {
  field?: string
  message: string
}

export interface ApiErrorEnvelope {
  error: {
    code?: string
    message: string
    details?: ApiErrorDetail[]
    requestId?: string
  }
}

export interface ApiResourceEnvelope<T> {
  data: T
}

export interface ApiCollectionEnvelope<T> {
  data: T[]
  meta?: {
    page?: number
    pageSize?: number
    total?: number
  }
}

export type QueryParamValue = string | number | boolean | null | undefined

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  headers?: HeadersInit
  query?: Record<string, QueryParamValue>
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
}

export interface ApiErrorOptions {
  status: number
  code?: string
  details?: ApiErrorDetail[]
  requestId?: string
  cause?: unknown
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: ApiErrorDetail[]
  readonly requestId: string | null

  constructor(message: string, options: ApiErrorOptions) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined)
    this.name = 'ApiError'
    this.status = options.status
    this.code = options.code ?? defaultCodeForStatus(options.status)
    this.details = options.details ?? []
    this.requestId = options.requestId ?? null
  }
}

function defaultCodeForStatus(status: number): string {
  switch (status) {
    case 400:
    case 422:
      return 'VALIDATION_ERROR'
    case 401:
      return 'UNAUTHORIZED'
    case 403:
      return 'FORBIDDEN'
    case 404:
      return 'NOT_FOUND'
    case 409:
      return 'CONFLICT'
    case 429:
      return 'RATE_LIMITED'
    case 0:
      return 'NETWORK_ERROR'
    default:
      return status >= 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR'
  }
}
