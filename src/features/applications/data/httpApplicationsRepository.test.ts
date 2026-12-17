import { describe, expect, it, vi } from 'vitest'
import type { JobApplicationDto } from '../domain/model'
import {
  ApplicationNotFoundError,
  createHttpApplicationsRepository,
} from './index'

const sampleDtos: JobApplicationDto[] = [
  {
    id: 'app-001',
    companyName: 'Cedarline Labs',
    roleTitle: 'Frontend Engineer',
    status: 'saved',
    location: null,
    workMode: null,
    jobUrl: 'https://cedarline.example/careers/frontend-engineer',
    salaryRange: null,
    description: 'Build accessible components for a customer dashboard.',
    notes: null,
    appliedAt: null,
    createdAt: '2026-12-08T09:00:00Z',
    updatedAt: '2026-12-08T09:00:00Z',
  },
  {
    id: 'app-003',
    companyName: 'Paper Current',
    roleTitle: 'Product Designer',
    status: 'interview',
    location: 'Europe',
    workMode: 'remote',
    jobUrl: 'https://papercurrent.example/careers/product-designer',
    salaryRange: '€60,000–€75,000 per year',
    description: 'Design onboarding and account management flows.',
    notes: 'Portfolio review scheduled for December 10.',
    appliedAt: '2026-11-25T10:00:00Z',
    createdAt: '2026-11-25T10:00:00Z',
    updatedAt: '2026-12-07T13:20:00Z',
  },
]

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

describe('httpApplicationsRepository', () => {
  it('loads and maps a raw JSON array from GET /applications', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(sampleDtos))
    const repository = createHttpApplicationsRepository({
      baseUrl: 'http://127.0.0.1:3007',
      fetch: fetchMock,
    })

    const applications = await repository.list()

    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3007/applications',
      expect.objectContaining({ method: 'GET' }),
    )
    expect(applications).toHaveLength(2)
    expect(applications[0]?.companyName).toBe('Cedarline Labs')
    expect(applications[1]?.status).toBe('interview')
  })

  it('supports enveloped { data } collection responses and applies filters', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ data: sampleDtos }))
    const repository = createHttpApplicationsRepository({
      baseUrl: '/api',
      fetch: fetchMock,
    })

    const filtered = await repository.list({ status: 'interview', query: 'paper' })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/applications?status=interview&query=paper',
      expect.objectContaining({ method: 'GET' }),
    )
    expect(filtered.map((item) => item.id)).toEqual(['app-003'])
  })

  it('resolves getById for both single-object and collection-fallback backend responses', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ data: sampleDtos[1] }))
      .mockResolvedValueOnce(jsonResponse(sampleDtos))
      .mockResolvedValueOnce(jsonResponse(sampleDtos))

    const repository = createHttpApplicationsRepository({
      baseUrl: 'http://127.0.0.1:3007',
      fetch: fetchMock,
    })

    const single = await repository.getById('app-003')
    expect(single.companyName).toBe('Paper Current')

    const fromArray = await repository.getById('app-001')
    expect(fromArray.companyName).toBe('Cedarline Labs')

    await expect(repository.getById('app-999')).rejects.toBeInstanceOf(
      ApplicationNotFoundError,
    )
  })

  it('maps HTTP 404 responses on getById, update, and remove to ApplicationNotFoundError', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ error: { message: 'Not found' } }, 404))
      .mockResolvedValueOnce(jsonResponse({ error: { message: 'Not found' } }, 404))
      .mockResolvedValueOnce(jsonResponse({ error: { message: 'Not found' } }, 404))

    const repository = createHttpApplicationsRepository({
      baseUrl: '/api',
      fetch: fetchMock,
    })

    await expect(repository.getById('missing')).rejects.toBeInstanceOf(
      ApplicationNotFoundError,
    )
    await expect(
      repository.update('missing', { status: 'offer' }),
    ).rejects.toBeInstanceOf(ApplicationNotFoundError)
    await expect(repository.remove('missing')).rejects.toBeInstanceOf(
      ApplicationNotFoundError,
    )
  })

  it('supports create, update, and remove HTTP mutations', async () => {
    const createdDto: JobApplicationDto = {
      ...sampleDtos[0]!,
      id: 'app-007',
      companyName: 'Solstice AI',
      roleTitle: 'UI Engineer',
    }
    const updatedDto: JobApplicationDto = {
      ...createdDto,
      status: 'interview',
    }

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(createdDto, 201))
      .mockResolvedValueOnce(jsonResponse({ data: updatedDto }, 200))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))

    const repository = createHttpApplicationsRepository({
      baseUrl: '/api',
      fetch: fetchMock,
    })

    const created = await repository.create({
      companyName: 'Solstice AI',
      roleTitle: 'UI Engineer',
      status: 'saved',
    })
    expect(created.id).toBe('app-007')
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      '/api/applications',
      expect.objectContaining({ method: 'POST' }),
    )

    const updated = await repository.update('app-007', { status: 'interview' })
    expect(updated.status).toBe('interview')
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      '/api/applications/app-007',
      expect.objectContaining({ method: 'PATCH' }),
    )

    await repository.remove('app-007')
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      '/api/applications/app-007',
      expect.objectContaining({ method: 'DELETE' }),
    )
  })

  it('rejects malformed payloads at the API boundary', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse([{ id: 'bad', status: 'invalid' }]))

    const repository = createHttpApplicationsRepository({
      baseUrl: '/api',
      fetch: fetchMock,
    })

    await expect(repository.list()).rejects.toThrow(/Invalid application DTO/)
  })
})
