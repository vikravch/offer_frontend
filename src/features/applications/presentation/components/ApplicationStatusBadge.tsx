import type { ApplicationStatus } from '../../domain/model'

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus
}

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interview: 'Interviewing',
  offer: 'Offer Received',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  saved: 'bg-surface-high text-muted-foreground',
  applied: 'bg-primary-soft text-primary-soft-foreground',
  interview: 'bg-secondary-soft text-secondary-soft-foreground',
  offer: 'bg-success-soft text-success-soft-foreground',
  rejected: 'bg-danger-soft text-danger-soft-foreground',
  withdrawn: 'bg-surface-high text-muted-foreground',
}

export function ApplicationStatusBadge({ status }: ApplicationStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-pill px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
