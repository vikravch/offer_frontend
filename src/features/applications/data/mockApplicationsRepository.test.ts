import { describe, expect, it } from 'vitest'
import { createApplicationsUseCases } from '../domain'
import {
  ApplicationNotFoundError,
  createMockApplicationsRepository,
  parseApplicationDtos,
} from './index'

describe('mock applications data layer', () => {
  it('loads and maps all seed applications from applications.json', async () => {
    const repository = createMockApplicationsRepository()
    const applications = await repository.list()

    expect(applications).toHaveLength(6)
    expect(applications[0]).toMatchObject({
      id: 'app-001',
      companyName: 'Cedarline Labs',
      roleTitle: 'Frontend Engineer',
      status: 'saved',
    })
  })

  it('filters applications by status and search query', async () => {
    const repository = createMockApplicationsRepository()

    const remoteOffers = await repository.list({ status: 'offer' })
    expect(remoteOffers.map((item) => item.id)).toEqual(['app-004'])

    const byCompany = await repository.list({ query: 'harbor' })
    expect(byCompany.map((item) => item.id)).toEqual(['app-002'])
  })

  it('supports getById, create, update, and remove without leaking mutations across instances', async () => {
    const repository = createMockApplicationsRepository({
      now: () => '2026-12-17T18:00:00Z',
    })
    const useCases = createApplicationsUseCases(repository)

    const existing = await useCases.getApplicationById('app-003')
    expect(existing.companyName).toBe('Paper Current')

    const created = await useCases.createApplication({
      companyName: '  Brightleaf Systems  ',
      roleTitle: '  Frontend Architect  ',
      status: 'applied',
      workMode: 'remote',
    })
    expect(created).toMatchObject({
      id: 'app-007',
      companyName: 'Brightleaf Systems',
      roleTitle: 'Frontend Architect',
      status: 'applied',
      workMode: 'remote',
      location: null,
      createdAt: '2026-12-17T18:00:00Z',
    })

    const updated = await useCases.updateApplication(created.id, {
      status: 'interview',
      notes: 'Technical screen scheduled.',
    })
    expect(updated.status).toBe('interview')
    expect(updated.notes).toBe('Technical screen scheduled.')

    await useCases.deleteApplication(created.id)
    await expect(useCases.getApplicationById(created.id)).rejects.toBeInstanceOf(
      ApplicationNotFoundError,
    )

    // Fresh instance still has the pristine 6 mock records
    const freshRepository = createMockApplicationsRepository()
    expect(await freshRepository.list()).toHaveLength(6)
  })

  it('rejects invalid DTO payloads at the data boundary', () => {
    expect(() =>
      parseApplicationDtos([{ id: 'bad-1', status: 'unknown-status' }]),
    ).toThrow(/Invalid application DTO/)
  })
})
