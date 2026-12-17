import type { Interview } from '../model'

export function sortInterviewsByDate(interviews: readonly Interview[]): Interview[] {
  return [...interviews].sort(
    (left, right) => Date.parse(left.scheduledAt) - Date.parse(right.scheduledAt),
  )
}

export function getUpcomingInterviews(
  interviews: readonly Interview[],
  referenceTimestampMs: number = Date.now(),
): Interview[] {
  return sortInterviewsByDate(interviews).filter(
    (interview) =>
      interview.status !== 'cancelled' &&
      interview.status !== 'completed' &&
      Date.parse(interview.scheduledAt) >= referenceTimestampMs,
  )
}
