import type {
  ApplicationFilters,
  CreateApplicationInput,
  JobApplication,
  UpdateApplicationInput,
} from '../model'
import type { ApplicationsRepository } from './applicationsRepository'

export interface ApplicationsUseCases {
  listApplications(filters?: Partial<ApplicationFilters>): Promise<JobApplication[]>
  getApplicationById(applicationId: string): Promise<JobApplication>
  createApplication(input: CreateApplicationInput): Promise<JobApplication>
  updateApplication(
    applicationId: string,
    input: UpdateApplicationInput,
  ): Promise<JobApplication>
  deleteApplication(applicationId: string): Promise<void>
}

export function createApplicationsUseCases(
  repository: ApplicationsRepository,
): ApplicationsUseCases {
  return {
    listApplications(filters) {
      return repository.list(filters)
    },

    getApplicationById(applicationId) {
      const normalizedId = applicationId.trim()
      if (!normalizedId) {
        return Promise.reject(new Error('Application ID is required.'))
      }
      return repository.getById(normalizedId)
    },

    createApplication(input) {
      const companyName = input.companyName.trim()
      const roleTitle = input.roleTitle.trim()

      if (!companyName) {
        return Promise.reject(new Error('Company name is required.'))
      }
      if (!roleTitle) {
        return Promise.reject(new Error('Role title is required.'))
      }

      return repository.create({
        ...input,
        companyName,
        roleTitle,
      })
    },

    updateApplication(applicationId, input) {
      const normalizedId = applicationId.trim()
      if (!normalizedId) {
        return Promise.reject(new Error('Application ID is required.'))
      }

      const normalizedInput: UpdateApplicationInput = { ...input }
      if (normalizedInput.companyName !== undefined) {
        normalizedInput.companyName = normalizedInput.companyName.trim()
        if (!normalizedInput.companyName) {
          return Promise.reject(new Error('Company name cannot be empty.'))
        }
      }
      if (normalizedInput.roleTitle !== undefined) {
        normalizedInput.roleTitle = normalizedInput.roleTitle.trim()
        if (!normalizedInput.roleTitle) {
          return Promise.reject(new Error('Role title cannot be empty.'))
        }
      }

      return repository.update(normalizedId, normalizedInput)
    },

    deleteApplication(applicationId) {
      const normalizedId = applicationId.trim()
      if (!normalizedId) {
        return Promise.reject(new Error('Application ID is required.'))
      }
      return repository.remove(normalizedId)
    },
  }
}
