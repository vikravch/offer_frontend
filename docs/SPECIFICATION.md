# Job Application Tracker — Product and Frontend Specification

## 1. Document status

The React foundation is implemented. The remaining product features below describe the V1 target.

| Area | Target | Status |
|---|---|---|
| Frontend foundation | React, TypeScript, and Vite | Implemented |
| Architecture | Clean Architecture feature modules (`model`, `domain`, `presentation`) | Implemented |
| Presentation state | Redux Toolkit (`presentation/redux` slices and selectors) | Implemented |
| Routing | React Router | Shell and feature route placeholders implemented |
| Styling | Tailwind CSS | Theme and shell styles implemented |
| Design prototypes | `docs/design_media/` (visual direction and screen prototypes) | Authoritative design source of truth |
| Component organization | Atomic Design (shared UI) + feature presentation components | Foundation directories and shell components implemented |
| Backend | Separate Node.js project | Out of scope for this repository |
| Job application tracking | Dashboard and CRUD user interface | Planned |
| Interview tracking | Multiple interviews per application | Planned |
| Automated tests and CI | Unit, integration, and E2E coverage | Shell tests and pull request workflow configured |
| AI career tools | CV, cover letter, and interview assistance | Future |

## 2. Product summary

The Job Application Tracker will be a mobile-first single-page application for organizing job applications and interview activity. This repository owns only the browser frontend. Business data will be loaded from a separately deployed Node.js backend through an HTTP API.

### V1 scope

- Dashboard with search, filters, summary metrics, and application cards or table rows.
- Create, view, edit, and delete job applications.
- Track status, notes, links, dates, location, work mode, and compensation details.
- Dedicated application details page.
- Create, edit, and delete interview rounds.
- Loading, empty, error, offline, and not-found states.
- Responsive and keyboard-accessible user experience.

### Future scope

- Job-specific CV versions.
- Cover-letter generation.
- Interview preparation content.
- Document export.

## 3. Design prototypes and visual source of truth

`docs/design_media/` is the **main folder containing all design prototypes** for CareerCanvas and serves as the **single source of truth for all UI and visual design decisions**. Every decision about layout, information hierarchy, component structure, color tokens, typography, spacing, icons, and responsive chrome must be based on the screens and visual direction in `docs/design_media/`.

### Prototype inventory

| Path | Contents | Covers / target routes | Key UI patterns defined |
|---|---|---|---|
| `docs/design_media/job_application_tracker/` | `DESIGN.md` | Global visual direction | Color palette, `Plus Jakarta Sans` + `Inter` typography, radii, spacing, Tailwind semantic token mapping, component direction, motion, and WCAG 2.2 AA validation checklist |
| `docs/design_media/job_applications_dashboard/` | `screen.png`, `code.html` | Dashboard (`/`) | Sticky `CareerCanvas` top app bar with `+ Add Job` CTA, mobile bottom navigation, `Application Overview` KPI card (`Active`, `Interviews`, `Offers`, `Response Rate`) + upcoming-interview momentum line, `AI Career Copilot` coming-soon teaser card, status filter pills (`All`, `Active`, `Saved`, `Applied`, `Interview`, `Offer`, `Rejected`), search input, and applications list/table with company monogram, status pills, next interview, progress indicator, and edit/delete actions |
| `docs/design_media/add_new_job/` | `screen.png`, `code.html` | Create & edit application (`/applications/new`, `/applications/:applicationId/edit`) | Centered form card (`Add New Application`), back link, responsive 2-column icon-prefixed inputs (`Company Name *`, `Job Title *`, `Location`, `Application Date`, `Job URL`, `Application Status`), `Job Description & Notes` textarea, and `Cancel` / `Save Application` footer actions |
| `docs/design_media/job_details_interviews/` | `screen.png`, `code.html` | Application details & interviews (`/applications/:applicationId`, `/applications/:applicationId/interviews`, `/applications/:applicationId/interviews/new`) | Job header summary card with monogram, status selector, `Edit Job` CTA, and 4 quick-metric tiles (`Salary Range`, `Job Type`, `Next Milestone`, `Contact Person`); 2-column desktop layout with `Recruitment Pipeline` stepper and `Interviews & Meetings` cards (completed notes, upcoming highlight, preparation checklist, `Reschedule` / `Join Meeting` actions) alongside `About the Role` and `Attached Documents` sidebar cards |

### Design decision rules

