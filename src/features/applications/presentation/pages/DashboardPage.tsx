import { PageIntro } from '../../../../components/templates/PageIntro'
import { ApplicationList, ApplicationsFilterBar } from '../components'
import {
  selectApplicationMetrics,
  selectFilteredApplications,
  useApplicationsSelector,
} from '../redux'

export function DashboardPage() {
  const filteredApplications = useApplicationsSelector(selectFilteredApplications)
  const metrics = useApplicationsSelector(selectApplicationMetrics)

  return (
    <>
      <PageIntro
        title="Job applications"
        description="The application dashboard is pending setup."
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
      <ApplicationList applications={filteredApplications} />
    </>
  )
}
