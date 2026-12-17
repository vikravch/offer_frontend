import { describe, expect, it } from 'vitest'
import { createAppStore } from '../../../../app/store'
import type { Interview } from '../../model'
import {
  removeInterview,
  selectInterviewsByApplicationId,
  setInterviewsForApplication,
  upsertInterview,
} from './index'

const laterInterview: Interview = {
  id: 'int_2',
  applicationId: 'app_1',
  title: 'System Design',
  type: 'system-design',
  status: 'scheduled',
  scheduledAt: '2026-02-20T14:00:00Z',
  interviewerName: 'Alex Kim',
  meetingUrl: null,
  notes: null,
  createdAt: '2026-02-01T10:00:00Z',
  updatedAt: '2026-02-01T10:00:00Z',
}

const earlierInterview: Interview = {
  id: 'int_1',
  applicationId: 'app_1',
  title: 'Recruiter Screen',
  type: 'screening',
  status: 'completed',
  scheduledAt: '2026-02-10T10:00:00Z',
  interviewerName: 'Jordan Lee',
  meetingUrl: null,
  notes: null,
  createdAt: '2026-02-01T10:00:00Z',
  updatedAt: '2026-02-01T10:00:00Z',
}

describe('interviews redux and domain selectors', () => {
  it('stores, sorts chronologically, upserts, and removes interviews per application', () => {
    const store = createAppStore()

    store.dispatch(
      setInterviewsForApplication({
        applicationId: 'app_1',
        interviews: [laterInterview, earlierInterview],
      }),
    )

    const sorted = selectInterviewsByApplicationId(store.getState(), 'app_1')
    expect(sorted.map((item) => item.id)).toEqual(['int_1', 'int_2'])

    store.dispatch(
      upsertInterview({
        ...laterInterview,
        status: 'completed',
      }),
    )
    expect(
      selectInterviewsByApplicationId(store.getState(), 'app_1')[1]?.status,
    ).toBe('completed')

    store.dispatch(
      removeInterview({ applicationId: 'app_1', interviewId: 'int_1' }),
    )
    expect(
      selectInterviewsByApplicationId(store.getState(), 'app_1').map(
        (item) => item.id,
      ),
    ).toEqual(['int_2'])
  })
})
