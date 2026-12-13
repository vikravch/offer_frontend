# API Specification — Frontend Integration Contract

## 1. Ownership and status

The API is **not implemented in this repository**. It will be built and deployed as a separate Node.js project. This document is the proposed contract needed by the React frontend and must be synchronized with the backend project before implementation.

The frontend reads the API origin from `VITE_API_BASE_URL` and must not assume that the frontend and backend share an origin.

## 2. Proposed endpoints

| Method | Path | Purpose | Backend status |
|---|---|---|---|
| `GET` | `/health` | Read service health | To be defined externally |
| `GET` | `/applications` | List and filter applications | To be defined externally |
| `POST` | `/applications` | Create an application | To be defined externally |
| `GET` | `/applications/:applicationId` | Read one application | To be defined externally |
| `PATCH` | `/applications/:applicationId` | Partially update an application | To be defined externally |
| `DELETE` | `/applications/:applicationId` | Delete an application | To be defined externally |
| `GET` | `/applications/:applicationId/interviews` | List interviews | To be defined externally |
| `POST` | `/applications/:applicationId/interviews` | Create an interview | To be defined externally |
| `PATCH` | `/applications/:applicationId/interviews/:interviewId` | Update an interview | To be defined externally |
| `DELETE` | `/applications/:applicationId/interviews/:interviewId` | Delete an interview | To be defined externally |

## 3. Transport conventions

- JSON request and response bodies use `Content-Type: application/json`.
- Timestamps use ISO 8601 UTC strings.
- Identifiers are opaque strings.
- Collection filters are query parameters, for example `?status=interview&query=frontend&page=1&pageSize=20`.
- The backend must explicitly allow the frontend origin through CORS in local and deployed environments.
- Authentication, if introduced, must be designed in both projects before implementation. Do not store long-lived secrets in frontend code or `localStorage`.

## 4. Proposed envelopes

Successful single-resource response:

```json
{
  "data": {
    "id": "app_123"
  }
}
```

Successful collection response:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 0
  }
}
```

Error response:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid.",
    "details": [
      {
        "field": "companyName",
        "message": "Company name is required."
      }
    ],
    "requestId": "req_123"
  }
}
```

Expected error codes include `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, and `INTERNAL_ERROR`.

## 5. Proposed application model

```ts
type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn';

interface JobApplicationDto {
  id: string;
  companyName: string;
  roleTitle: string;
  status: ApplicationStatus;
  location: string | null;
  workMode: 'remote' | 'hybrid' | 'onsite' | null;
  jobUrl: string | null;
  salaryRange: string | null;
  description: string | null;
  notes: string | null;
  appliedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
```

Create requests omit server-owned fields. Patch requests include only changed editable fields. Exact validation limits must be agreed with the backend and shared through an OpenAPI schema or generated client when the contract stabilizes.

## 6. Frontend client behavior

- Centralize base URL, headers, JSON parsing, timeouts, and error normalization in `src/api/client.ts`.
- Feature modules own endpoint functions and query keys.
- Abort requests when their owning screen no longer needs them where supported.
- Do not retry validation, authorization, or not-found failures automatically.
- Keep user-entered form values after recoverable server errors.
- Mock the HTTP boundary in frontend tests; do not import backend implementation code.
