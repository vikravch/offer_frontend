import { BrowserRouter } from 'react-router'
import { AppProviders } from './providers'
import { AppRoutes } from './router'
import { appStore } from './store'

export function App() {
  return (
    <AppProviders store={appStore}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProviders>
  )
}
