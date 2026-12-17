import { useId, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircleIcon,
  BadgeIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  FlagIcon,
  LinkIcon,
  MapPinIcon,
} from '../../../../components/atoms/Icons'
import { FormField } from '../../../../components/molecules/FormField'
import type { ApplicationStatus, CreateApplicationInput } from '../../domain/model'

export type ApplicationFormField =
  | 'companyName'
  | 'roleTitle'
  | 'location'
  | 'appliedAt'
  | 'jobUrl'
  | 'status'
  | 'description'

export interface ApplicationFormValues {
  companyName: string
  roleTitle: string
  location: string
  appliedAt: string
  jobUrl: string
  status: ApplicationStatus
  description: string
}

export type ApplicationFormErrors = Partial<Record<ApplicationFormField, string>>

export interface ApplicationFormProps {
  initialValues?: Partial<ApplicationFormValues>
  submitLabel?: string
  submittingLabel?: string
  isSubmitting?: boolean
  submitError?: string | null
  serverFieldErrors?: ApplicationFormErrors
  onSubmit: (input: CreateApplicationInput) => void | Promise<void>
  onCancel: () => void
}

const APPLICATION_STATUS_OPTIONS: ReadonlyArray<{
  value: ApplicationStatus
  label: string
}> = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interviewing' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

const FIELD_ORDER: readonly ApplicationFormField[] = [
  'companyName',
  'roleTitle',
  'location',
  'appliedAt',
  'jobUrl',
  'status',
  'description',
]

const FIELD_LABELS: Record<ApplicationFormField, string> = {
  companyName: 'Company Name',
  roleTitle: 'Job Title',
  location: 'Location',
  appliedAt: 'Application Date',
  jobUrl: 'Job URL',
  status: 'Application Status',
  description: 'Job Description & Notes',
}

function buildInitialValues(
  initialValues?: Partial<ApplicationFormValues>,
): ApplicationFormValues {
  return {
    companyName: initialValues?.companyName ?? '',
    roleTitle: initialValues?.roleTitle ?? '',
    location: initialValues?.location ?? '',
    appliedAt: initialValues?.appliedAt ?? '',
    jobUrl: initialValues?.jobUrl ?? '',
    status: initialValues?.status ?? 'saved',
    description: initialValues?.description ?? '',
  }
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function isValidIsoDateInput(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const [yearPart, monthPart, dayPart] = value.split('-')
  const year = Number(yearPart)
  const month = Number(monthPart)
  const day = Number(dayPart)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}

function validateField(
  field: ApplicationFormField,
  values: ApplicationFormValues,
): string | undefined {
  switch (field) {
    case 'companyName':
      return values.companyName.trim().length === 0
        ? 'Please enter a company name.'
        : undefined
    case 'roleTitle':
      return values.roleTitle.trim().length === 0
        ? 'Please enter a job title.'
        : undefined
    case 'jobUrl': {
      const trimmed = values.jobUrl.trim()
      if (!trimmed) return undefined
      return isValidHttpUrl(trimmed)
        ? undefined
        : 'Enter a valid URL starting with https:// or http://.'
    }
    case 'appliedAt': {
      const trimmed = values.appliedAt.trim()
      if (!trimmed) return undefined
      return isValidIsoDateInput(trimmed)
        ? undefined
        : 'Please enter a valid application date.'
    }
    default:
      return undefined
  }
}

function validateAllFields(values: ApplicationFormValues): ApplicationFormErrors {
  const errors: ApplicationFormErrors = {}
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values)
    if (message) {
      errors[field] = message
    }
  }
  return errors
}

