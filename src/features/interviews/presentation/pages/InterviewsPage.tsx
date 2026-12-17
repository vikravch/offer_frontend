import { Link, useParams } from 'react-router'
import { PageIntro } from '../../../../components/templates/PageIntro'
import { InterviewTimeline } from '../components'
import {
  selectInterviewsByApplicationId,
  useInterviewsSelector,
} from '../redux'

export function InterviewsPage() {
  const { applicationId } = useParams()
  const interviews = useInterviewsSelector((state) =>
    selectInterviewsByApplicationId(state, applicationId),
  )

  return (
    <>
      <PageIntro
        title="Interviews"
        description="Track and manage interview rounds for this application."
      >
        {applicationId ? (
          <div className="mt-4 flex flex-wrap gap-4">
            <Link
              to={`/applications/${applicationId}/interviews/new`}
              className="inline-flex min-h-target items-center rounded-control font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              Schedule interview
            </Link>
            <Link
              to={`/applications/${applicationId}`}
              className="inline-flex min-h-target items-center rounded-control font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              Back to application
            </Link>
          </div>
        ) : null}
      </PageIntro>

      <InterviewTimeline interviews={interviews} />
    </>
  )
}
