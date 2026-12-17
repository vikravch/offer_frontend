import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeftIcon } from '../atoms/Icons'

export interface FormPageTemplateProps {
  title: string
  subtitle: string
  backTo: string
  backLabel: string
  children: ReactNode
}

export function FormPageTemplate({
  title,
  subtitle,
  backTo,
  backLabel,
  children,
}: FormPageTemplateProps) {
  return (
    <div className="mx-auto w-full max-w-4xl pb-6 md:pb-12">
      <title>{`${title} | CareerCanvas`}</title>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-[2rem] md:leading-10">
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <Link
          to={backTo}
          className="inline-flex min-h-target items-center gap-1.5 self-start rounded-control text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:underline underline-offset-4 sm:self-auto"
        >
          <ArrowLeftIcon className="h-4 w-4 shrink-0" />
          <span>{backLabel}</span>
        </Link>
      </div>

      <div className="rounded-card border border-surface-highest/60 bg-surface p-6 shadow-[0_4px_16px_rgba(61,68,64,0.06)] md:p-8">
        {children}
      </div>
    </div>
  )
}
