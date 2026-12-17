import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import { applicationsReducer } from '../features/applications/presentation/redux'
import { interviewsReducer } from '../features/interviews/presentation/redux'

const rootReducer = combineReducers({
  applications: applicationsReducer,
  interviews: interviewsReducer,
})

export type RootState = ReturnType<typeof rootReducer>

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    ...(preloadedState !== undefined ? { preloadedState } : {}),
  })
}

export type AppStore = ReturnType<typeof createAppStore>
export type AppDispatch = AppStore['dispatch']

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
