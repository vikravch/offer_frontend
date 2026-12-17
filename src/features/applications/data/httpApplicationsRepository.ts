import {
  ApiError,
  createApiClient,
  type ApiClient,
  type FetchLike,
  type QueryParamValue,
} from '../../../api'
import {
  filterApplications,
  type ApplicationsRepository,
} from '../domain'
import {
  mapApplicationDtoToModel,
  type ApplicationFilters,
  type JobApplicationDto,
} from '../domain/model'
import {
  ApplicationNotFoundError,
  parseApplicationDto,
  parseApplicationDtos,
} from './mockApplicationsDataSource'

export const DEFAULT_APPLICATIONS_ENDPOINT_PATH = '/applications'

export interface HttpApplicationsRepositoryOptions {
  apiClient?: ApiClient
  baseUrl?: string
  fetch?: FetchLike
  endpointPath?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function unwrapCollectionPayload(payload: unknown): JobApplicationDto[] {
  if (Array.isArray(payload)) {
    return parseApplicationDtos(payload)
  }

  if (isRecord(payload) && Array.isArray(payload.data)) {
    return parseApplicationDtos(payload.data)
  }

  throw new Error(
    'Invalid applications API response: expected an array or { data: [...] } envelope.',
  )
}

function unwrapSinglePayload(
  payload: unknown,
  expectedId?: string,
): JobApplicationDto {
  if (Array.isArray(payload) && expectedId !== undefined) {
    const dtos = parseApplicationDtos(payload)
    const match = dtos.find((dto) => dto.id === expectedId)
    if (!match) {
      throw new ApplicationNotFoundError(expectedId)
    }
    return match
  }

  if (isRecord(payload) && 'data' in payload && isRecord(payload.data)) {
    return parseApplicationDto(payload.data)
  }

  return parseApplicationDto(payload)
}

function buildListQuery(
  filters?: Partial<ApplicationFilters>,
): Record<string, QueryParamValue> | undefined {
  if (!filters) {
    return undefined
  }

  const query: Record<string, QueryParamValue> = {}
  if (filters.status && filters.status !== 'all') {
    query.status = filters.status
  }
  const normalizedSearch = filters.query?.trim()
  if (normalizedSearch) {
    query.query = normalizedSearch
  }

  return Object.keys(query).length > 0 ? query : undefined
}

export function createHttpApplicationsRepository(
  options: HttpApplicationsRepositoryOptions = {},
): ApplicationsRepository {
  const apiClient =
    options.apiClient ??
    createApiClient({
      ...(options.baseUrl !== undefined ? { baseUrl: options.baseUrl } : {}),
      ...(options.fetch !== undefined ? { fetch: options.fetch } : {}),
    })
  const endpointPath = (
    options.endpointPath ?? DEFAULT_APPLICATIONS_ENDPOINT_PATH
  ).replace(/\/+$/, '')

  return {
    async list(filters) {
      const query = buildListQuery(filters)
      const payload = await apiClient.get<unknown>(
        endpointPath,
        query ? { query } : undefined,
      )
      const models = unwrapCollectionPayload(payload).map(mapApplicationDtoToModel)

      if (!filters) {
        return models
      }

      return filterApplications(models, {
        status: filters.status ?? 'all',
        query: filters.query ?? '',
      })
    },

    async getById(applicationId) {
      try {
        const payload = await apiClient.get<unknown>(
          `${endpointPath}/${encodeURIComponent(applicationId)}`,
        )
        return mapApplicationDtoToModel(unwrapSinglePayload(payload, applicationId))
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          throw new ApplicationNotFoundError(applicationId)
        }
        throw error
      }
    },

    async create(input) {
      const payload = await apiClient.post<unknown>(endpointPath, input)
      return mapApplicationDtoToModel(unwrapSinglePayload(payload))
    },

    async update(applicationId, input) {
      try {
        const payload = await apiClient.patch<unknown>(
          `${endpointPath}/${encodeURIComponent(applicationId)}`,
          input,
        )
        return mapApplicationDtoToModel(unwrapSinglePayload(payload, applicationId))
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          throw new ApplicationNotFoundError(applicationId)
        }
        throw error
      }
    },

    async remove(applicationId) {
      try {
        await apiClient.delete(`${endpointPath}/${encodeURIComponent(applicationId)}`)
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          throw new ApplicationNotFoundError(applicationId)
        }
        throw error
      }
    },
  }
}
