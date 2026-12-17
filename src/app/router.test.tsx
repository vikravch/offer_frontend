import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMockApplicationsRepository } from '../features/applications/data'
import { createApplicationsUseCases } from '../features/applications/domain'
import { AppProviders } from './providers'
import { AppRoutes } from './router'
import { createAppStore } from './store'

function renderRoute(path: string) {
  const store = createAppStore({
    dependencies: {
      applicationsUseCases: createApplicationsUseCases(
        createMockApplicationsRepository(),
      ),
    },
  })

  return render(
    <AppProviders store={store}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  )
}

afterEach(() => vi.restoreAllMocks())

describe('application routes', () => {
  it.each([
    ['/', 'Application Overview'],
    ['/applications/new', 'Add New Application'],
    ['/applications/app_123', 'Application details'],
    ['/applications/app_123/edit', 'Edit application'],
    ['/applications/app_123/interviews', 'Interviews'],
    ['/applications/app_123/interviews/new', 'Schedule interview'],
    ['/unknown', 'Page not found'],
  ])('renders %s with the shared layout', (path, heading) => {
    renderRoute(path)

    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1, name: heading }))
    expect(document.title).toBe(`${heading} | CareerCanvas`)
  })

  it('returns to the dashboard from a missing route', () => {
    renderRoute('/unknown')
    fireEvent.click(screen.getByRole('link', { name: 'Back to applications' }))

    expect(screen.getByRole('heading', { name: 'Application Overview' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Applications', current: 'page' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('updates the network announcement when connectivity changes', () => {
    const online = vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(true)
    renderRoute('/')
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()

    online.mockReturnValue(false)
    fireEvent(window, new Event('offline'))
    expect(status).toHaveTextContent(/you’re offline/i)

    online.mockReturnValue(true)
    fireEvent(window, new Event('online'))
    expect(status).toBeEmptyDOMElement()
  })
})
