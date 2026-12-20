# Portfolio Backend Completion
- Status: Implemented
- Created: 2026-12-20

## 1. Spec

### Goal and context

Complete the backend scope currently agreed in `docs/ARCHITECTURE.md`. The profile repository, services, generator contract, Server Action and summary Route Handler already exist with Jest coverage from `docs/specs/chore-service-tests-001.md`. Live AI integration is deferred. The owner supplied a resume for the application profile data.

### Scope

Complete backend integration using the existing TypeScript packages and Next.js server entry points. Retain the JSON repository and existing service contracts. UI pages, layouts, styling, hosting and deployment are outside scope.

### Requirements and acceptance criteria

#### REQ-1 — Profile retrieval

- The Server Action returns name, professional role, bio and skills from `data/profile.json` through ProfileService and ProfileRepository.
- The repository returns complete professional context for summary generation and reports missing or invalid data as a failure.
- Owner data is supplied by the owner. Do not invent qualifications.

#### REQ-2 — Summary orchestration

- A non-empty JD causes SummaryService to retrieve full context and call the generator.
- Empty or whitespace-only input is rejected before accessing the repository or generator.
- Generated summaries and JDs are not persisted.

#### REQ-3 — Generator boundary

- Retain the injectable `SummaryAIClient` boundary and explicit failure when no provider is configured.
- The generator returns a non-empty summary and only skills present in the profile. Invalid output and provider failures produce a clear generation failure.
- Live provider integration and model selection are deferred.

#### REQ-4 — Summary endpoint

- `POST /api/summary` accepts JSON containing `jobDescription: string` and returns `{ summary, relevantSkills }` on success.
- Malformed JSON, missing, non-string and blank input receive HTTP 400.
- Repository and generation failures receive HTTP 500 with a user-readable error.

#### REQ-5 — Verification

- Preserve existing Jest tests and add coverage for the profile template shape and backend composition where needed, using mocked AI responses.
- Verify successful and failed backend flows without making live AI requests in automated tests.
- Jest, TypeScript checking and linting pass.

#### REQ-6 — Resume-backed profile data

- Store the supplied resume information in `data/profile.json` without inventing qualifications.
- Include contact details, location, education dates and additional achievements alongside the professional context.
- Extend profile types and validation as needed for the additional fields. Keep the public response limited to the existing PublicProfile fields unless the owner requests otherwise.
- Preserve month-level dates without inventing specific days.

### Edge cases and failure modes

- Empty profile lists and an unrelated JD may result in an empty relevant skills list.
- A missing profile file or malformed JSON fails retrieval without fabricating a profile.
- An unavailable AI provider or invalid generated response fails the summary request.
- Live AI output quality needs separate manual evaluation after provider setup.

### Assumptions and open decisions

- Live AI integration is deferred by the owner. The unconfigured client cannot generate live summaries.
- The owner supplied a resume and requested extraction into profile data. The test fixture remains synthetic.
- Hosting remains deferred.
- The current API error format and status codes are retained unless the owner requests changes.

## 2. Plan

### Files and responsibilities

- Extend the profile models to represent optional contact details, location, additional achievements, experience location and education start date and location.
- Update `FileProfileRepository` to validate these optional fields when present and preserve them in full-profile retrieval. Keep the public projection unchanged.
- Retain the supplied `data/profile.json`. Dates in the resume use year and month.
- Keep existing service, generator and Next.js adapter contracts. Verify their behavior against the expanded profile shape.
- Extend synthetic fixture coverage and repository tests for the new fields, invalid values and public projection. Add a check that the application JSON can be loaded.

### Contracts

- `Profile` includes optional owner metadata for contact details, location and additional achievements.
- `WorkExperience` and `Education` support optional location. Education also supports an optional start date.
- `PublicProfile` remains name, professionalRole, bio and skills.
- `SummaryAIClient` remains injectable and unconfigured for live use. No AI SDK is added.

### Dependencies and trade-offs

Use the existing TypeScript, Next.js and Jest dependencies. Optional metadata keeps older fixtures compatible. The JSON file contains personal contact information and will be visible to anyone with repository access.

### Test strategy

| Requirement | Verification |
| --- | --- |
| REQ-1 | Verify public and full profile retrieval and missing or invalid files. |
| REQ-2 | Retain summary service delegation and input validation tests. |
| REQ-3 | Retain mocked generator validation and failure tests. |
| REQ-4 | Retain Route Handler success and error tests. |
| REQ-5 | Run Jest, TypeScript checking and ESLint. |
| REQ-6 | Load application JSON and test optional metadata validation and exclusion from the public response. |

## 3. Tasks

- [x] Task 1 · REQ-6 — Extend profile types and repository validation. Done when valid optional metadata is retained and invalid metadata is rejected.
- [x] Task 2 · REQ-1, REQ-6 — Add repository tests for metadata and the supplied JSON. Done when retrieval and public projection tests pass.
- [x] Task 3 · REQ-2 through REQ-5 — Verify existing backend flows against the updated types and contracts. Done when all Jest suites pass.
- [x] Task 4 · REQ-5 — Run lint and type checking. Done when both checks pass.
