# System Flows — Frontend User and Data Journeys

## 1. Status

All flows are planned. The frontend and Node.js backend are separate applications connected over HTTP.

## 2. Data flow

```mermaid
flowchart LR
  U[User] --> P[Feature presentation pages & components]
  P --> R[Presentation Redux slice & selectors]
  P --> D[Domain use cases & rules]
  R --> D
  D --> M[Model entities & DTO mappers]
  M --> C[Typed frontend API client]
  C --> B[External Node.js API]
  B --> C
  C --> M
  M --> D
  D --> R
  R --> P
  P --> U
```

The browser never imports backend modules. API DTOs cross the HTTP boundary, are normalized into feature models in `model/`, processed through `domain/` rules and use cases, and surfaced to UI components through `presentation/` (including presentation-level Redux slices and selectors).

## 3. Dashboard flow

1. The user opens `/`.
2. The page parses and validates search parameters.
3. The query layer requests `/applications` from the external API.
4. The page renders a loading skeleton without shifting the main layout.
5. On success, the page renders metrics and the filtered list.
6. Search or filter changes update the URL and query key.
7. Empty results distinguish between no saved applications and no matches for the current filters.
8. Request failures show a concise explanation and retry action while preserving URL state.

## 4. Create and edit flow

1. The user opens the new or edit route.
2. The form initializes empty values or values loaded from the API.
3. Client validation catches immediate input issues.
4. A mutation sends the normalized request to the backend.
5. While pending, duplicate submission is prevented and progress is announced accessibly.
6. Validation errors are mapped to fields; general errors appear at form level.
7. On success, relevant cached queries are refreshed and the router navigates to the details page.
8. On recoverable failure, the user's values remain intact.

## 5. Delete flow

1. The user invokes delete from details or a list action.
2. A confirmation dialog names the application and explains permanence.
3. The frontend submits `DELETE /applications/:applicationId` only after confirmation.
4. On success, cached collection data is updated and the user returns to the dashboard.
5. On failure, the item remains visible and the error can be retried.

## 6. Interview flow

1. The details page loads the application and interview list.
2. The user creates or edits an interview through a focused form or dialog.
3. Successful mutations refresh the interview timeline and any affected application summary.
4. Dates are exchanged as ISO 8601 values and displayed in the user's locale and time zone.

## 7. Exceptional states

- `400` or `422`: show field-level validation where possible.
- `401`: start the agreed authentication recovery flow when authentication exists.
- `403`: explain that the action is unavailable without presenting a retry loop.
- `404`: render a route-level not-found state for missing resources.
- `409`: explain the conflict and refresh stale data when safe.
- `429`: honor `Retry-After` when provided.
- Network or `5xx`: show a retry option and keep recoverable local input.

## 8. Backend coordination requirements

Before integrating a flow, the frontend and backend projects must agree on endpoint paths, CORS, validation constraints, error envelopes, pagination, date semantics, and authentication. The API specification in this repository is provisional until that agreement is recorded.
