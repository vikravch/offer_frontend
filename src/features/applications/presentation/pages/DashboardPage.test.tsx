import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../../app/providers'
import { AppRoutes } from '../../../../app/router'
import sampleApplications from '../../data/applications.json'

function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

function mockApplicationsBackend() {
  let records = sampleApplications.map((item) => ({ ...item }))

  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : input.toString()
    const method = (init?.method ?? 'GET').toUpperCase()

    if (method === 'GET' && url.endsWith('/applications')) {
      return createJsonResponse(records)
    }

    const itemMatch = /\/applications\/([^/?#]+)$/.exec(url)
    if (itemMatch?.[1]) {
      const id = decodeURIComponent(itemMatch[1])
      if (method === 'GET') {
        const found = records.find((item) => item.id === id)
        return found
          ? createJsonResponse(found)
          : createJsonResponse({ error: { message: 'Not found' } }, 404)
      }
      if (method === 'DELETE') {
        records = records.filter((item) => item.id !== id)
        return new Response(null, { status: 204 })
      }
    }

    return createJsonResponse({ error: { message: 'Unexpected route' } }, 404)
  })
}

function renderDashboard() {
  return render(
    <StrictMode>
      <AppProviders>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AppProviders>
    </StrictMode>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('DashboardPage integration', () => {
  it('loads and renders applications from the HTTP backend repository under StrictMode', async () => {
    const fetchSpy = mockApplicationsBackend()
    renderDashboard()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Application Overview' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Updated Today')).toBeInTheDocument()
    expect(screen.getByText('AI Career Copilot')).toBeInTheDocument()
    expect(screen.getByText('Coming Soon')).toBeInTheDocument()

    expect(await screen.findByText('Cedarline Labs')).toBeInTheDocument()
    expect(screen.getByText('Harbor Finch')).toBeInTheDocument()
    expect(screen.getByText('Paper Current')).toBeInTheDocument()
    expect(screen.getByText('Moss Lantern')).toBeInTheDocument()
    expect(screen.getByText('Oriel Systems')).toBeInTheDocument()
    expect(screen.getByText('Slate Meadow')).toBeInTheDocument()
    expect(screen.getByText('40%')).toBeInTheDocument()
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/applications',
      expect.objectContaining({ method: 'GET' }),
    )

    fireEvent.click(screen.getByRole('link', { name: 'Product Designer' }))
    expect(
      await screen.findByText('Product Designer at Paper Current'),
    ).toBeInTheDocument()
  })

  it('filters applications with status pills and search input and clears filters', async () => {
    mockApplicationsBackend()
    renderDashboard()
    await screen.findByText('Cedarline Labs')

    const statusGroup = screen.getByRole('group', {
      name: 'Filter applications by status',
    })
    fireEvent.click(within(statusGroup).getByRole('button', { name: 'Active' }))

    expect(screen.getByText('Cedarline Labs')).toBeInTheDocument()
    expect(screen.getByText('Paper Current')).toBeInTheDocument()
    expect(screen.queryByText('Oriel Systems')).not.toBeInTheDocument()
    expect(screen.queryByText('Slate Meadow')).not.toBeInTheDocument()

    const searchInput = screen.getByRole('searchbox', {
      name: 'Search company or role',
    })
    fireEvent.change(searchInput, { target: { value: 'nonexistent-role' } })
    expect(
      screen.getByText('No applications match your current filters.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('Oriel Systems')).toBeInTheDocument()
    expect(screen.getByText('Slate Meadow')).toBeInTheDocument()
  })

  it('confirms deletion in a native dialog before removing an application via HTTP', async () => {
    const fetchSpy = mockApplicationsBackend()
    renderDashboard()
    await screen.findByText('Cedarline Labs')

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Delete Frontend Engineer at Cedarline Labs',
      }),
    )

    const dialog = screen.getByRole('dialog', { name: 'Delete application?' })
    expect(dialog).toBeVisible()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText('Cedarline Labs')).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Delete Frontend Engineer at Cedarline Labs',
      }),
    )
    const reopenedDialog = screen.getByRole('dialog', {
      name: 'Delete application?',
    })
    fireEvent.click(
      within(reopenedDialog).getByRole('button', { name: 'Delete application' }),
    )

    await waitFor(() => {
      expect(screen.queryByText('Cedarline Labs')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Harbor Finch')).toBeInTheDocument()
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/applications/app-001',
      expect.objectContaining({ method: 'DELETE' }),
    )
  })

  it('shows an error alert and retries loading when the backend request fails', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(createJsonResponse(sampleApplications))

    renderDashboard()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/could not reach the backend server/i)

    fireEvent.click(within(alert).getByRole('button', { name: 'Retry' }))

    expect(await screen.findByText('Cedarline Labs')).toBeInTheDocument()
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })
})
