# Design System — Atomic Design with Tailwind CSS

## 1. Status and intent

Tailwind CSS provides the shell's utilities and theme tokens in `src/styles/index.css`. All visual and UI design decisions are governed by the design prototypes and visual direction in `docs/design_media/` (see `docs/SPECIFICATION.md` Section 3). The components below guide future feature work. Atomic Design defines each level by its composition responsibility.

## 2. Atomic hierarchy

| Level | Responsibility | Examples |
|---|---|---|
| Atoms | Smallest reusable primitives, without feature data access | `Button`, `Input`, `Label`, `Icon`, `Badge`, `Spinner` |
| Molecules | Small groups of atoms with one UI purpose | `SearchField`, `FormField`, `StatusSelect`, `MetricCard` |
| Organisms | Complete reusable sections that may accept feature data and callbacks | `ApplicationForm`, `ApplicationList`, `FilterBar`, `InterviewTimeline` |
| Templates | Responsive page structure and shared layout slots | `AppLayout`, `FormPageTemplate`, `DetailsPageTemplate` |
| Pages | Route-level composition, URL state, and data orchestration | `DashboardPage`, `ApplicationDetailsPage` |

Rules:

- Lower levels never import higher levels.
- Atoms and molecules do not fetch data or depend on React Router.
- Pages own route params and search params.
- Organisms receive data and callbacks unless a feature-specific container has a strong reason to own a query.
- Prefer semantic component names over visual names such as `GreenButton`.

## 3. Tailwind conventions

- Define colors, typography, spacing, radii, shadows, and breakpoints as theme tokens.
- Use utility classes in JSX as the default styling method.
- Extract a React component when markup, behavior, or an accessibility contract repeats.
- Use a variant helper for components with several intentional visual variants.
- Use a class-merging helper only where consumer overrides are supported.
- Avoid arbitrary values when an existing or reusable token fits.
- Keep global CSS limited to Tailwind imports, base element styles, CSS variables, and exceptional browser behavior.

## 4. Initial visual direction

`docs/design_media/` is the main folder containing all design prototypes (`job_applications_dashboard/`, `add_new_job/`, `job_details_interviews/`) and the visual direction (`job_application_tracker/DESIGN.md`). All design decisions—surface hierarchy, spacing, typography, status treatments, and screen layouts—must align with the screens in `docs/design_media/`: light neutral surfaces, sage as the primary accent, restrained status colors, generous whitespace, and rounded but not excessively decorative controls.

Suggested semantic tokens:

| Token | Suggested value | Purpose |
|---|---|---|
| `background` | `#F4FBF5` | Page canvas |
| `surface` | `#FFFFFF` | Cards and panels |
| `foreground` | `#161D1A` | Primary text |
| `muted-foreground` | `#434842` | Secondary text |
| `primary` | `#4B614C` | Primary actions and focus accents |
| `primary-soft` | `#D0E9CF` | Selected and low-emphasis states |
| `secondary-soft` | `#DBDEFD` | Secondary accents |
| `danger` | `#BA1A1A` | Destructive actions and errors |
| `danger-soft` | `#FFDAD6` | Error surfaces |
| `border` | `#C3C8C0` | Dividers and control borders |

These values must be checked in actual component combinations. A token name does not guarantee sufficient contrast.

## 5. Responsive layout

- Start with a single-column layout at the smallest supported viewport.
- Introduce multi-column forms and desktop tables only when space permits.
- Use cards or a purpose-built compact list on small screens rather than forcing a wide table.
- Keep primary content within a centered maximum-width container.
- Avoid device-specific assumptions; test content wrapping and zoom as well as nominal breakpoints.

## 6. Accessibility requirements

- Meet WCAG 2.2 AA contrast and interaction requirements.
- Use native controls and semantic HTML before adding ARIA.
- Every form control has a programmatically associated label and useful error message.
- Interactive targets should be at least 44 by 44 CSS pixels where practical.
- Provide visible `focus-visible` styles and logical keyboard order.
- Never communicate status by color alone.
- Respect reduced-motion preferences.
- Dialogs must manage initial focus, focus containment, Escape behavior, and focus restoration; use an accessible dialog primitive rather than implementing these details casually.
- Loading feedback should not repeatedly interrupt screen readers.

## 7. Component API principles

- Forward refs where consumers need native focus or measurement.
- Preserve native element props when wrapping native controls.
- Expose `disabled`, loading, error, and empty states explicitly.
- Keep destructive actions visually and semantically distinct.
- Test shared components by role and user behavior rather than internal class names.
