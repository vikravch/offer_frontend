import { NavLink } from 'react-router'

export function AppHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex min-h-18 max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-gutter py-3 sm:px-gutter-wide">
        <span className="font-heading text-xl font-extrabold tracking-tight text-primary">
          CareerCanvas
        </span>
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-2">
          <NavLink
            end
            to="/"
            className="inline-flex min-h-target items-center rounded-control px-3 text-sm font-semibold text-muted-foreground hover:bg-surface-muted aria-[current=page]:bg-primary-soft aria-[current=page]:text-foreground"
          >
            Applications
          </NavLink>
          <NavLink
            to="/applications/new"
            className="inline-flex min-h-target items-center rounded-control bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover aria-[current=page]:bg-primary-hover"
          >
            New application
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
