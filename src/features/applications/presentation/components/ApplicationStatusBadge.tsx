import type { ApplicationStatus } from '../../domain/model'

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus
}

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  saved: 'bg-surface-muted text-muted-foreground',
  applied: 'bg-secondary-soft text-foreground',
  interview: 'bg-primary-soft text-foreground',
  offer: 'bg-primary text-primary-foreground',
  rejected: 'bg-danger-soft text-danger',
  withdrawn: 'bg-surface-muted text-muted-foreground',
}

export function ApplicationStatusBadge({ status }: ApplicationStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-pill px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
