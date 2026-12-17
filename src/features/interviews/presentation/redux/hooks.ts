import { useDispatch, useSelector } from 'react-redux'
import type { InterviewsRootState } from './interviewsSelectors'

export const useInterviewsSelector = useSelector.withTypes<InterviewsRootState>()
export const useInterviewsDispatch = useDispatch
