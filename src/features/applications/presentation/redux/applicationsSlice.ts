import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  ApplicationFilters,
  ApplicationStatus,
  JobApplication,
} from '../../model'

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
      const index = state.items.findIndex((item) => item.id === action.payload.id)
      if (index === -1) {
        state.items.unshift(action.payload)
      } else {
        state.items[index] = action.payload
      }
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
    setStatusFilter(state, action: PayloadAction<ApplicationStatus | 'all'>) {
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
