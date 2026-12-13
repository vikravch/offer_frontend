import { Link } from 'react-router'
import { PageIntro } from '../components/templates/PageIntro'

export function NotFoundPage() {
  return (
    <PageIntro title="Page not found" description="Check the address or return to your applications.">
      <Link
        to="/"
        className="mt-2 inline-flex min-h-target items-center rounded-control font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
      >
        Back to applications
      </Link>
    </PageIntro>
  )
}
