import {
  filterApplications,
  type ApplicationsRepository,
} from '../domain'
import {
  mapApplicationDtoToModel,
  type CreateApplicationInput,
  type JobApplicationDto,
  type UpdateApplicationInput,
} from '../domain/model'
import {
  ApplicationNotFoundError,
  createMockApplicationsDataSource,
  type ApplicationsDataSource,
} from './mockApplicationsDataSource'

export interface MockApplicationsRepositoryOptions {
  dataSource?: ApplicationsDataSource
  generateId?: () => string
  now?: () => string
}

function createNextIdGenerator(existingIds: readonly string[]): () => string {
  let maxNumericId = 0
  for (const id of existingIds) {
    const match = /^app-(\d+)$/.exec(id)
    if (match?.[1]) {
      const parsed = Number.parseInt(match[1], 10)
      if (parsed > maxNumericId) {
        maxNumericId = parsed
      }
    }
  }

  return () => {
    maxNumericId += 1
    return `app-${String(maxNumericId).padStart(3, '0')}`
  }
}

function buildPatchPayload(
  input: UpdateApplicationInput,
  updatedAt: string,
): Partial<Omit<JobApplicationDto, 'id' | 'createdAt'>> {
  const payload: Partial<Omit<JobApplicationDto, 'id' | 'createdAt'>> = {
    updatedAt,
  }

  if (input.companyName !== undefined) payload.companyName = input.companyName
  if (input.roleTitle !== undefined) payload.roleTitle = input.roleTitle
  if (input.status !== undefined) payload.status = input.status
  if (input.location !== undefined) payload.location = input.location
  if (input.workMode !== undefined) payload.workMode = input.workMode
  if (input.jobUrl !== undefined) payload.jobUrl = input.jobUrl
  if (input.salaryRange !== undefined) payload.salaryRange = input.salaryRange
  if (input.description !== undefined) payload.description = input.description
  if (input.notes !== undefined) payload.notes = input.notes
  if (input.appliedAt !== undefined) payload.appliedAt = input.appliedAt

  return payload
}

function buildCreateDto(
  id: string,
  input: CreateApplicationInput,
  timestamp: string,
): JobApplicationDto {
  return {
    id,
    companyName: input.companyName,
    roleTitle: input.roleTitle,
    status: input.status,
    location: input.location ?? null,
    workMode: input.workMode ?? null,
    jobUrl: input.jobUrl ?? null,
    salaryRange: input.salaryRange ?? null,
    description: input.description ?? null,
    notes: input.notes ?? null,
    appliedAt: input.appliedAt ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function createMockApplicationsRepository(
  options: MockApplicationsRepositoryOptions = {},
): ApplicationsRepository {
  const dataSource = options.dataSource ?? createMockApplicationsDataSource()
  const now = options.now ?? (() => new Date().toISOString())
  let idGenerator = options.generateId ?? null

  async function resolveNextId(): Promise<string> {
    if (!idGenerator) {
      const existing = await dataSource.readAll()
      idGenerator = createNextIdGenerator(existing.map((item) => item.id))
    }
    return idGenerator()
  }

  return {
    async list(filters) {
      const dtos = await dataSource.readAll()
      const models = dtos.map(mapApplicationDtoToModel)

      if (!filters) {
        return models
      }

      return filterApplications(models, {
        status: filters.status ?? 'all',
        query: filters.query ?? '',
      })
    },

    async getById(applicationId) {
      const dto = await dataSource.readById(applicationId)
      if (!dto) {
        throw new ApplicationNotFoundError(applicationId)
      }
      return mapApplicationDtoToModel(dto)
    },

    async create(input) {
      const timestamp = now()
      const id = await resolveNextId()
      const created = await dataSource.insert(buildCreateDto(id, input, timestamp))
      return mapApplicationDtoToModel(created)
    },

    async update(applicationId, input) {
      const updated = await dataSource.patch(
        applicationId,
        buildPatchPayload(input, now()),
      )
      return mapApplicationDtoToModel(updated)
    },

    async remove(applicationId) {
      await dataSource.delete(applicationId)
    },
  }
}
