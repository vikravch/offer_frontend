import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type PropsWithChildren } from 'react'
import { Provider } from 'react-redux'
import { createAppStore, type AppStore } from './store'

interface AppProvidersProps extends PropsWithChildren {
  store?: AppStore
}

export function AppProviders({ children, store }: AppProvidersProps) {
  const [defaultStore] = useState(() => createAppStore())
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false } },
      }),
  )

  return (
    <Provider store={store ?? defaultStore}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  )
}
