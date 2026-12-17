import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  ApplicationFilters,
  ApplicationStatusFilter,
  JobApplication,
} from '../../domain/model'
import {
  createApplication,
  deleteApplication,
  fetchApplicationById,
  fetchApplications,
  updateApplication,
} from './applicationsThunks'

export type ApplicationsRequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface ApplicationsState {
  items: JobApplication[]
  selectedApplicationId: string | null
  filters: ApplicationFilters
  status: ApplicationsRequestStatus
  error: string | null
}

export const initialApplicationsState: ApplicationsState = {
  items: [],
  selectedApplicationId: null,
  filters: {
    status: 'all',
    query: '',
  },
  status: 'idle',
  error: null,
}

function upsertItem(items: JobApplication[], application: JobApplication) {
  const index = items.findIndex((item) => item.id === application.id)
  if (index === -1) {
    items.unshift(application)
  } else {
    items[index] = application
  }
}

export const applicationsSlice = createSlice({
  name: 'applications',
  initialState: initialApplicationsState,
  reducers: {
    setApplications(state, action: PayloadAction<JobApplication[]>) {
      state.items = action.payload
      state.status = 'succeeded'
      state.error = null
    },
    upsertApplication(state, action: PayloadAction<JobApplication>) {
      upsertItem(state.items, action.payload)
    },
    removeApplication(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload)
      if (state.selectedApplicationId === action.payload) {
        state.selectedApplicationId = null
      }
    },
    selectApplication(state, action: PayloadAction<string | null>) {
      state.selectedApplicationId = action.payload
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.filters.query = action.payload
    },
    setStatusFilter(state, action: PayloadAction<ApplicationStatusFilter>) {
      state.filters.status = action.payload
    },
    resetFilters(state) {
      state.filters = { ...initialApplicationsState.filters }
    },
    setApplicationsStatus(
      state,
      action: PayloadAction<ApplicationsRequestStatus>,
    ) {
      state.status = action.payload
    },
    setApplicationsError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
      if (action.payload !== null) {
        state.status = 'failed'
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.items = action.payload
        state.status = 'succeeded'
        state.error = null
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'Failed to load applications.'
      })
      .addCase(fetchApplicationById.fulfilled, (state, action) => {
        upsertItem(state.items, action.payload)
        state.selectedApplicationId = action.payload.id
        state.error = null
      })
      .addCase(fetchApplicationById.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to load application.'
      })
      .addCase(createApplication.fulfilled, (state, action) => {
        upsertItem(state.items, action.payload)
        state.selectedApplicationId = action.payload.id
        state.error = null
      })
      .addCase(createApplication.rejected, (state, action) => {
        state.error =
          action.payload?.message ??
          action.error.message ??
          'Failed to create application.'
      })
      .addCase(updateApplication.fulfilled, (state, action) => {
        upsertItem(state.items, action.payload)
        state.error = null
      })
      .addCase(updateApplication.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to update application.'
      })
      .addCase(deleteApplication.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload)
        if (state.selectedApplicationId === action.payload) {
          state.selectedApplicationId = null
        }
        state.error = null
      })
      .addCase(deleteApplication.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to delete application.'
      })
  },
})

export const {
  removeApplication,
  resetFilters,
  selectApplication,
  setApplications,
  setApplicationsError,
  setApplicationsStatus,
  setSearchQuery,
  setStatusFilter,
  upsertApplication,
} = applicationsSlice.actions

export const applicationsReducer = applicationsSlice.reducer
