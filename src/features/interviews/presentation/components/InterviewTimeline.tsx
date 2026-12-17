import type { Interview } from '../../model'
import { InterviewStatusBadge } from './InterviewStatusBadge'

interface InterviewTimelineProps {
  interviews: readonly Interview[]
}

export function InterviewTimeline({ interviews }: InterviewTimelineProps) {
  if (interviews.length === 0) {
    return (
      <div className="mt-section rounded-card border border-border bg-surface p-5 sm:p-6">
        <p className="text-muted-foreground">No interview rounds scheduled yet.</p>
      </div>
    )
  }

  return (
    <ol className="mt-section space-y-4">
      {interviews.map((interview) => (
        <li
          key={interview.id}
          className="rounded-card border border-border bg-surface p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-bold text-foreground">
                {interview.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {interview.type}
                {interview.interviewerName ? ` · ${interview.interviewerName}` : ''}
              </p>
            </div>
            <InterviewStatusBadge status={interview.status} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            <time dateTime={interview.scheduledAt}>{interview.scheduledAt}</time>
          </p>
        </li>
      ))}
    </ol>
  )
}
