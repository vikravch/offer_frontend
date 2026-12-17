# Job Application Tracker Frontend

CareerCanvas is the browser frontend for a job application tracker. The first milestone provides the responsive application shell, route placeholders, and development tooling. Dashboard data, application forms, and interview tracking are planned for the next milestones.

## Stack

- React with strict TypeScript
- Vite
- React Router
- Tailwind CSS
- Clean Architecture feature modules (`model`, `domain`, `presentation`)
- Redux Toolkit and React Redux at the presentation level
- Atomic Design shared component organization
- TanStack Query for server state
- Vitest, React Testing Library, and Playwright

The separate Node.js backend will communicate with this frontend over HTTP.

## Getting started

Use Node.js 22.13+ on the 22.x line, or Node.js 24+.

```bash
npm ci
npm run dev
```

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright builds and serves the production assets, then checks the shell at desktop and mobile widths. When deploying the build, configure the static host to serve `index.html` for frontend route requests so direct links and refreshes work.

## Documentation

- [Product and frontend specification](docs/SPECIFICATION.md)
- [Application routes and navigation](docs/APPLICATION_MAP.md)
- [Proposed external API contract](docs/API_SPECIFICATION.md)
- [Atomic Design and Tailwind system](docs/DESIGN_SYSTEM.md)
- [User and data flows](docs/SYSTEM_FLOWS.md)
- [Testing strategy](docs/TESTING_STRATEGY.md)
- [Git and release workflow](docs/GIT_WORKFLOW.md)
- [Design prototypes (visual source of truth)](docs/design_media/)
- [Visual direction](docs/design_media/job_application_tracker/DESIGN.md)

## Backend configuration

The frontend will read the backend base URL from:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

The current shell runs without backend configuration. For API integration, copy `.env.example` to `.env.local` and set the public backend URL. Keep secrets out of browser environment variables. The API paths and payloads are provisional until agreed with the backend project.
