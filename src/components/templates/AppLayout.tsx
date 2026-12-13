import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { AppHeader } from '../organisms/AppHeader'

export function AppLayout() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  const isOnline = useOnlineStatus()

  useEffect(() => {
    if (previousPath.current !== pathname) {
      main.current?.focus()
      previousPath.current = pathname
    }
  }, [pathname])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-gutter focus:top-gutter focus:z-10 focus:inline-flex focus:min-h-target focus:items-center focus:rounded-control focus:bg-surface focus:px-4 focus:font-semibold focus:text-primary"
      >
        Skip to main content
      </a>
      <AppHeader />
      <div role="status" className={isOnline ? 'sr-only' : 'bg-primary-soft text-foreground'}>
        {isOnline ? '' : (
          <p className="mx-auto max-w-7xl px-gutter py-3 sm:px-gutter-wide">
            You’re offline. Check your internet connection.
          </p>
        )}
      </div>
      <main
        ref={main}
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-7xl px-gutter py-8 focus-visible:-outline-offset-4 sm:px-gutter-wide sm:py-12"
      >
        <Outlet />
      </main>
    </>
  )
}
