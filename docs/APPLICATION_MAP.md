# Application Map — React Router Routes and Navigation

## 1. Status

The route tree and shared layout are implemented. Application screens are placeholders for the responsibilities below.

| Path | Route component | Feature / location | Responsibility | Status |
|---|---|---|---|---|
| `/` | `DashboardPage` | `features/applications/presentation/pages` | Metrics, search, filters, and application list | Placeholder (Redux-connected) |
| `/applications/new` | `NewApplicationPage` | `features/applications/presentation/pages` | Create an application | Placeholder |
| `/applications/:applicationId` | `ApplicationDetailsPage` | `features/applications/presentation/pages` | Application details and links to edit/interviews | Placeholder (Redux-connected) |
| `/applications/:applicationId/edit` | `EditApplicationPage` | `features/applications/presentation/pages` | Edit an application | Placeholder |
| `/applications/:applicationId/interviews` | `InterviewsPage` | `features/interviews/presentation/pages` | Application interview timeline and round management | Placeholder (Redux-connected) |
| `/applications/:applicationId/interviews/new` | `ScheduleInterviewPage` | `features/interviews/presentation/pages` | Schedule a new interview round | Placeholder |
| `*` | `NotFoundPage` | `src/pages` | Unknown route recovery | Implemented |

The frontend must not define `/api/*` routes. Those endpoints belong to the separate Node.js backend.

## 2. Target route tree

```text
AppProviders (Redux Provider + QueryClientProvider)
└── BrowserRouter
    └── AppLayout
        ├── /                                             DashboardPage (applications)
        ├── /applications/new                             NewApplicationPage (applications)
        ├── /applications/:applicationId                  ApplicationDetailsPage (applications)
        ├── /applications/:applicationId/edit             EditApplicationPage (applications)
        ├── /applications/:applicationId/interviews       InterviewsPage (interviews)
        ├── /applications/:applicationId/interviews/new   ScheduleInterviewPage (interviews)
        └── *                                             NotFoundPage (shared)
```

Define the route configuration in `src/app/router.tsx`. Feature pages live under `src/features/<feature>/presentation/pages/`, while global fallback pages live in `src/pages/`. `AppLayout` is an Atomic Design template that renders shared navigation, the main landmark, global feedback, and React Router's `Outlet`.

## 3. Page responsibilities

### Dashboard

- Store shareable search and filter state in URL search parameters.
- Request the application collection from the backend.
- Render explicit loading, empty, error, and populated states.
- Link to create and details routes; avoid imperative navigation when a link is semantically correct.

### New application

- Render a reusable application form organism.
- Validate user input before submission.
- Submit through the API layer, surface field or request errors, then navigate to the created application or dashboard.

### Application details

- Read `applicationId` from route params.
- Fetch the application and its interviews.
- Provide links or actions for edit, delete, status changes, and interview management.
- Render a route-level not-found state when the backend returns `404`.

### Edit application

- Load existing values and reuse the application form organism.
- Preserve unsaved input when a recoverable request fails.
- Navigate back to details after a successful update.

### Interviews and scheduling

- Read `applicationId` from route params in `InterviewsPage` and `ScheduleInterviewPage`.
- Display chronologically sorted interview rounds via the `interviews` presentation Redux selectors and `InterviewTimeline` component.
- Provide navigation between the application details page, interview timeline, and interview scheduling form.

## 4. Navigation and URL conventions

- Use plural, lowercase nouns and kebab-case static path segments.
- Treat route params and search params as untrusted input.
- Use `NavLink` for navigation with an active state and `Link` for ordinary in-app links.
- Keep filters bookmarkable, for example `/?status=interview&query=frontend`.
- Preserve relevant search parameters when moving between compatible views.
- Configure the production host to return `index.html` for unknown browser paths so client-side routes work after refresh.

## 5. Responsive navigation

- Mobile: compact header, touch-friendly controls, and optional bottom navigation only if validated by product needs.
- Tablet and desktop: persistent header and a centered content container.
- All viewports: skip link, visible focus styles, semantic landmarks, and no navigation that depends only on hover.
