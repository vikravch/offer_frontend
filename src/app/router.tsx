import { Route, Routes } from 'react-router'
import { AppLayout } from '../components/templates/AppLayout'
import {
  ApplicationDetailsPage,
  DashboardPage,
  EditApplicationPage,
  NewApplicationPage,
} from '../features/applications/presentation/pages'
import {
  InterviewsPage,
  ScheduleInterviewPage,
} from '../features/interviews/presentation/pages'
import { NotFoundPage } from '../pages/NotFoundPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="applications/new" element={<NewApplicationPage />} />
        <Route path="applications/:applicationId" element={<ApplicationDetailsPage />} />
        <Route path="applications/:applicationId/edit" element={<EditApplicationPage />} />
        <Route path="applications/:applicationId/interviews" element={<InterviewsPage />} />
        <Route
          path="applications/:applicationId/interviews/new"
          element={<ScheduleInterviewPage />}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
