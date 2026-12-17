import { useId } from 'react'
import { SearchIcon } from '../../../../components/atoms/Icons'
import type { ApplicationStatusFilter } from '../../domain/model'
import {
  resetFilters,
  selectApplicationFilters,
  setSearchQuery,
  setStatusFilter,
  useApplicationsDispatch,
  useApplicationsSelector,
} from '../redux'

const STATUS_FILTER_OPTIONS: ReadonlyArray<{
  value: ApplicationStatusFilter
  label: string
}> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

export function ApplicationsFilterBar() {
  const dispatch = useApplicationsDispatch()
  const filters = useApplicationsSelector(selectApplicationFilters)
  const searchId = useId()
  const hasActiveFilters = filters.query.trim().length > 0 || filters.status !== 'all'

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div
        role="group"
        aria-label="Filter applications by status"
        className="flex flex-wrap items-center gap-2"
      >
        {STATUS_FILTER_OPTIONS.map((option) => {
          const isSelected = filters.status === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => dispatch(setStatusFilter(option.value))}
              className={
                isSelected
                  ? 'inline-flex min-h-target items-center rounded-control bg-primary px-3.5 text-xs font-medium whitespace-nowrap text-primary-foreground shadow-sm transition-colors'
                  : 'inline-flex min-h-target items-center rounded-control bg-background px-3.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-surface-container hover:text-foreground'
              }
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1 lg:w-72 lg:flex-none">
          <label htmlFor={searchId} className="sr-only">
            Search company or role
          </label>
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-outline">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            id={searchId}
            type="search"
            value={filters.query}
            onChange={(event) => dispatch(setSearchQuery(event.target.value))}
            placeholder="Search company or role..."
            className="min-h-target w-full rounded-control border border-border/70 bg-background pr-4 pl-9 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary"
          />
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="inline-flex min-h-target shrink-0 items-center justify-center rounded-control border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-container"
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  )
}
