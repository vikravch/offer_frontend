import { Link, NavLink } from 'react-router'
import { BriefcaseIcon, PlusIcon } from '../atoms/Icons'

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-surface-high bg-background/95 shadow-[0_1px_4px_rgba(22,29,26,0.04)] backdrop-blur-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-gutter py-2 sm:px-gutter-wide">
        <Link
          to="/"
          className="inline-flex min-h-target items-center gap-2.5 rounded-control text-primary transition-opacity hover:opacity-90"
        >
          <BriefcaseIcon className="h-6 w-6 shrink-0" />
          <span className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
            CareerCanvas
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-4">
          <NavLink
            end
            to="/"
            className="inline-flex min-h-target items-center rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground aria-[current=page]:bg-surface-muted aria-[current=page]:font-bold aria-[current=page]:text-foreground aria-[current=page]:ring-1 aria-[current=page]:ring-surface-high"
          >
            Applications
          </NavLink>
          <NavLink
            to="/applications/new"
            className="inline-flex min-h-target items-center gap-2 rounded-control bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-container aria-[current=page]:bg-primary-hover sm:px-4"
          >
            <PlusIcon className="h-4 w-4 shrink-0" />
            <span>Add Job</span>
          </NavLink>
          <span
            aria-hidden="true"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-border bg-surface-high font-heading text-xs font-bold text-primary sm:inline-flex"
          >
            JD
          </span>
        </nav>
      </div>
    </header>
  )
}
