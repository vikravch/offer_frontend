import type {
  ApplicationFilters,
  ApplicationMetrics,
  ApplicationStatus,
  JobApplication,
} from './model'

const CLOSED_STATUSES: ReadonlySet<ApplicationStatus> = new Set([
  'rejected',
  'withdrawn',
])

const STATUS_PROGRESS: Record<ApplicationStatus, number> = {
  saved: 0,
  applied: 25,
  interview: 75,
  offer: 100,
  rejected: 100,
  withdrawn: 100,
}

const STATUS_NEXT_STEP_LABEL: Record<ApplicationStatus, string> = {
  saved: '—',
  applied: 'Pending',
  interview: 'In progress',
  offer: 'Completed',
  rejected: 'Closed',
  withdrawn: 'Closed',
}

export function isActiveApplicationStatus(status: ApplicationStatus): boolean {
  return !CLOSED_STATUSES.has(status)
}

export function getApplicationProgress(status: ApplicationStatus): number {
  return STATUS_PROGRESS[status]
}

export function getApplicationNextStepLabel(status: ApplicationStatus): string {
  return STATUS_NEXT_STEP_LABEL[status]
}

export function filterApplications(
  applications: readonly JobApplication[],
  filters: ApplicationFilters,
): JobApplication[] {
  const normalizedQuery = filters.query.trim().toLowerCase()

  return applications.filter((application) => {
    const matchesStatus =
      filters.status === 'all' ||
      (filters.status === 'active'
        ? isActiveApplicationStatus(application.status)
        : application.status === filters.status)

    if (!matchesStatus) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    const searchableText = [
      application.companyName,
      application.roleTitle,
      application.location ?? '',
      application.workMode ?? '',
    ]
      .join(' ')
      .toLowerCase()

    return searchableText.includes(normalizedQuery)
  })
}

export function computeApplicationMetrics(
  applications: readonly JobApplication[],
): ApplicationMetrics {
  let active = 0
  let interviews = 0
  let offers = 0
  let submitted = 0

  for (const application of applications) {
    if (isActiveApplicationStatus(application.status)) {
      active += 1
    }
    if (application.status !== 'saved') {
      submitted += 1
    }
    if (application.status === 'interview') {
      interviews += 1
    }
    if (application.status === 'offer') {
      offers += 1
    }
  }

  const responseRate =
    submitted === 0 ? 0 : Math.round(((interviews + offers) / submitted) * 100)

  return {
    total: applications.length,
    active,
    interviews,
    offers,
    responseRate,
  }
}
