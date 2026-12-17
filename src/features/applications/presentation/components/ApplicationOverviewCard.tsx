import { TrendingUpIcon } from '../../../../components/atoms/Icons'
import type { ApplicationMetrics } from '../../domain/model'

interface ApplicationOverviewCardProps {
  metrics: ApplicationMetrics
}

function getMomentumMessage(metrics: ApplicationMetrics): string {
  if (metrics.interviews > 0) {
    const noun = metrics.interviews === 1 ? 'interview' : 'interviews'
    return `You have ${metrics.interviews} active ${noun} in progress. Keep up the momentum!`
  }

  if (metrics.active > 0) {
    const noun = metrics.active === 1 ? 'application' : 'applications'
    return `You are tracking ${metrics.active} active ${noun} across ${metrics.total} total.`
  }

  return 'Add your first job application to start tracking your pipeline.'
}

export function ApplicationOverviewCard({ metrics }: ApplicationOverviewCardProps) {
  return (
    <section
      aria-labelledby="application-overview-heading"
      className="flex flex-col justify-between rounded-card border border-surface-high bg-surface-muted p-6 shadow-[0_4px_16px_rgba(61,68,64,0.04)] lg:col-span-2"
    >
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h1
            id="application-overview-heading"
            className="font-heading text-lg font-semibold text-foreground sm:text-xl"
          >
            Application Overview
          </h1>
          <span className="rounded-pill bg-primary-soft px-3 py-1 text-xs font-medium text-primary-soft-foreground">
            Updated Today
          </span>
        </div>

        <dl className="my-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-control border border-surface-container bg-background p-4">
            <dt className="text-xs text-muted-foreground">Active</dt>
            <dd className="mt-1 font-heading text-2xl font-bold text-primary">
              {metrics.active}
            </dd>
          </div>
          <div className="rounded-control border border-surface-container bg-background p-4">
            <dt className="text-xs text-muted-foreground">Interviews</dt>
            <dd className="mt-1 font-heading text-2xl font-bold text-secondary">
              {metrics.interviews}
            </dd>
          </div>
          <div className="rounded-control border border-surface-container bg-background p-4">
            <dt className="text-xs text-muted-foreground">Offers</dt>
            <dd className="mt-1 font-heading text-2xl font-bold text-success">
              {metrics.offers}
            </dd>
          </div>
          <div className="rounded-control border border-surface-container bg-background p-4">
            <dt className="text-xs text-muted-foreground">Response Rate</dt>
            <dd className="mt-1 font-heading text-2xl font-bold text-foreground">
              {metrics.responseRate}%
            </dd>
          </div>
        </dl>
      </div>

      <p className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
        <TrendingUpIcon className="h-4 w-4 shrink-0 text-primary" />
        <span>{getMomentumMessage(metrics)}</span>
      </p>
    </section>
  )
}
