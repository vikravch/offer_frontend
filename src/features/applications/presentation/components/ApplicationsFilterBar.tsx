import { useId } from 'react'
import { APPLICATION_STATUSES, type ApplicationStatus } from '../../domain/model'
import {
  resetFilters,
  selectApplicationFilters,
  setSearchQuery,
  setStatusFilter,
  useApplicationsDispatch,
  useApplicationsSelector,
} from '../redux'

export function ApplicationsFilterBar() {
  const dispatch = useApplicationsDispatch()
  const filters = useApplicationsSelector(selectApplicationFilters)
  const searchId = useId()
  const statusId = useId()
  const hasActiveFilters = filters.query.trim().length > 0 || filters.status !== 'all'

  return (
    <section
      aria-label="Filter applications"
      className="mt-section flex flex-col gap-3 rounded-card border border-border bg-surface p-4 sm:flex-row sm:items-end"
    >
      <div className="min-w-0 flex-1">
        <label htmlFor={searchId} className="block text-sm font-semibold text-foreground">
          Search
        </label>
        <input
          id={searchId}
          type="search"
          value={filters.query}
          onChange={(event) => dispatch(setSearchQuery(event.target.value))}
          placeholder="Search company, role, or location"
          className="mt-1 min-h-target w-full rounded-control border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="sm:w-48">
        <label htmlFor={statusId} className="block text-sm font-semibold text-foreground">
          Status
        </label>
        <select
          id={statusId}
          value={filters.status}
          onChange={(event) =>
            dispatch(setStatusFilter(event.target.value as ApplicationStatus | 'all'))
          }
          className="mt-1 min-h-target w-full rounded-control border border-border bg-background px-3 text-sm text-foreground"
        >
          <option value="all">All statuses</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters ? (
        <button
          type="button"
          onClick={() => dispatch(resetFilters())}
          className="inline-flex min-h-target items-center justify-center rounded-control border border-border bg-surface-muted px-4 text-sm font-semibold text-foreground hover:bg-primary-soft"
        >
          Clear filters
        </button>
      ) : null}
    </section>
  )
}
