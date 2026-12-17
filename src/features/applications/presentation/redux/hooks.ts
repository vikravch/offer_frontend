import { useDispatch, useSelector } from 'react-redux'
import type { ApplicationsRootState } from './applicationsSelectors'

export const useApplicationsSelector =
  useSelector.withTypes<ApplicationsRootState>()
export const useApplicationsDispatch = useDispatch
