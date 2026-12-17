import type {
  ApplicationStatus,
  JobApplication,
  WorkMode,
} from './application'

export interface JobApplicationDto {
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

export function mapApplicationDtoToModel(dto: JobApplicationDto): JobApplication {
  return {
    id: dto.id,
    companyName: dto.companyName.trim(),
    roleTitle: dto.roleTitle.trim(),
    status: dto.status,
    location: dto.location,
    workMode: dto.workMode,
    jobUrl: dto.jobUrl,
    salaryRange: dto.salaryRange,
    description: dto.description,
    notes: dto.notes,
    appliedAt: dto.appliedAt,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  }
}
