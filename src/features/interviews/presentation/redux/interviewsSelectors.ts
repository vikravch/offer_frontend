import { createSelector } from '@reduxjs/toolkit'
import { sortInterviewsByDate } from '../../domain'
import type { Interview } from '../../model'
import type { InterviewsState } from './interviewsSlice'

export interface InterviewsRootState {
  interviews: InterviewsState
}

const EMPTY_INTERVIEWS: Interview[] = []

export const selectInterviewsState = (state: InterviewsRootState) =>
  state.interviews

export const selectSelectedInterviewId = (state: InterviewsRootState) =>
  state.interviews.selectedInterviewId

export const selectInterviewsStatus = (state: InterviewsRootState) =>
  state.interviews.status

export const selectInterviewsError = (state: InterviewsRootState) =>
  state.interviews.error

const selectRawInterviewsByApplicationId = (
  state: InterviewsRootState,
  applicationId: string | undefined,
): readonly Interview[] =>
  applicationId
    ? (state.interviews.byApplicationId[applicationId] ?? EMPTY_INTERVIEWS)
    : EMPTY_INTERVIEWS

export const selectInterviewsByApplicationId = createSelector(
  [selectRawInterviewsByApplicationId],
  (interviews) => sortInterviewsByDate(interviews),
)
