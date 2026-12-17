import { Link, useParams } from 'react-router'
import { PageIntro } from '../../../../components/templates/PageIntro'
import { ApplicationStatusBadge } from '../components'
import {
  selectApplicationById,
  useApplicationsSelector,
} from '../redux'

export function ApplicationDetailsPage() {
  const { applicationId } = useParams()
  const application = useApplicationsSelector((state) =>
    selectApplicationById(state, applicationId),
  )

  return (
    <PageIntro
      title="Application details"
      description="Application details and the interview timeline are pending setup."
    >
      {application ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="font-semibold text-foreground">
            {application.roleTitle} at {application.companyName}
          </span>
          <ApplicationStatusBadge status={application.status} />
        </div>
      ) : null}

      {applicationId ? (
        <div className="mt-4 flex flex-wrap gap-4">
          <Link
            to={`/applications/${applicationId}/edit`}
            className="inline-flex min-h-target items-center rounded-control font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Edit application
          </Link>
          <Link
            to={`/applications/${applicationId}/interviews`}
            className="inline-flex min-h-target items-center rounded-control font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            View interviews
          </Link>
        </div>
      ) : null}
    </PageIntro>
  )
}
