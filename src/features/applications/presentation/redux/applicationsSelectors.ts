import { createSelector } from '@reduxjs/toolkit'
import {
  computeApplicationMetrics,
  filterApplications,
} from '../../domain'
import type { ApplicationsState } from './applicationsSlice'

export interface ApplicationsRootState {
  applications: ApplicationsState
}

export const selectApplicationsState = (state: ApplicationsRootState) =>
  state.applications

export const selectAllApplications = (state: ApplicationsRootState) =>
  state.applications.items

export const selectApplicationFilters = (state: ApplicationsRootState) =>
  state.applications.filters

export const selectSelectedApplicationId = (state: ApplicationsRootState) =>
  state.applications.selectedApplicationId

export const selectApplicationsStatus = (state: ApplicationsRootState) =>
  state.applications.status

export const selectApplicationsError = (state: ApplicationsRootState) =>
  state.applications.error

export const selectApplicationById = (
  state: ApplicationsRootState,
  applicationId: string | undefined,
) =>
  applicationId
    ? (state.applications.items.find((item) => item.id === applicationId) ?? null)
    : null

export const selectSelectedApplication = createSelector(
  [selectAllApplications, selectSelectedApplicationId],
  (applications, selectedId) =>
    selectedId
      ? (applications.find((item) => item.id === selectedId) ?? null)
      : null,
)

export const selectFilteredApplications = createSelector(
  [selectAllApplications, selectApplicationFilters],
  (applications, filters) => filterApplications(applications, filters),
)

export const selectApplicationMetrics = createSelector(
  [selectAllApplications],
  (applications) => computeApplicationMetrics(applications),
)