function toNullableTrimmed(value: string): string | null {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function toIsoUtcDate(dateValue: string): string | null {
  const trimmed = dateValue.trim()
  if (!trimmed) return null
  return `${trimmed}T00:00:00.000Z`
}

function getControlClassName(
  hasError: boolean,
  extraClasses: string,
): string {
  const stateClasses = hasError
    ? 'border-danger bg-danger-soft/25 focus:border-danger focus:ring-danger'
    : 'border-border bg-background focus:border-primary focus:ring-primary'

  return `min-h-12 w-full rounded-control border text-base text-foreground placeholder:text-muted-foreground/75 transition-colors focus:ring-1 md:text-sm ${stateClasses} ${extraClasses}`
}

export function ApplicationForm({
  initialValues,
  submitLabel = 'Save Application',
  submittingLabel = 'Saving…',
  isSubmitting = false,
  submitError = null,
  serverFieldErrors,
  onSubmit,
  onCancel,
}: ApplicationFormProps) {
  const idPrefix = useId()
  const [values, setValues] = useState<ApplicationFormValues>(() =>
    buildInitialValues(initialValues),
  )
  const [clientErrors, setClientErrors] = useState<ApplicationFormErrors>({})
  const [dismissedServerErrors, setDismissedServerErrors] = useState<
    Partial<Record<ApplicationFormField, boolean>>
  >({})
  const [dirtyFields, setDirtyFields] = useState<
    Partial<Record<ApplicationFormField, boolean>>
  >({})
  const [liveAnnouncement, setLiveAnnouncement] = useState('')

  const companyNameRef = useRef<HTMLInputElement>(null)
  const roleTitleRef = useRef<HTMLInputElement>(null)
  const locationRef = useRef<HTMLInputElement>(null)
  const appliedAtRef = useRef<HTMLInputElement>(null)
  const jobUrlRef = useRef<HTMLInputElement>(null)
  const statusRef = useRef<HTMLSelectElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)

  const fieldRefs: Record<
    ApplicationFormField,
    { current: HTMLElement | null }
  > = {
    companyName: companyNameRef,
    roleTitle: roleTitleRef,
    location: locationRef,
    appliedAt: appliedAtRef,
    jobUrl: jobUrlRef,
    status: statusRef,
    description: descriptionRef,
  }

  function getFieldId(field: ApplicationFormField): string {
    return `${idPrefix}-${field}`
  }

  function getErrorId(field: ApplicationFormField): string {
    return `${idPrefix}-${field}-error`
  }

  function getFieldError(field: ApplicationFormField): string | undefined {
    if (clientErrors[field]) {
      return clientErrors[field]
    }
    if (!dismissedServerErrors[field] && serverFieldErrors?.[field]) {
      return serverFieldErrors[field]
    }
    return undefined
  }

  function handleFieldChange<K extends ApplicationFormField>(
    field: K,
    nextValue: ApplicationFormValues[K],
  ) {
    const nextValues = { ...values, [field]: nextValue }
    setValues(nextValues)
    setDirtyFields((prev) => ({ ...prev, [field]: true }))

    if (serverFieldErrors?.[field]) {
      setDismissedServerErrors((prev) => ({ ...prev, [field]: true }))
    }

    if (clientErrors[field]) {
      const nextError = validateField(field, nextValues)
      setClientErrors((prev) => {
        if (!nextError) {
          const updated = { ...prev }
          delete updated[field]
          return updated
        }
        return { ...prev, [field]: nextError }
      })
      if (!nextError) {
        setLiveAnnouncement('')
      }
    }
  }

  function handleFieldBlur(field: ApplicationFormField) {
    if (!dirtyFields[field]) {
      return
    }
    const nextError = validateField(field, values)
    setClientErrors((prev) => {
      if (!nextError) {
        const updated = { ...prev }
        delete updated[field]
        return updated
      }
      return { ...prev, [field]: nextError }
    })

    if (nextError) {
      setLiveAnnouncement(`${FIELD_LABELS[field]}: ${nextError}`)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) {
      return
    }

    const nextErrors = validateAllFields(values)
    setClientErrors(nextErrors)
    setDismissedServerErrors({})

    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field])
    if (firstInvalidField) {
      setLiveAnnouncement('')
      fieldRefs[firstInvalidField].current?.focus()
      return
    }

    setLiveAnnouncement('Saving application.')
    const payload: CreateApplicationInput = {
      companyName: values.companyName.trim(),
      roleTitle: values.roleTitle.trim(),
      status: values.status,
      location: toNullableTrimmed(values.location),
      appliedAt: toIsoUtcDate(values.appliedAt),
      jobUrl: toNullableTrimmed(values.jobUrl),
      description: toNullableTrimmed(values.description),
    }

    void onSubmit(payload)
  }

  const companyNameError = getFieldError('companyName')
  const roleTitleError = getFieldError('roleTitle')
  const locationError = getFieldError('location')
  const appliedAtError = getFieldError('appliedAt')
  const jobUrlError = getFieldError('jobUrl')
  const statusError = getFieldError('status')
  const descriptionError = getFieldError('description')

  return (
    <form className="space-y-6" method="post" noValidate onSubmit={handleSubmit}>
      <div aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      {submitError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-control border border-danger/30 bg-danger-soft p-4 text-sm font-medium text-danger-soft-foreground"
        >
          <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <p>{submitError}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField
          id={getFieldId('companyName')}
          label="Company Name"
          required
          error={companyNameError}
          errorId={getErrorId('companyName')}
          leadingIcon={<BuildingIcon className="h-[1.125rem] w-[1.125rem]" />}
        >
          <input
            ref={companyNameRef}
            id={getFieldId('companyName')}
            name="companyName"
            type="text"
            required
            autoComplete="organization"
            enterKeyHint="next"
            placeholder="e.g. Acme Corp"
            value={values.companyName}
            onChange={(event) =>
              handleFieldChange('companyName', event.target.value)
            }
            onBlur={() => handleFieldBlur('companyName')}
            aria-invalid={companyNameError ? 'true' : 'false'}
            aria-describedby={
              companyNameError ? getErrorId('companyName') : undefined
            }
            className={getControlClassName(Boolean(companyNameError), 'ps-10 pe-4 py-3')}
          />
        </FormField>

        <FormField
          id={getFieldId('roleTitle')}
          label="Job Title"
          required
          error={roleTitleError}
          errorId={getErrorId('roleTitle')}
          leadingIcon={<BadgeIcon className="h-[1.125rem] w-[1.125rem]" />}
        >
          <input
            ref={roleTitleRef}
            id={getFieldId('roleTitle')}
            name="roleTitle"
            type="text"
            required
            autoComplete="organization-title"
            enterKeyHint="next"
            placeholder="e.g. Senior Product Designer"
            value={values.roleTitle}
            onChange={(event) =>
              handleFieldChange('roleTitle', event.target.value)
            }
            onBlur={() => handleFieldBlur('roleTitle')}
            aria-invalid={roleTitleError ? 'true' : 'false'}
            aria-describedby={roleTitleError ? getErrorId('roleTitle') : undefined}
            className={getControlClassName(Boolean(roleTitleError), 'ps-10 pe-4 py-3')}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField
          id={getFieldId('location')}
          label="Location"
          error={locationError}
          errorId={getErrorId('location')}
          leadingIcon={<MapPinIcon className="h-[1.125rem] w-[1.125rem]" />}
        >
          <input
            ref={locationRef}
            id={getFieldId('location')}
            name="location"
            type="text"
            enterKeyHint="next"
            placeholder="e.g. San Francisco, CA (Remote)"
            value={values.location}
            onChange={(event) =>
              handleFieldChange('location', event.target.value)
            }
            onBlur={() => handleFieldBlur('location')}
            aria-invalid={locationError ? 'true' : 'false'}
            aria-describedby={locationError ? getErrorId('location') : undefined}
            className={getControlClassName(Boolean(locationError), 'ps-10 pe-4 py-3')}
          />
        </FormField>

        <FormField
          id={getFieldId('appliedAt')}
          label="Application Date"
          error={appliedAtError}
          errorId={getErrorId('appliedAt')}
          leadingIcon={<CalendarIcon className="h-[1.125rem] w-[1.125rem]" />}
        >
          <input
            ref={appliedAtRef}
            id={getFieldId('appliedAt')}
            name="appliedAt"
            type="date"
            value={values.appliedAt}
            onChange={(event) =>
              handleFieldChange('appliedAt', event.target.value)
            }
            onBlur={() => handleFieldBlur('appliedAt')}
            aria-invalid={appliedAtError ? 'true' : 'false'}
            aria-describedby={appliedAtError ? getErrorId('appliedAt') : undefined}
            className={getControlClassName(Boolean(appliedAtError), 'ps-10 pe-4 py-3')}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <FormField
          id={getFieldId('jobUrl')}
          label="Job URL"
          error={jobUrlError}
          errorId={getErrorId('jobUrl')}
          leadingIcon={<LinkIcon className="h-[1.125rem] w-[1.125rem]" />}
        >
          <input
            ref={jobUrlRef}
            id={getFieldId('jobUrl')}
            name="jobUrl"
            type="url"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="https://company.com/careers/job-id"
            value={values.jobUrl}
            onChange={(event) => handleFieldChange('jobUrl', event.target.value)}
            onBlur={() => handleFieldBlur('jobUrl')}
            aria-invalid={jobUrlError ? 'true' : 'false'}
            aria-describedby={jobUrlError ? getErrorId('jobUrl') : undefined}
            className={getControlClassName(Boolean(jobUrlError), 'ps-10 pe-4 py-3')}
          />
        </FormField>

        <FormField
          id={getFieldId('status')}
          label="Application Status"
          error={statusError}
          errorId={getErrorId('status')}
          leadingIcon={<FlagIcon className="h-[1.125rem] w-[1.125rem]" />}
          trailingIcon={<ChevronDownIcon className="h-[1.125rem] w-[1.125rem]" />}
        >
          <select
            ref={statusRef}
            id={getFieldId('status')}
            name="status"
            value={values.status}
            onChange={(event) =>
              handleFieldChange('status', event.target.value as ApplicationStatus)
            }
            onBlur={() => handleFieldBlur('status')}
            aria-invalid={statusError ? 'true' : 'false'}
            aria-describedby={statusError ? getErrorId('status') : undefined}
            className={getControlClassName(
              Boolean(statusError),
              'appearance-none ps-10 pe-10 py-3',
            )}
          >
            {APPLICATION_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField
        id={getFieldId('description')}
        label="Job Description & Notes"
        error={descriptionError}
        errorId={getErrorId('description')}
      >
        <textarea
          ref={descriptionRef}
          id={getFieldId('description')}
          name="description"
          rows={5}
          placeholder="Paste job requirements, salary range, or personal notes here..."
          value={values.description}
          onChange={(event) =>
            handleFieldChange('description', event.target.value)
          }
          onBlur={() => handleFieldBlur('description')}
          aria-invalid={descriptionError ? 'true' : 'false'}
          aria-describedby={
            descriptionError ? getErrorId('description') : undefined
          }
          className={getControlClassName(
            Boolean(descriptionError),
            'min-h-[8.5rem] resize-y p-4',
          )}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-3 border-t border-surface-highest/50 pt-6 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-12 items-center justify-center rounded-control bg-surface-container px-6 py-3 text-sm font-medium text-secondary transition-colors hover:bg-surface-high"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
          <CheckIcon className="h-[1.125rem] w-[1.125rem] shrink-0" />
          <span>{isSubmitting ? submittingLabel : submitLabel}</span>
        </button>
      </div>
    </form>
  )
}
