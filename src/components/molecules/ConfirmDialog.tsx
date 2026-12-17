import { useEffect, useId, useRef } from 'react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  isPending?: boolean
  onConfirm: () => void
  onCancel: () => void
}

function isOutsideDialog(event: PointerEvent, dialog: HTMLDialogElement) {
  const rect = dialog.getBoundingClientRect()
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  isPending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.returnValue = ''
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || typeof HTMLDialogElement === 'undefined') return
    if ('closedBy' in HTMLDialogElement.prototype) return

    let pressedOutside = false

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutsideDialog(event, dialog)
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutsideDialog(event, dialog) && dialog.open) {
        dialog.close('')
      }
      pressedOutside = false
    }

    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('pointerup', handlePointerUp)

    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('pointerup', handlePointerUp)
    }
  }, [])

  function handleClose() {
    const dialog = dialogRef.current
    if (!dialog) return

    const result = dialog.returnValue
    dialog.returnValue = ''

    if (result === 'confirm') {
      onConfirm()
    } else if (open) {
      onCancel()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={handleClose}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-card border border-surface-high bg-surface p-6 text-foreground shadow-xl"
    >
      <h1 id={titleId} className="font-heading text-lg font-semibold text-foreground">
        {title}
      </h1>
      <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      <form method="dialog" className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          autoFocus
          disabled={isPending}
          onClick={() => dialogRef.current?.close('cancel')}
          className="inline-flex min-h-target items-center justify-center rounded-control border border-border bg-surface-muted px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-high disabled:opacity-60"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => dialogRef.current?.close('confirm')}
          className={
            destructive
              ? 'inline-flex min-h-target items-center justify-center rounded-control bg-danger px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-danger/90 disabled:opacity-60'
              : 'inline-flex min-h-target items-center justify-center rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover disabled:opacity-60'
          }
        >
          {confirmLabel}
        </button>
      </form>
    </dialog>
  )
}
