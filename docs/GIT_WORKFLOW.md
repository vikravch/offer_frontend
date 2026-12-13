# Git Workflow — Branches, Commits, Pull Requests, and Releases

## 1. Current status

This directory is not currently initialized as a Git repository. The workflow below becomes applicable after Git and project tooling are initialized.

The React frontend and Node.js backend should use separate repositories, histories, release processes, environment configuration, and deployment pipelines.

## 2. Branching model

- `main` is stable and deployable.
- Use short-lived branches from `main`.
- Suggested names: `feat/<slug>`, `fix/<slug>`, `docs/<slug>`, `test/<slug>`, and `chore/<slug>`.
- Keep a branch focused on one coherent change.

## 3. Commit convention

Use Conventional Commits:

```text
<type>(<optional-scope>): <imperative summary>
```

Common types are `feat`, `fix`, `docs`, `refactor`, `test`, and `chore`. Keep the first line concise and use the body to explain motivation or tradeoffs when needed.

## 4. Pull request checklist

- [ ] The change has a focused purpose and an understandable description.
- [ ] Type checking, linting, tests, and the production build pass when those tools exist.
- [ ] New UI covers loading, empty, error, and success states as relevant.
- [ ] Keyboard use, accessible names, focus behavior, and responsive layouts were checked.
- [ ] API changes are coordinated with the separate backend repository.
- [ ] Environment examples contain no secrets.
- [ ] Relevant documentation is updated.
- [ ] Screenshots or recordings are included for meaningful visual changes.

## 5. Safety rules

- Do not commit `.env.local`, tokens, credentials, build output, coverage output, or dependency directories.
- Do not commit or push unless the user explicitly requests it.
- Do not force-push, rewrite shared history, or run destructive resets without explicit approval.
- Coordinate breaking API contract changes across the frontend and backend repositories before release.

## 6. Release guidance

- Build the frontend into static assets and deploy it independently from the API.
- Configure the host with an SPA fallback to `index.html`.
- Supply `VITE_API_BASE_URL` at build time for the target environment.
- Verify CORS and authentication against the deployed frontend origin.
- Prefer backward-compatible backend changes so the two projects can be deployed independently.
