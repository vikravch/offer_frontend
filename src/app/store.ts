import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import { createHttpApplicationsRepository } from '../features/applications/data'
import {
  createApplicationsUseCases,
  type ApplicationsUseCases,
} from '../features/applications/domain'
import { applicationsReducer } from '../features/applications/presentation/redux'
import { interviewsReducer } from '../features/interviews/presentation/redux'

const rootReducer = combineReducers({
  applications: applicationsReducer,
  interviews: interviewsReducer,
})

export type RootState = ReturnType<typeof rootReducer>

export interface AppStoreDependencies {
  applicationsUseCases: ApplicationsUseCases
}

export interface CreateAppStoreOptions {
  preloadedState?: Partial<RootState>
  dependencies?: Partial<AppStoreDependencies>
}

function createDefaultDependencies(): AppStoreDependencies {
  return {
    applicationsUseCases: createApplicationsUseCases(
      createHttpApplicationsRepository(),
    ),
  }
}

export function createAppStore(options: CreateAppStoreOptions = {}) {
  const defaultDependencies = createDefaultDependencies()
  const extraArgument: AppStoreDependencies = {
    applicationsUseCases:
      options.dependencies?.applicationsUseCases ??
      defaultDependencies.applicationsUseCases,
  }

  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument },
      }),
    ...(options.preloadedState !== undefined
      ? { preloadedState: options.preloadedState }
      : {}),
  })
}

export const appStore = createAppStore()

export type AppStore = ReturnType<typeof createAppStore>
export type AppDispatch = AppStore['dispatch']

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
