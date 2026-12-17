import type { Interview, InterviewStatus, InterviewType } from './interview'

export interface InterviewDto {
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

export function mapInterviewDtoToModel(dto: InterviewDto): Interview {
  return {
    id: dto.id,
    applicationId: dto.applicationId,
    title: dto.title.trim(),
    type: dto.type,
    status: dto.status,
    scheduledAt: dto.scheduledAt,
    interviewerName: dto.interviewerName,
    meetingUrl: dto.meetingUrl,
    notes: dto.notes,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  }
}
