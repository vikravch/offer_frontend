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

## 3. Technical direction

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

## 4. Target source structure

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

## 5. Architecture rules

1. This repository must not contain Node.js backend routes, database adapters, secrets, or server-only business logic.
2. All backend communication goes through the typed API client in `src/api/` and feature-level API modules.
3. The backend base URL comes from `VITE_API_BASE_URL`; do not hard-code deployment URLs.
4. Server DTOs are validated or mapped at the API boundary before use in the UI.
5. Clean Architecture dependencies point strictly inward: `presentation` may depend on `domain` and `model`; `domain` may depend only on `model`; `model` has no dependencies on outer layers, React, or Redux.
6. Redux belongs strictly at the presentation level (`features/<feature>/presentation/redux/` for slices, selectors, and hooks; `src/app/store.ts` for root store composition). Keep transient UI-only state local to components when it does not need to be shared.
7. Feature route pages live in `features/<feature>/presentation/pages/` and coordinate URL state, presentation Redux state, and server state without duplicating reusable controls.
8. Atomic dependencies point upward only: atoms may be used by molecules, molecules by organisms, organisms by templates, and templates by pages. Lower levels must not import higher levels.
9. Tailwind classes are the default styling mechanism. Repeated semantic patterns should become components or theme tokens rather than copied class strings.

## 6. TypeScript policy

- Enable `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes` where tooling permits.
- Avoid explicit `any`; use `unknown` at untrusted boundaries and narrow it safely.
- Do not use `@ts-ignore` or `@ts-nocheck` as routine fixes.
- Keep domain-facing types separate from raw API response types when their shapes differ.

## 7. Environment contract

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

Only variables prefixed with `VITE_` are exposed to browser code. They must never contain credentials or private keys. Local values belong in an ignored `.env.local`; a safe `.env.example` should document required variables.
