import type {
  CreateInterviewInput,
  Interview,
  UpdateInterviewInput,
} from '../model'
import type { InterviewsRepository } from './interviewsRepository'

export interface InterviewsUseCases {
  listApplicationInterviews(applicationId: string): Promise<Interview[]>
  scheduleInterview(input: CreateInterviewInput): Promise<Interview>
  updateInterview(
    applicationId: string,
    interviewId: string,
    input: UpdateInterviewInput,
  ): Promise<Interview>
  deleteInterview(applicationId: string, interviewId: string): Promise<void>
}

export function createInterviewsUseCases(
  repository: InterviewsRepository,
): InterviewsUseCases {
  return {
    listApplicationInterviews(applicationId) {
      const normalizedId = applicationId.trim()
      if (!normalizedId) {
        return Promise.reject(new Error('Application ID is required.'))
      }
      return repository.listByApplication(normalizedId)
    },

    scheduleInterview(input) {
      const applicationId = input.applicationId.trim()
      const title = input.title.trim()

      if (!applicationId) {
        return Promise.reject(new Error('Application ID is required.'))
      }
      if (!title) {
        return Promise.reject(new Error('Interview title is required.'))
      }
      if (Number.isNaN(Date.parse(input.scheduledAt))) {
        return Promise.reject(new Error('A valid scheduled date is required.'))
      }

      return repository.create({
        ...input,
        applicationId,
        title,
      })
    },

    updateInterview(applicationId, interviewId, input) {
      const normalizedApplicationId = applicationId.trim()
      const normalizedInterviewId = interviewId.trim()

      if (!normalizedApplicationId || !normalizedInterviewId) {
        return Promise.reject(
          new Error('Application ID and Interview ID are required.'),
        )
      }

      const normalizedInput: UpdateInterviewInput = { ...input }
      if (normalizedInput.title !== undefined) {
        normalizedInput.title = normalizedInput.title.trim()
        if (!normalizedInput.title) {
          return Promise.reject(new Error('Interview title cannot be empty.'))
        }
      }
      if (
        normalizedInput.scheduledAt !== undefined &&
        Number.isNaN(Date.parse(normalizedInput.scheduledAt))
      ) {
        return Promise.reject(new Error('A valid scheduled date is required.'))
      }

      return repository.update(
        normalizedApplicationId,
        normalizedInterviewId,
        normalizedInput,
      )
    },

    deleteInterview(applicationId, interviewId) {
      const normalizedApplicationId = applicationId.trim()
      const normalizedInterviewId = interviewId.trim()

      if (!normalizedApplicationId || !normalizedInterviewId) {
        return Promise.reject(
          new Error('Application ID and Interview ID are required.'),
        )
      }

      return repository.remove(normalizedApplicationId, normalizedInterviewId)
    },
  }
}
