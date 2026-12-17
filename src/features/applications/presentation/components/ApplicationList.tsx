import { useId } from 'react'
import { Link } from 'react-router'
import { PencilIcon, PlusIcon, TrashIcon } from '../../../../components/atoms/Icons'
import {
  getApplicationNextStepLabel,
  getApplicationProgress,
} from '../../domain'
import type { ApplicationStatus, JobApplication, WorkMode } from '../../domain/model'
import { ApplicationStatusBadge } from './ApplicationStatusBadge'

interface ApplicationListProps {
  applications: readonly JobApplication[]
  totalCount: number
  onDeleteRequest?: (application: JobApplication) => void
  onResetFilters?: () => void
}

const AVATAR_STYLES: Record<ApplicationStatus, string> = {
  saved: 'bg-surface-highest text-muted-foreground',
  applied: 'bg-primary-container text-primary-foreground',
  interview: 'bg-primary-soft text-primary-soft-foreground',
  offer: 'bg-success-soft text-success-soft-foreground',
  rejected: 'bg-danger-soft text-danger-soft-foreground',
  withdrawn: 'bg-surface-highest text-muted-foreground',
}

const PROGRESS_BAR_STYLES: Record<ApplicationStatus, string> = {
  saved: 'bg-outline',
  applied: 'bg-primary',
  interview: 'bg-secondary',
  offer: 'bg-success',
  rejected: 'bg-danger',
  withdrawn: 'bg-outline',
}

const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatApplicationDate(isoDate: string | null): string {
  if (!isoDate) return '—'
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return '—'
  return DATE_FORMATTER.format(parsed)
}

function getCompanyInitial(companyName: string): string {
  const trimmed = companyName.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?'
}

export function ApplicationList({
  applications,
  totalCount,
  onDeleteRequest,
  onResetFilters,
}: ApplicationListProps) {
  const captionId = useId()

  if (applications.length === 0) {
    if (totalCount > 0) {
      return (
        <div className="rounded-control border border-surface-container bg-background px-6 py-10 text-center">
          <p className="text-sm font-medium text-foreground">
            No applications match your current filters.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try adjusting your search query or switching to another status tab.
          </p>
          {onResetFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex min-h-target items-center justify-center rounded-control border border-border bg-surface-muted px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-high"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      )
    }

    return (
      <div className="rounded-control border border-surface-container bg-background px-6 py-10 text-center">
        <p className="text-sm font-medium text-foreground">
          No applications tracked yet.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Add your first job opportunity to start tracking statuses and interviews.
        </p>
        <Link
          to="/applications/new"
          className="mt-4 inline-flex min-h-target items-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-container"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Add Job</span>
        </Link>
      </div>
    )
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="applications-table-wrapper"
    >
      <table className="applications-table w-full border-collapse text-left">
        <caption id={captionId} className="sr-only">
          Job applications
        </caption>
        <thead>
          <tr className="border-b border-surface-highest text-xs font-semibold text-muted-foreground">
            <th scope="col" className="px-4 py-3 font-semibold">
              Company Name
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Job Title
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Location
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Application Date
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Status
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Next Interview
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Progress
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-highest text-sm text-foreground">
          {applications.map((application) => {
            const progress = getApplicationProgress(application.status)
            const nextStep = getApplicationNextStepLabel(application.status)

            return (
              <tr
                key={application.id}
                className="transition-colors hover:bg-background"
              >
                <th scope="row" className="px-4 py-4 text-left font-normal">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control font-heading text-sm font-bold ${AVATAR_STYLES[application.status]}`}
                    >
                      {getCompanyInitial(application.companyName)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">
                        {application.companyName}
                      </p>
                      {application.workMode ? (
                        <p className="text-xs text-muted-foreground">
                          {WORK_MODE_LABELS[application.workMode]}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </th>

                <td data-label="Job Title" className="px-4 py-4 font-medium">
                  <Link
                    to={`/applications/${application.id}`}
                    className="text-foreground transition-colors hover:text-primary hover:underline underline-offset-4"
                  >
                    {application.roleTitle}
                  </Link>
                </td>

                <td
                  data-label="Location"
                  className="px-4 py-4 text-muted-foreground"
                >
                  {application.location ?? '—'}
                </td>

                <td
                  data-label="Application Date"
                  className="px-4 py-4 whitespace-nowrap text-muted-foreground"
                >
                  {formatApplicationDate(application.appliedAt)}
                </td>

                <td data-label="Status" className="px-4 py-4">
                  <ApplicationStatusBadge status={application.status} />
                </td>

                <td
                  data-label="Next Interview"
                  className={
                    application.status === 'interview'
                      ? 'px-4 py-4 whitespace-nowrap font-medium text-foreground'
                      : 'px-4 py-4 whitespace-nowrap text-muted-foreground'
                  }
                >
                  {nextStep}
                </td>

                <td data-label="Progress" className="px-4 py-4">
                  <div
                    role="progressbar"
                    aria-label={`${application.companyName} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                    className="h-2 w-24 overflow-hidden rounded-pill bg-surface-high"
                  >
                    <div
                      className={`h-full rounded-pill ${PROGRESS_BAR_STYLES[application.status]}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </td>

                <td
                  data-label="Actions"
                  data-cell="actions"
                  className="px-4 py-4 text-right whitespace-nowrap"
                >
                  <div className="inline-flex items-center justify-end gap-1">
                    <Link
                      to={`/applications/${application.id}/edit`}
                      aria-label={`Edit ${application.roleTitle} at ${application.companyName}`}
                      title="Edit"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-container hover:text-primary"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </Link>
                    {onDeleteRequest ? (
                      <button
                        type="button"
                        aria-label={`Delete ${application.roleTitle} at ${application.companyName}`}
                        title="Delete"
                        onClick={() => onDeleteRequest(application)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
