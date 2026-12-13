import type { ReactNode } from 'react'

interface PageIntroProps {
  title: string
  description: string
  children?: ReactNode
}

export function PageIntro({ title, description, children }: PageIntroProps) {
  return (
    <>
      <title>{`${title} | CareerCanvas`}</title>
      <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <div className="mt-section max-w-2xl rounded-card border border-border bg-surface p-5 sm:p-6">
        <p className="text-muted-foreground">{description}</p>
        {children}
      </div>
    </>
  )
}
