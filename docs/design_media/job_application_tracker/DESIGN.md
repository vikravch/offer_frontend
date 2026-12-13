---
name: Job Application Tracker
status: shell-implemented
implementation: React + Tailwind CSS
colors:
  background: '#f4fbf5'
  surface: '#ffffff'
  surface-muted: '#eef5ef'
  foreground: '#161d1a'
  foreground-muted: '#434842'
  border: '#c3c8c0'
  primary: '#4b614c'
  primary-soft: '#d0e9cf'
  secondary-soft: '#dbdefd'
  danger: '#ba1a1a'
  danger-soft: '#ffdad6'
typography:
  heading: Plus Jakarta Sans
  body: Inter
rounded:
  control: 0.75rem
  card: 1rem
  pill: 9999px
spacing:
  page-mobile: 1rem
  page-desktop: 2rem
  section: 1.5rem
---

# Job Application Tracker — Visual Direction

## Status

The React shell uses the palette, typography, and layout described here. The feature components remain design targets.

## Brand and style

The interface should feel calm, focused, and professional. Light neutral surfaces and a restrained sage accent reduce visual noise, while status colors help users scan the application pipeline. Rounded shapes and soft tonal separation are preferred, but clarity and information density take priority over decoration.

## Typography

- Use Plus Jakarta Sans for display headings if the font-loading strategy is acceptable.
- Use Inter for body text and controls if available, with a robust system-font fallback.
- Keep body text at a readable size and line height; do not shrink metadata below accessible reading sizes.
- Typography must remain usable at 200% zoom.

## Layout

- Mobile first, starting from a single-column layout.
- Use a centered maximum-width container on wide screens.
- Cards are appropriate for compact screens; a data table may be introduced on wide screens when it improves scanning.
- Preserve useful density without reducing touch targets.
- Allow content to wrap rather than truncating critical company or role information.

## Tailwind mapping

Expose the frontmatter colors as semantic Tailwind theme tokens rather than scattering raw hex values through JSX. Components should consume names such as `bg-background`, `bg-surface`, `text-foreground`, `text-muted-foreground`, `border-border`, and `bg-primary` according to the installed Tailwind version's configuration model.

## Core component direction

### Buttons

- Primary: sage fill with a contrast-checked text color.
- Secondary: quiet surface or outline treatment.
- Destructive: danger treatment and explicit action label.
- All variants: visible keyboard focus, disabled and pending states, and adequate target size.

### Inputs

- Persistent labels, clear borders, and nearby error text.
- Focus and error states must not rely on color alone.
- Preserve entered values after recoverable submission failures.

### Status badges

- Compact pill shape with text labels.
- Each status has a stable semantic treatment.
- Do not use the primary action color for every status.

### Application cards and tables

- Emphasize company, role, and current status.
- Keep dates, location, and work mode secondary but readable.
- Make row actions keyboard accessible and avoid hover-only disclosure.

### Dialogs

- Use them for short, focused tasks or destructive confirmation.
- Prefer a dedicated route for long create and edit forms.
- Use an accessible dialog primitive with correct focus behavior.

## Motion and feedback

- Motion should clarify state changes and remain brief.
- Respect `prefers-reduced-motion`.
- Use skeletons sparingly and keep layouts stable while loading.
- Toasts may confirm completed actions but must not be the only place important errors are shown.

## Design validation checklist

- Check WCAG 2.2 AA contrast for every actual foreground/background pairing.
- Test keyboard navigation and focus visibility.
- Test mobile widths, wide screens, zoom, long text, and empty data.
- Test loading, validation, offline, server-error, and destructive-action states.
- Verify both left-to-right and future localization constraints before freezing layouts.
