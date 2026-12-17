import {
  APPLICATION_STATUSES,
  WORK_MODES,
  type ApplicationStatus,
  type JobApplicationDto,
  type WorkMode,
} from '../domain/model'
import rawApplicationsJson from './applications.json'

const VALID_STATUSES: ReadonlySet<string> = new Set(APPLICATION_STATUSES)
const VALID_WORK_MODES: ReadonlySet<string> = new Set(WORK_MODES)

export class ApplicationNotFoundError extends Error {
  readonly applicationId: string

  constructor(applicationId: string) {
    super(`Application "${applicationId}" was not found.`)
    this.name = 'ApplicationNotFoundError'
    this.applicationId = applicationId
  }
}

export interface ApplicationsDataSource {
  readAll(): Promise<JobApplicationDto[]>
  readById(applicationId: string): Promise<JobApplicationDto | null>
  insert(dto: JobApplicationDto): Promise<JobApplicationDto>
  patch(
    applicationId: string,
    updates: Partial<Omit<JobApplicationDto, 'id' | 'createdAt'>>,
  ): Promise<JobApplicationDto>
  delete(applicationId: string): Promise<void>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function assertString(value: unknown, field: string): string {
  if (typeof value !== 'string') {
    throw new Error(`Invalid application DTO: "${field}" must be a string.`)
  }
  return value
}

function assertNullableString(value: unknown, field: string): string | null {
  if (value !== null && typeof value !== 'string') {
    throw new Error(
      `Invalid application DTO: "${field}" must be a string or null.`,
    )
  }
  return value
}

function assertStatus(value: unknown): ApplicationStatus {
  if (typeof value !== 'string' || !VALID_STATUSES.has(value)) {
    throw new Error(`Invalid application DTO: unsupported status "${String(value)}".`)
  }
  return value as ApplicationStatus
}

function assertWorkMode(value: unknown): WorkMode | null {
  if (value === null) {
    return null
  }
  if (typeof value !== 'string' || !VALID_WORK_MODES.has(value)) {
    throw new Error(
      `Invalid application DTO: unsupported workMode "${String(value)}".`,
    )
  }
  return value as WorkMode
}

export function parseApplicationDto(raw: unknown): JobApplicationDto {
  if (!isRecord(raw)) {
    throw new Error('Invalid application DTO: expected an object.')
  }

  return {
    id: assertString(raw.id, 'id'),
    companyName: assertString(raw.companyName, 'companyName'),
    roleTitle: assertString(raw.roleTitle, 'roleTitle'),
    status: assertStatus(raw.status),
    location: assertNullableString(raw.location, 'location'),
    workMode: assertWorkMode(raw.workMode),
    jobUrl: assertNullableString(raw.jobUrl, 'jobUrl'),
    salaryRange: assertNullableString(raw.salaryRange, 'salaryRange'),
    description: assertNullableString(raw.description, 'description'),
    notes: assertNullableString(raw.notes, 'notes'),
    appliedAt: assertNullableString(raw.appliedAt, 'appliedAt'),
    createdAt: assertString(raw.createdAt, 'createdAt'),
    updatedAt: assertString(raw.updatedAt, 'updatedAt'),
  }
}

export function parseApplicationDtos(raw: unknown): JobApplicationDto[] {
  if (!Array.isArray(raw)) {
    throw new Error('Invalid applications mock data: expected an array.')
  }
  return raw.map(parseApplicationDto)
}

function cloneDto(dto: JobApplicationDto): JobApplicationDto {
  return { ...dto }
}

export interface MockApplicationsDataSourceOptions {
  seed?: readonly JobApplicationDto[]
}

export function createMockApplicationsDataSource(
  options: MockApplicationsDataSourceOptions = {},
): ApplicationsDataSource {
  const initialRecords = options.seed
    ? options.seed.map(cloneDto)
    : parseApplicationDtos(rawApplicationsJson)
  let records: JobApplicationDto[] = initialRecords

  return {
    async readAll() {
      return records.map(cloneDto)
    },

    async readById(applicationId) {
      const match = records.find((item) => item.id === applicationId)
      return match ? cloneDto(match) : null
    },

    async insert(dto) {
      const copy = cloneDto(dto)
      records = [copy, ...records]
      return cloneDto(copy)
    },

    async patch(applicationId, updates) {
      const index = records.findIndex((item) => item.id === applicationId)
      if (index === -1) {
        throw new ApplicationNotFoundError(applicationId)
      }

      const existing = records[index]
      if (!existing) {
        throw new ApplicationNotFoundError(applicationId)
      }

      const updated: JobApplicationDto = {
        ...existing,
        ...updates,
      }
      records = [
        ...records.slice(0, index),
        updated,
        ...records.slice(index + 1),
      ]
      return cloneDto(updated)
    },

    async delete(applicationId) {
      const exists = records.some((item) => item.id === applicationId)
      if (!exists) {
        throw new ApplicationNotFoundError(applicationId)
      }
      records = records.filter((item) => item.id !== applicationId)
    },
  }
}
