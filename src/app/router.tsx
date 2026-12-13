import { Route, Routes } from 'react-router'
import { AppLayout } from '../components/templates/AppLayout'
import { ApplicationDetailsPage } from '../pages/ApplicationDetailsPage'
import { DashboardPage } from '../pages/DashboardPage'
import { EditApplicationPage } from '../pages/EditApplicationPage'
import { NewApplicationPage } from '../pages/NewApplicationPage'
import { NotFoundPage } from '../pages/NotFoundPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="applications/new" element={<NewApplicationPage />} />
        <Route path="applications/:applicationId" element={<ApplicationDetailsPage />} />
        <Route path="applications/:applicationId/edit" element={<EditApplicationPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
