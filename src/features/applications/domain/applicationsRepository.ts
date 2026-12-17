import type {
  ApplicationFilters,
  CreateApplicationInput,
  JobApplication,
  UpdateApplicationInput,
} from '../model'

export interface ApplicationsRepository {
  list(filters?: Partial<ApplicationFilters>): Promise<JobApplication[]>
  getById(applicationId: string): Promise<JobApplication>
  create(input: CreateApplicationInput): Promise<JobApplication>
  update(applicationId: string, input: UpdateApplicationInput): Promise<JobApplication>
  remove(applicationId: string): Promise<void>
}
