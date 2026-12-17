import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Interview } from '../../model'

export type InterviewsRequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface InterviewsState {
  byApplicationId: Record<string, Interview[]>
  selectedInterviewId: string | null
  status: InterviewsRequestStatus
  error: string | null
}

export const initialInterviewsState: InterviewsState = {
  byApplicationId: {},
  selectedInterviewId: null,
  status: 'idle',
  error: null,
}

export const interviewsSlice = createSlice({
  name: 'interviews',
  initialState: initialInterviewsState,
  reducers: {
    setInterviewsForApplication(
      state,
      action: PayloadAction<{ applicationId: string; interviews: Interview[] }>,
    ) {
      state.byApplicationId[action.payload.applicationId] =
        action.payload.interviews
      state.status = 'succeeded'
      state.error = null
    },
    upsertInterview(state, action: PayloadAction<Interview>) {
      const interview = action.payload
      const existing = state.byApplicationId[interview.applicationId] ?? []
      const index = existing.findIndex((item) => item.id === interview.id)

      if (index === -1) {
        state.byApplicationId[interview.applicationId] = [...existing, interview]
      } else {
        const updated = [...existing]
        updated[index] = interview
        state.byApplicationId[interview.applicationId] = updated
      }
    },
    removeInterview(
      state,
      action: PayloadAction<{ applicationId: string; interviewId: string }>,
    ) {
      const { applicationId, interviewId } = action.payload
      const existing = state.byApplicationId[applicationId]
      if (!existing) {
        return
      }
      state.byApplicationId[applicationId] = existing.filter(
        (item) => item.id !== interviewId,
      )
      if (state.selectedInterviewId === interviewId) {
        state.selectedInterviewId = null
      }
    },
    selectInterview(state, action: PayloadAction<string | null>) {
      state.selectedInterviewId = action.payload
    },
    setInterviewsStatus(state, action: PayloadAction<InterviewsRequestStatus>) {
      state.status = action.payload
    },
    setInterviewsError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
      if (action.payload !== null) {
        state.status = 'failed'
      }
    },
  },
})

export const {
  removeInterview,
  selectInterview,
  setInterviewsError,
  setInterviewsForApplication,
  setInterviewsStatus,
  upsertInterview,
} = interviewsSlice.actions

export const interviewsReducer = interviewsSlice.reducer
