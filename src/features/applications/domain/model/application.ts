export const APPLICATION_STATUSES = [
  'saved',
  'applied',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export const WORK_MODES = ['remote', 'hybrid', 'onsite'] as const

export type WorkMode = (typeof WORK_MODES)[number]

export interface JobApplication {
  id: string
  companyName: string
  roleTitle: string
  status: ApplicationStatus
  location: string | null
  workMode: WorkMode | null
  jobUrl: string | null
  salaryRange: string | null
  description: string | null
  notes: string | null
  appliedAt: string | null
  createdAt: string
  updatedAt: string
}

export type ApplicationStatusFilter = ApplicationStatus | 'all' | 'active'

export interface ApplicationFilters {
  status: ApplicationStatusFilter
  query: string
}

export interface ApplicationMetrics {
  total: number
  active: number
  interviews: number
  offers: number
  responseRate: number
}

export interface CreateApplicationInput {
  companyName: string
  roleTitle: string
  status: ApplicationStatus
  location?: string | null
  workMode?: WorkMode | null
  jobUrl?: string | null
  salaryRange?: string | null
  description?: string | null
  notes?: string | null
  appliedAt?: string | null
}

export type UpdateApplicationInput = Partial<CreateApplicationInput>
