import { describe, expect, it } from 'vitest'
import { createAppStore } from '../../../../app/store'
import {
  computeApplicationMetrics,
  filterApplications,
} from '../../domain'
import type { JobApplication } from '../../model'
import {
  resetFilters,
  selectApplicationMetrics,
  selectFilteredApplications,
  setApplications,
  setSearchQuery,
  setStatusFilter,
} from './index'

const sampleApplications: JobApplication[] = [
  {
    id: 'app_1',
    companyName: 'Acme Corp',
    roleTitle: 'Senior Frontend Engineer',
    status: 'interview',
    location: 'Berlin',
    workMode: 'hybrid',
    jobUrl: null,
    salaryRange: null,
    description: null,
    notes: null,
    appliedAt: '2026-01-10T10:00:00Z',
    createdAt: '2026-01-10T10:00:00Z',
    updatedAt: '2026-01-10T10:00:00Z',
  },
  {
    id: 'app_2',
    companyName: 'Northstar Labs',
    roleTitle: 'Staff UI Engineer',
    status: 'offer',
    location: 'Remote',
    workMode: 'remote',
    jobUrl: null,
    salaryRange: null,
    description: null,
    notes: null,
    appliedAt: '2026-01-12T10:00:00Z',
    createdAt: '2026-01-12T10:00:00Z',
    updatedAt: '2026-01-12T10:00:00Z',
  },
  {
    id: 'app_3',
    companyName: 'OldCo',
    roleTitle: 'React Developer',
    status: 'rejected',
    location: 'Munich',
    workMode: 'onsite',
    jobUrl: null,
    salaryRange: null,
    description: null,
    notes: null,
    appliedAt: '2026-01-01T10:00:00Z',
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: '2026-01-01T10:00:00Z',
  },
]

describe('applications redux and domain selectors', () => {
  it('filters applications and computes metrics through domain rules', () => {
    const store = createAppStore()
    store.dispatch(setApplications(sampleApplications))

    expect(selectApplicationMetrics(store.getState())).toEqual(
      computeApplicationMetrics(sampleApplications),
    )
    expect(selectApplicationMetrics(store.getState())).toEqual({
      total: 3,
      active: 2,
      interviews: 1,
      offers: 1,
    })

    store.dispatch(setStatusFilter('interview'))
    expect(selectFilteredApplications(store.getState())).toEqual(
      filterApplications(sampleApplications, { status: 'interview', query: '' }),
    )
    expect(selectFilteredApplications(store.getState())).toHaveLength(1)

    store.dispatch(setSearchQuery('northstar'))
    expect(selectFilteredApplications(store.getState())).toHaveLength(0)

    store.dispatch(resetFilters())
    expect(selectFilteredApplications(store.getState())).toHaveLength(3)
  })
})
