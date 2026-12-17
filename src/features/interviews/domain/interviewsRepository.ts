import type {
  CreateInterviewInput,
  Interview,
  UpdateInterviewInput,
} from '../model'

export interface InterviewsRepository {
  listByApplication(applicationId: string): Promise<Interview[]>
  create(input: CreateInterviewInput): Promise<Interview>
  update(
    applicationId: string,
    interviewId: string,
    input: UpdateInterviewInput,
  ): Promise<Interview>
  remove(applicationId: string, interviewId: string): Promise<void>
}
