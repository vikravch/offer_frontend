import { useEffect } from 'react'
import { PageIntro } from '../../../../components/templates/PageIntro'
import { ApplicationList, ApplicationsFilterBar } from '../components'
import {
  fetchApplications,
  selectApplicationMetrics,
  selectApplicationsError,
  selectApplicationsStatus,
  selectFilteredApplications,
  useApplicationsDispatch,
  useApplicationsSelector,
} from '../redux'

export function DashboardPage() {
  const dispatch = useApplicationsDispatch()
  const filteredApplications = useApplicationsSelector(selectFilteredApplications)
  const metrics = useApplicationsSelector(selectApplicationMetrics)
  const status = useApplicationsSelector(selectApplicationsStatus)
  const error = useApplicationsSelector(selectApplicationsError)

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchApplications(undefined))
    }
  }, [dispatch, status])

  return (
    <>
      <PageIntro
        title="Job applications"
        description="Track your job applications, statuses, and progress."
      >
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-control bg-surface-muted p-3">
            <dt className="text-xs font-semibold text-muted-foreground">Total</dt>
            <dd className="mt-1 font-heading text-xl font-bold text-foreground">
              {metrics.total}
            </dd>
          </div>
          <div className="rounded-control bg-surface-muted p-3">
            <dt className="text-xs font-semibold text-muted-foreground">Active</dt>
            <dd className="mt-1 font-heading text-xl font-bold text-foreground">
              {metrics.active}
            </dd>
          </div>
          <div className="rounded-control bg-surface-muted p-3">
            <dt className="text-xs font-semibold text-muted-foreground">Interviews</dt>
            <dd className="mt-1 font-heading text-xl font-bold text-foreground">
              {metrics.interviews}
            </dd>
          </div>
          <div className="rounded-control bg-surface-muted p-3">
            <dt className="text-xs font-semibold text-muted-foreground">Offers</dt>
            <dd className="mt-1 font-heading text-xl font-bold text-foreground">
              {metrics.offers}
            </dd>
          </div>
        </dl>
      </PageIntro>

      <ApplicationsFilterBar />

      {error ? (
        <div
          role="alert"
          className="mt-section rounded-card border border-danger bg-danger-soft p-5 text-danger"
        >
          <p className="font-semibold">{error}</p>
        </div>
      ) : status === 'loading' && filteredApplications.length === 0 ? (
        <div className="mt-section rounded-card border border-border bg-surface p-5 sm:p-6">
          <p className="text-muted-foreground">Loading applications…</p>
        </div>
      ) : (
        <ApplicationList applications={filteredApplications} />
      )}
    </>
  )
}
