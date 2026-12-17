import { createAsyncThunk } from '@reduxjs/toolkit'
import { ApiError, type ApiErrorDetail } from '../../../../api'
import type { ApplicationsUseCases } from '../../domain'
import type {
  ApplicationFilters,
  CreateApplicationInput,
  JobApplication,
  UpdateApplicationInput,
} from '../../domain/model'

export interface ApplicationsThunkExtra {
  applicationsUseCases: ApplicationsUseCases
}

export interface ApplicationMutationError {
  message: string
  details?: ApiErrorDetail[]
}

export const fetchApplications = createAsyncThunk<
  JobApplication[],
  Partial<ApplicationFilters> | undefined,
  { extra: ApplicationsThunkExtra }
>('applications/fetchAll', async (filters, { extra }) =>
  extra.applicationsUseCases.listApplications(filters),
)

export const fetchApplicationById = createAsyncThunk<
  JobApplication,
  string,
  { extra: ApplicationsThunkExtra }
>('applications/fetchById', async (applicationId, { extra }) =>
  extra.applicationsUseCases.getApplicationById(applicationId),
)

export const createApplication = createAsyncThunk<
  JobApplication,
  CreateApplicationInput,
  { extra: ApplicationsThunkExtra; rejectValue: ApplicationMutationError }
>('applications/create', async (input, { extra, rejectWithValue }) => {
  try {
    return await extra.applicationsUseCases.createApplication(input)
  } catch (error) {
    if (error instanceof ApiError) {
      return rejectWithValue({
        message: error.message,
        ...(error.details.length > 0 ? { details: error.details } : {}),
      })
    }
    const message =
      error instanceof Error && error.message.trim()
        ? error.message
        : 'Failed to create application.'
    return rejectWithValue({ message })
  }
})

export const updateApplication = createAsyncThunk<
  JobApplication,
  { applicationId: string; input: UpdateApplicationInput },
  { extra: ApplicationsThunkExtra }
>('applications/update', async ({ applicationId, input }, { extra }) =>
  extra.applicationsUseCases.updateApplication(applicationId, input),
)

export const deleteApplication = createAsyncThunk<
  string,
  string,
  { extra: ApplicationsThunkExtra }
>('applications/delete', async (applicationId, { extra }) => {
  await extra.applicationsUseCases.deleteApplication(applicationId)
  return applicationId
})
