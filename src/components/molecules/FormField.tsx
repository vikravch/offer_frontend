import type { ReactNode } from 'react'
import { AlertCircleIcon } from '../atoms/Icons'

export interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  error?: string | undefined
  errorId?: string | undefined
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  children: ReactNode
}

export function FormField({
  id,
  label,
  required = false,
  error,
  errorId,
  leadingIcon,
  trailingIcon,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-xs font-medium leading-4 text-muted-foreground"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ms-1 text-danger">
            *
          </span>
        ) : null}
      </label>

      <div className="relative">
        {leadingIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-outline"
          >
            {leadingIcon}
          </span>
        ) : null}

        {children}

        {trailingIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 end-0 flex items-center pe-3 text-outline"
          >
            {trailingIcon}
          </span>
        ) : null}
      </div>

      {error ? (
        <p
          id={errorId}
          className="flex items-start gap-1.5 text-xs font-medium text-danger"
        >
          <AlertCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <span className="sr-only">Error: </span>
            {error}
          </span>
        </p>
      ) : null}
    </div>
  )
}
