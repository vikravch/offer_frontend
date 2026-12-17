import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import type { ApiErrorDetail } from '../../../../api'
import { FormPageTemplate } from '../../../../components/templates/FormPageTemplate'
import type { CreateApplicationInput } from '../../domain/model'
import {
  ApplicationForm,
  type ApplicationFormErrors,
  type ApplicationFormField,
} from '../components'
import {
  createApplication,
  setApplicationsError,
  useApplicationsDispatch,
} from '../redux'

const FORM_FIELDS = new Set<ApplicationFormField>([
  'companyName',
  'roleTitle',
  'location',
  'appliedAt',
  'jobUrl',
  'status',
  'description',
])

function mapServerFieldErrors(
  details?: readonly ApiErrorDetail[],
): ApplicationFormErrors {
  if (!details || details.length === 0) {
    return {}
  }

  const mapped: ApplicationFormErrors = {}
  for (const detail of details) {
    if (
      detail.field &&
      FORM_FIELDS.has(detail.field as ApplicationFormField) &&
      !mapped[detail.field as ApplicationFormField]
    ) {
      mapped[detail.field as ApplicationFormField] = detail.message
    }
  }
  return mapped
}

export function NewApplicationPage() {
  const dispatch = useApplicationsDispatch()
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [serverFieldErrors, setServerFieldErrors] =
    useState<ApplicationFormErrors>({})
  const hadSubmitErrorRef = useRef(false)

  useEffect(() => {
    return () => {
      if (hadSubmitErrorRef.current) {
        dispatch(setApplicationsError(null))
      }
    }
  }, [dispatch])

  async function handleSubmit(input: CreateApplicationInput) {
    setIsSubmitting(true)
    setSubmitError(null)
    setServerFieldErrors({})
    hadSubmitErrorRef.current = false

    try {
      const action = await dispatch(createApplication(input))
      if (createApplication.fulfilled.match(action)) {
        void navigate(`/applications/${action.payload.id}`)
        return
      }

      hadSubmitErrorRef.current = true
      const payload = action.payload
      setServerFieldErrors(mapServerFieldErrors(payload?.details))
      setSubmitError(
        payload?.message ??
          action.error.message ??
          'Could not save the application. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleCancel() {
    if (hadSubmitErrorRef.current) {
      dispatch(setApplicationsError(null))
      hadSubmitErrorRef.current = false
    }
    void navigate('/')
  }

  return (
    <FormPageTemplate
      title="Add New Application"
      subtitle="Track a new job opportunity and keep your pipeline organized."
      backTo="/"
      backLabel="Back to Applications"
    >
      <ApplicationForm
        isSubmitting={isSubmitting}
        submitError={submitError}
        serverFieldErrors={serverFieldErrors}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </FormPageTemplate>
  )
}
