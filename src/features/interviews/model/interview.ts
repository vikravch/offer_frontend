export const INTERVIEW_TYPES = [
  'screening',
  'technical',
  'system-design',
  'behavioral',
  'final',
  'other',
] as const

export type InterviewType = (typeof INTERVIEW_TYPES)[number]

export const INTERVIEW_STATUSES = [
  'scheduled',
  'completed',
  'cancelled',
  'rescheduled',
] as const

export type InterviewStatus = (typeof INTERVIEW_STATUSES)[number]

export interface Interview {
  id: string
  applicationId: string
  title: string
  type: InterviewType
  status: InterviewStatus
  scheduledAt: string
  interviewerName: string | null
  meetingUrl: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateInterviewInput {
  applicationId: string
  title: string
  type: InterviewType
  status: InterviewStatus
  scheduledAt: string
  interviewerName?: string | null
  meetingUrl?: string | null
  notes?: string | null
}

export type UpdateInterviewInput = Partial<Omit<CreateInterviewInput, 'applicationId'>>
