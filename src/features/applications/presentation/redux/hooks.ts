import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import type { ApplicationsRootState } from './applicationsSelectors'
import type { ApplicationsThunkExtra } from './applicationsThunks'

export type ApplicationsDispatch = ThunkDispatch<
  ApplicationsRootState,
  ApplicationsThunkExtra,
  UnknownAction
>

export const useApplicationsSelector =
  useSelector.withTypes<ApplicationsRootState>()
export const useApplicationsDispatch =
  useDispatch.withTypes<ApplicationsDispatch>()
