import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { PageIntro } from '../../../../components/templates/PageIntro'
import { ApplicationStatusBadge } from '../components'
import {
  fetchApplicationById,
  selectApplicationById,
  useApplicationsDispatch,
  useApplicationsSelector,
} from '../redux'

export function ApplicationDetailsPage() {
  const { applicationId } = useParams()
  const dispatch = useApplicationsDispatch()
  const application = useApplicationsSelector((state) =>
    selectApplicationById(state, applicationId),
  )

  useEffect(() => {
    if (applicationId && !application) {
      void dispatch(fetchApplicationById(applicationId))
    }
  }, [application, applicationId, dispatch])

  return (
    <PageIntro
      title="Application details"
      description={
        application
          ? `${application.roleTitle} at ${application.companyName}`
          : 'Application details and the interview timeline are pending setup.'
      }
    >
      {application ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <ApplicationStatusBadge status={application.status} />
            {application.location ? (
              <span className="text-sm text-muted-foreground">
                {application.location}
              </span>
            ) : null}
            {application.workMode ? (
              <span className="text-sm capitalize text-muted-foreground">
                {application.workMode}
              </span>
            ) : null}
            {application.salaryRange ? (
              <span className="text-sm text-muted-foreground">
                {application.salaryRange}
              </span>
            ) : null}
          </div>

          {application.description ? (
            <p className="text-sm text-foreground">{application.description}</p>
          ) : null}

          {application.notes ? (
            <p className="text-sm text-muted-foreground">{application.notes}</p>
          ) : null}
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
