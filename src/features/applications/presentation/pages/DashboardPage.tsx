import { useEffect, useState } from 'react'
import { ConfirmDialog } from '../../../../components/molecules/ConfirmDialog'
import type { JobApplication } from '../../domain/model'
import {
  AiCopilotCard,
  ApplicationList,
  ApplicationOverviewCard,
  ApplicationsFilterBar,
} from '../components'
import {
  deleteApplication,
  fetchApplications,
  resetFilters,
  selectAllApplications,
  selectApplicationMetrics,
  selectApplicationsError,
  selectApplicationsStatus,
  selectFilteredApplications,
  useApplicationsDispatch,
  useApplicationsSelector,
} from '../redux'

export function DashboardPage() {
  const dispatch = useApplicationsDispatch()
  const allApplications = useApplicationsSelector(selectAllApplications)
  const filteredApplications = useApplicationsSelector(selectFilteredApplications)
  const metrics = useApplicationsSelector(selectApplicationMetrics)
  const status = useApplicationsSelector(selectApplicationsStatus)
  const error = useApplicationsSelector(selectApplicationsError)
  const [pendingDelete, setPendingDelete] = useState<JobApplication | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchApplications(undefined))
    }
  }, [dispatch, status])

  async function handleConfirmDelete() {
    if (!pendingDelete) return

    setIsDeleting(true)
    try {
      await dispatch(deleteApplication(pendingDelete.id))
    } finally {
      setIsDeleting(false)
      setPendingDelete(null)
    }
  }

  return (
    <div className="space-y-8">
      <title>Application Overview | CareerCanvas</title>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ApplicationOverviewCard metrics={metrics} />
        <AiCopilotCard />
      </div>

      <section
        aria-label="Job applications"
        className="space-y-6 rounded-card border border-surface-high bg-surface-muted p-4 shadow-[0_4px_16px_rgba(61,68,64,0.04)] sm:p-6"
      >
        <ApplicationsFilterBar />

        {error ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-control border border-danger/30 bg-danger-soft p-4 text-danger-soft-foreground sm:flex-row sm:items-center"
          >
            <p className="text-sm font-medium">{error}</p>
            <button
              type="button"
              onClick={() => void dispatch(fetchApplications(undefined))}
              className="inline-flex min-h-target shrink-0 items-center justify-center rounded-control border border-danger/40 bg-surface px-4 text-sm font-medium text-danger transition-colors hover:bg-background"
            >
              Retry
            </button>
          </div>
        ) : null}

        {status === 'loading' && allApplications.length === 0 ? (
          <div
            aria-busy="true"
            className="rounded-control border border-surface-container bg-background px-6 py-10 text-center"
          >
            <p className="text-sm text-muted-foreground">Loading applications…</p>
          </div>
        ) : (
          <ApplicationList
            applications={filteredApplications}
            totalCount={allApplications.length}
            onDeleteRequest={setPendingDelete}
            onResetFilters={() => dispatch(resetFilters())}
          />
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete application?"
        description={
          pendingDelete
            ? `Are you sure you want to delete ${pendingDelete.roleTitle} at ${pendingDelete.companyName}? This action cannot be undone.`
            : ''
        }
        confirmLabel={isDeleting ? 'Deleting…' : 'Delete application'}
        cancelLabel="Cancel"
        destructive
        isPending={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
