import { Link, useParams } from 'react-router'
import { PageIntro } from '../../../../components/templates/PageIntro'

export function ScheduleInterviewPage() {
  const { applicationId } = useParams()

  return (
    <PageIntro
      title="Schedule interview"
      description="The interview scheduling form is pending setup."
    >
      {applicationId ? (
        <Link
          to={`/applications/${applicationId}/interviews`}
          className="mt-2 inline-flex min-h-target items-center rounded-control font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          Back to interviews
        </Link>
      ) : null}
    </PageIntro>
  )
}
