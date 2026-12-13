# Testing Strategy — React Frontend

## 1. Status and target tools

The test harness covers the application shell and is ready for feature tests.

| Test level | Tool | Status |
|---|---|---|
| Static type checking | TypeScript | Configured |
| Static analysis | ESLint | Configured |
| Unit and component tests | Vitest and React Testing Library | Configured |
| HTTP mocking | Mock Service Worker or equivalent | Planned |
| End-to-end tests | Playwright | Desktop and mobile shell tests configured |
| Accessibility checks | Semantic queries and keyboard checks | Shell checks implemented |
| CI quality gates | GitHub Actions | Pull request workflow configured |

## 2. Test responsibilities

### Unit tests

Test deterministic logic such as DTO mapping, schemas, formatters, filter parsing, query-key construction, and status helpers. Avoid unit tests that only reproduce implementation details.

### Component and integration tests

Render React components through the same providers used by the app. Mock at the HTTP boundary and cover:

- Loading, empty, error, and success states.
- Form validation and server error mapping.
- Search-param and route-param behavior.
- Cache invalidation after mutations.
- Keyboard interaction and accessible names.
- Atomic components with meaningful behavior or variants.

Prefer role, label, and visible-text queries. Do not make Tailwind class strings the primary behavioral assertion.

### End-to-end tests

Use a controlled backend environment or explicit network fixtures. Cover only critical cross-page journeys:

- Dashboard load and filtering.
- Create application.
- View and edit application.
- Delete with confirmation.
- Add or edit an interview.
- Direct navigation and refresh on nested routes.

Run essential journeys at representative mobile and desktop viewports.

## 3. Coverage priorities

Prioritize risk over a numeric coverage target:

1. Data-loss and destructive actions.
2. Form validation and failed mutations.
3. Routing and URL state.
4. API contract mapping.
5. Accessibility-critical interactions.
6. Responsive critical paths.

## 4. Planned quality gates

Once the project is initialized, provide scripts with these stable responsibilities:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

Type checking, linting, unit/component tests, and the production build should run on each pull request. E2E tests should run for affected user journeys and in CI according to execution cost.

Install Chromium with `npx playwright install chromium` before running the browser suite locally. The suite builds and previews the production assets and exercises navigation, a direct-route refresh, and keyboard access.

## 5. Frontend/backend separation

- Frontend tests must not import or start code from the Node.js backend repository.
- Contract tests or an OpenAPI schema may be shared through a generated artifact or separately versioned package.
- Test fixtures must not silently diverge from the accepted API contract.
- Live production services and production user data must never be used by automated tests.
