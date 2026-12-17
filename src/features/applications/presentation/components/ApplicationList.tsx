import { Link } from 'react-router'
import type { JobApplication } from '../../domain/model'
import { ApplicationStatusBadge } from './ApplicationStatusBadge'

interface ApplicationListProps {
  applications: readonly JobApplication[]
}

export function ApplicationList({ applications }: ApplicationListProps) {
  if (applications.length === 0) {
    return (
      <div className="mt-section rounded-card border border-border bg-surface p-5 sm:p-6">
        <p className="text-muted-foreground">No applications to display yet.</p>
      </div>
    )
  }

  return (
    <ul className="mt-section grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {applications.map((application) => (
        <li
          key={application.id}
          className="flex flex-col justify-between gap-3 rounded-card border border-border bg-surface p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-heading text-lg font-bold text-foreground">
                <Link
                  to={`/applications/${application.id}`}
                  className="hover:text-primary hover:underline underline-offset-4"
                >
                  {application.roleTitle}
                </Link>
              </h2>
              <p className="text-sm text-muted-foreground">{application.companyName}</p>
            </div>
            <ApplicationStatusBadge status={application.status} />
          </div>

          {application.location ? (
            <p className="text-xs text-muted-foreground">{application.location}</p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
