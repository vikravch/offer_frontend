import type {
  ApplicationFilters,
  ApplicationMetrics,
  ApplicationStatus,
  JobApplication,
} from '../model'

const CLOSED_STATUSES: ReadonlySet<ApplicationStatus> = new Set([
  'rejected',
  'withdrawn',
])

export function filterApplications(
  applications: readonly JobApplication[],
  filters: ApplicationFilters,
): JobApplication[] {
  const normalizedQuery = filters.query.trim().toLowerCase()

  return applications.filter((application) => {
    const matchesStatus =
      filters.status === 'all' || application.status === filters.status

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

  for (const application of applications) {
    if (!CLOSED_STATUSES.has(application.status)) {
      active += 1
    }
    if (application.status === 'interview') {
      interviews += 1
    }
    if (application.status === 'offer') {
      offers += 1
    }
  }

  return {
    total: applications.length,
    active,
    interviews,
    offers,
  }
}
