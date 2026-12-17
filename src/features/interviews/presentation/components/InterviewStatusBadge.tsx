import type { InterviewStatus } from '../../model'

interface InterviewStatusBadgeProps {
  status: InterviewStatus
}

const STATUS_LABELS: Record<InterviewStatus, string> = {
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rescheduled: 'Rescheduled',
}

const STATUS_STYLES: Record<InterviewStatus, string> = {
  scheduled: 'bg-primary-soft text-foreground',
  completed: 'bg-primary text-primary-foreground',
  cancelled: 'bg-danger-soft text-danger',
  rescheduled: 'bg-secondary-soft text-foreground',
}

export function InterviewStatusBadge({ status }: InterviewStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-pill px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