1. **Prototypes first**: Before building or modifying any screen or UI component, consult the matching `screen.png` and `code.html` in `docs/design_media/` along with `docs/design_media/job_application_tracker/DESIGN.md`.
2. **Consistency for unprototyped states**: For states or views not explicitly drawn in `docs/design_media/` (such as loading skeletons, empty states, error/offline banners, not-found pages, and confirmation dialogs), derive visual styling, surface hierarchy, radii, typography, and spacing strictly from the tokens and patterns established in `docs/design_media/`.
3. **Production translation**: Implement prototype visuals using React, TypeScript, Atomic Design components, and Tailwind CSS theme tokens in `src/styles/index.css`. Do not copy prototype CDN scripts, inline DOM scripts, hardcoded demo data, or inaccessible markup verbatim.
4. **Scope alignment**: Respect V1 vs. future scope boundaries when translating prototype screens (for example, `AI Career Copilot` and document upload/CV variants remain clearly marked as future/coming-soon capabilities until scheduled, and navigation items must match active routes in `docs/APPLICATION_MAP.md`).
5. **Accessibility and responsiveness**: Where a prototype shows a wide desktop layout (such as the dashboard table), preserve its visual language while ensuring responsive mobile adaptation (cards/compact lists) and WCAG 2.2 AA compliance per `docs/DESIGN_SYSTEM.md`.
6. **Updating designs**: Any intentional design change or new screen prototype must be added to or updated in `docs/design_media/` so it remains the canonical design reference.

## 4. Technical direction

The intended frontend stack is:

- React with strict TypeScript.
- Vite for local development and production builds.
- React Router for client-side routing and nested layouts.
- Tailwind CSS for utility-first styling and design tokens.
- Redux Toolkit and React Redux for presentation-level feature state, slices, and memoized selectors.
- A server-state library such as TanStack Query for API caching and mutations.
- React Hook Form and a schema validator such as Zod for forms and boundary validation.
- Vitest and React Testing Library for automated tests.
- Playwright for critical end-to-end journeys.

Redux Toolkit, React Redux, TanStack Query, Vitest, React Testing Library, and Playwright are installed. Form and schema libraries remain recommendations for the feature work.

## 5. Target source structure

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   ├── providers.tsx
│   └── store.ts
├── components/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   └── templates/
├── pages/
│   └── NotFoundPage.tsx
├── features/
│   ├── applications/
│   │   ├── model/
│   │   ├── domain/
│   │   └── presentation/
│   │       ├── pages/
│   │       ├── components/
│   │       └── redux/
│   └── interviews/
│       ├── model/
│       ├── domain/
│       └── presentation/
│           ├── pages/
│           ├── components/
│           └── redux/
├── api/
│   ├── client.ts
│   └── types.ts
├── hooks/
├── lib/
├── styles/
│   └── index.css
├── test/
└── main.tsx
```

Each feature is organized by Clean Architecture layers:

- `model/`: Pure domain entity types, value objects, input contracts, API DTOs, and DTO-to-model mappers. Has no dependencies on `domain/`, `presentation/`, React, or Redux.
- `domain/`: Repository interfaces (ports), use cases, and pure business rules (such as filtering, metrics computation, and chronological sorting). Depends only on `model/`.
- `presentation/`: Feature UI and presentation state:
  - `pages/`: Route-level pages for the feature, composing templates, feature components, and presentation Redux state.
  - `components/`: Feature-specific UI components.
  - `redux/`: Feature Redux Toolkit slices, memoized selectors (calling domain rules where appropriate), and feature-scoped typed hooks.

Reusable cross-feature visual components belong in the Atomic Design hierarchy under `src/components/`. App-level fallback routes such as `NotFoundPage` live in `src/pages/`. The root Redux store in `src/app/store.ts` combines feature reducers and is provided through `src/app/providers.tsx`.

## 6. Architecture rules

1. This repository must not contain Node.js backend routes, database adapters, secrets, or server-only business logic.
2. All backend communication goes through the typed API client in `src/api/` and feature-level API modules.
3. The backend base URL comes from `VITE_API_BASE_URL`; do not hard-code deployment URLs.
4. Server DTOs are validated or mapped at the API boundary before use in the UI.
5. Clean Architecture dependencies point strictly inward: `presentation` may depend on `domain` and `model`; `domain` may depend only on `model`; `model` has no dependencies on outer layers, React, or Redux.
6. Redux belongs strictly at the presentation level (`features/<feature>/presentation/redux/` for slices, selectors, and hooks; `src/app/store.ts` for root store composition). Keep transient UI-only state local to components when it does not need to be shared.
7. Feature route pages live in `features/<feature>/presentation/pages/` and coordinate URL state, presentation Redux state, and server state without duplicating reusable controls.
8. Atomic dependencies point upward only: atoms may be used by molecules, molecules by organisms, organisms by templates, and templates by pages. Lower levels must not import higher levels.
9. Tailwind classes are the default styling mechanism. Repeated semantic patterns should become components or theme tokens rather than copied class strings.
10. All UI and visual design decisions must follow the design prototypes and visual direction in `docs/design_media/`.

## 7. TypeScript policy

- Enable `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes` where tooling permits.
- Avoid explicit `any`; use `unknown` at untrusted boundaries and narrow it safely.
- Do not use `@ts-ignore` or `@ts-nocheck` as routine fixes.
- Keep domain-facing types separate from raw API response types when their shapes differ.

## 8. Environment contract

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

Only variables prefixed with `VITE_` are exposed to browser code. They must never contain credentials or private keys. Local values belong in an ignored `.env.local`; a safe `.env.example` should document required variables.
