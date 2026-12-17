import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppProviders } from '../../../../app/providers'
import { AppRoutes } from '../../../../app/router'
import sampleApplications from '../../data/applications.json'
import type { JobApplicationDto } from '../../domain/model'

function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

function renderNewApplicationRoute() {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={['/applications/new']}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  )
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('NewApplicationPage integration', () => {
  it('renders all designed form fields with accessible defaults and no premature errors', () => {
    renderNewApplicationRoute()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Add New Application' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Track a new job opportunity and keep your pipeline organized.',
      ),
    ).toBeInTheDocument()
    expect(document.title).toBe('Add New Application | CareerCanvas')
    expect(
      screen.getByRole('link', { name: 'Back to Applications' }),
    ).toHaveAttribute('href', '/')

    const companyInput = screen.getByLabelText(/company name/i)
    const jobTitleInput = screen.getByLabelText(/job title/i)
    const locationInput = screen.getByLabelText(/location/i)
    const dateInput = screen.getByLabelText(/application date/i)
    const urlInput = screen.getByLabelText(/job url/i)
    const statusSelect = screen.getByLabelText(/application status/i)
    const descriptionTextarea = screen.getByLabelText(/job description & notes/i)

    expect(companyInput).toHaveAttribute('aria-invalid', 'false')
    expect(jobTitleInput).toHaveAttribute('aria-invalid', 'false')
    expect(locationInput).toHaveAttribute('aria-invalid', 'false')
    expect(dateInput).toHaveAttribute('type', 'date')
    expect(urlInput).toHaveAttribute('type', 'url')
    expect(statusSelect).toHaveValue('saved')
    expect(descriptionTextarea).toHaveValue('')

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Save Application' }),
    ).toBeEnabled()
  })

  it('validates required fields on submit, focuses the first invalid field, and validates URL on blur', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    renderNewApplicationRoute()

    fireEvent.click(screen.getByRole('button', { name: 'Save Application' }))

    expect(fetchSpy).not.toHaveBeenCalled()

    const companyInput = screen.getByLabelText(/company name/i)
    const jobTitleInput = screen.getByLabelText(/job title/i)

    expect(companyInput).toHaveFocus()
    expect(companyInput).toHaveAttribute('aria-invalid', 'true')
    expect(companyInput).toHaveAccessibleDescription(/please enter a company name/i)
    expect(jobTitleInput).toHaveAttribute('aria-invalid', 'true')
    expect(jobTitleInput).toHaveAccessibleDescription(/please enter a job title/i)

    fireEvent.change(companyInput, { target: { value: 'Acme Corp' } })
    expect(companyInput).toHaveAttribute('aria-invalid', 'false')

    const urlInput = screen.getByLabelText(/job url/i)
    fireEvent.change(urlInput, { target: { value: 'not-a-valid-url' } })
    expect(urlInput).toHaveAttribute('aria-invalid', 'false')

    fireEvent.blur(urlInput)
    expect(urlInput).toHaveAttribute('aria-invalid', 'true')
    expect(urlInput).toHaveAccessibleDescription(
      /enter a valid url starting with https:\/\/ or http:\/\//i,
    )

    fireEvent.change(urlInput, {
      target: { value: 'https://acme.example/careers/42' },
    })
    expect(urlInput).toHaveAttribute('aria-invalid', 'false')
  })

  it('submits a normalized payload via POST /api/applications and navigates to the details page', async () => {
    let capturedBody: unknown = null
    let resolvePost: ((response: Response) => void) | undefined

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation((input, init) => {
        const url = typeof input === 'string' ? input : input.toString()
        const method = (init?.method ?? 'GET').toUpperCase()

        if (method === 'POST' && url === '/api/applications') {
          capturedBody =
            typeof init?.body === 'string' ? JSON.parse(init.body) : null
          return new Promise<Response>((resolve) => {
            resolvePost = resolve
          })
        }

        return Promise.resolve(createJsonResponse(sampleApplications))
      })

    renderNewApplicationRoute()

    fireEvent.change(screen.getByLabelText(/company name/i), {
      target: { value: '  Acme Corp  ' },
    })
    fireEvent.change(screen.getByLabelText(/job title/i), {
      target: { value: '  Senior Product Designer  ' },
    })
    fireEvent.change(screen.getByLabelText(/location/i), {
      target: { value: 'San Francisco, CA (Remote)' },
    })
    fireEvent.change(screen.getByLabelText(/application date/i), {
      target: { value: '2026-12-17' },
    })
    fireEvent.change(screen.getByLabelText(/job url/i), {
      target: { value: 'https://acme.example/careers/design-lead' },
    })
    fireEvent.change(screen.getByLabelText(/application status/i), {
      target: { value: 'interview' },
    })
    fireEvent.change(screen.getByLabelText(/job description & notes/i), {
      target: { value: 'Lead design systems and cross-functional UX reviews.' },
    })

    const submitButton = screen.getByRole('button', { name: 'Save Application' })
    fireEvent.click(submitButton)

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
    expect(capturedBody).toEqual({
      companyName: 'Acme Corp',
      roleTitle: 'Senior Product Designer',
      status: 'interview',
      location: 'San Francisco, CA (Remote)',
      appliedAt: '2026-12-17T00:00:00.000Z',
      jobUrl: 'https://acme.example/careers/design-lead',
      description: 'Lead design systems and cross-functional UX reviews.',
    })

    const createdDto: JobApplicationDto = {
      id: 'app-099',
      companyName: 'Acme Corp',
      roleTitle: 'Senior Product Designer',
      status: 'interview',
      location: 'San Francisco, CA (Remote)',
      workMode: null,
      jobUrl: 'https://acme.example/careers/design-lead',
      salaryRange: null,
      description: 'Lead design systems and cross-functional UX reviews.',
      notes: null,
      appliedAt: '2026-12-17T00:00:00.000Z',
      createdAt: '2026-12-17T18:00:00.000Z',
      updatedAt: '2026-12-17T18:00:00.000Z',
    }

    resolvePost?.(createJsonResponse({ data: createdDto }, 201))

    expect(
      await screen.findByText('Senior Product Designer at Acme Corp'),
    ).toBeInTheDocument()
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/applications',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('maps server validation errors to fields, preserves entered values, and clears error on cancel', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString()
      const method = (init?.method ?? 'GET').toUpperCase()

      if (method === 'POST' && url === '/api/applications') {
        return createJsonResponse(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'The request is invalid.',
              details: [
                {
                  field: 'companyName',
                  message: 'An active application for this company already exists.',
                },
              ],
            },
          },
          422,
        )
      }

      if (method === 'GET' && url === '/api/applications') {
        return createJsonResponse(sampleApplications)
      }

      return createJsonResponse({ error: { message: 'Not found' } }, 404)
    })

    renderNewApplicationRoute()

    const companyInput = screen.getByLabelText(/company name/i)
    const jobTitleInput = screen.getByLabelText(/job title/i)

    fireEvent.change(companyInput, { target: { value: 'Cedarline Labs' } })
    fireEvent.change(jobTitleInput, { target: { value: 'Staff Frontend Engineer' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save Application' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('The request is invalid.')
    expect(companyInput).toHaveAttribute('aria-invalid', 'true')
    expect(companyInput).toHaveAccessibleDescription(
      /an active application for this company already exists/i,
    )
    expect(companyInput).toHaveValue('Cedarline Labs')
    expect(jobTitleInput).toHaveValue('Staff Frontend Engineer')

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Application Overview' }),
    ).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })
})
