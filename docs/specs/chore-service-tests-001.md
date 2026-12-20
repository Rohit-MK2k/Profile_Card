# Service Logic Test Specification
- Status: Implemented
- Created: 2026-12-20

## 1. Spec

### Goal and context

Define Jest tests for the portfolio's service logic described in `docs/ARCHITECTURE.md`. Tests should verify observable behavior through public interfaces using deterministic fixtures and substitutes for external AI calls.

### Scope

Cover ProfileService, FileProfileRepository, SummaryService, the AI-based ProfileSummaryGenerator, and the thin Server Action and Route Handler adapters. Include model shape validation where data enters the application and define the application folder structure.

UI rendering, visual responsiveness, live AI calls, deployment and hosting are outside this test specification.

### Requirements and acceptance criteria

#### REQ-1 — Public profile service

- Given a repository returning a PublicProfile, getPublicProfile returns its name, professionalRole, bio and skills.
- The service requests the public representation and does not request the full profile.
- A repository failure is propagated or translated into the agreed application error without returning fabricated data.

#### REQ-2 — JSON profile repository

- Given a valid JSON fixture, getFullProfile returns the complete profile, including skills, work experience, projects, education and certifications.
- getPublicProfile returns only name, professionalRole, bio and skills.
- Optional skill category and nullable work experience end date are handled.
- Missing files, malformed JSON and invalid required fields produce a clear repository failure.
- Tests use temporary fixtures and clean them up after execution.

#### REQ-3 — Summary service

- A valid JD causes one full-profile retrieval and one generator call with the retrieved profile and JD.
- The service returns the generator's TailoredSummary.
- Empty and whitespace-only JDs are rejected before repository or generator calls.
- Missing or non-string input is rejected at the request boundary.
- Repository failure prevents generation. Generator failure produces an application-level failure for the caller to handle.

#### REQ-4 — Summary generator

- With a mocked AI response, the generator returns a non-empty summary and relevant skills drawn from the supplied profile.
- The AI request includes the JD and professional context required for generation.
- Malformed, incomplete or empty AI output is rejected.
- Skills absent from the profile are rejected or excluded according to the implementation contract.
- AI provider errors are surfaced as generation failures. Tests make no external AI requests.
- Automated tests verify request construction and output validation. Factual quality of live model prose requires separate manual evaluation.

#### REQ-5 — Next.js integration boundaries

- The profile Server Action delegates to ProfileService and returns PublicProfile.
- The summary Route Handler accepts a JSON object containing jobDescription and returns the TailoredSummary on success.
- Malformed JSON, missing input and invalid input receive a client error response.
- Repository or generation failures receive a clear server error response without exposing internal error details.
- Route Handler and action tests use mocked services.

#### REQ-6 — Application folder structure

Use the package structure in `docs/ARCHITECTURE.md`. The proposed paths below show where application files and tests belong. They are planned locations for the service implementation and its tests.

```text
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── actions/
│   │   └── profile.ts
│   └── api/
│       └── summary/
│           └── route.ts
└── packages/
    ├── profile/
    │   ├── models/
    │   │   ├── Profile.ts
    │   │   ├── PublicProfile.ts
    │   │   ├── Skill.ts
    │   │   ├── WorkExperience.ts
    │   │   ├── Project.ts
    │   │   ├── Education.ts
    │   │   └── Certification.ts
    │   ├── repositories/
    │   │   ├── ProfileRepository.ts
    │   │   └── FileProfileRepository.ts
    │   ├── ProfileService.ts
    │   └── __tests__/
    │       ├── ProfileService.test.ts
    │       └── FileProfileRepository.test.ts
    └── summary/
        ├── models/
        │   └── TailoredSummary.ts
        ├── generators/
        │   ├── SummaryGenerator.ts
        │   └── ProfileSummaryGenerator.ts
        ├── SummaryService.ts
        └── __tests__/
            ├── SummaryService.test.ts
            └── ProfileSummaryGenerator.test.ts
data/
└── profile.json
tests/
├── fixtures/
│   └── profile.json
└── integration/
    ├── profile-action.test.ts
    └── summary-route.test.ts
```

- `src/app` contains the Next.js entry points. Page rendering is outside this spec's test scope.
- Each service package owns its models and logic. The summary package imports the profile repository interface and models.
- `data/profile.json` is the application data file. Tests use separate fixtures and temporary files.
- `__tests__` holds unit tests near the package they cover. `tests/integration` holds adapter tests.
- Acceptance requires the planned files to follow these locations when implemented and Jest to discover the tests.

### Edge cases and failure modes

- Empty skill and experience lists are valid when represented as arrays.
- An unrelated JD may yield an empty relevantSkills list.
- Repeated calls must not mutate the stored profile or reuse a previous JD's result.
- Tests cover both successful and failed asynchronous operations.

### Assumptions and open questions

- The architecture's proposed summary response is `{ summary, relevantSkills }`.
- The AI provider, exact error format and JD length limit remain open. Provider-specific tests and boundary cases for a length limit depend on those decisions.
- Whether invalid AI skill names cause rejection or filtering remains to be decided.
- Live AI provider integration is deferred by the owner. The generator uses an injectable client contract.

## 2. Plan

### Files and responsibilities

- Create the package directories and model definitions listed in REQ-6. Use TypeScript interfaces or types for the profile data and summary response.
- Add `ProfileRepository` and `FileProfileRepository` under the profile package. Read JSON from an injected file path and validate required fields before returning data.
- Add `ProfileService` and `SummaryService` with constructor-injected dependencies.
- Add `SummaryGenerator` and `ProfileSummaryGenerator` under the summary package. Isolate the AI client behind a replaceable dependency for tests.
- Add the profile Server Action and summary Route Handler as thin adapters to the services.
- Add unit tests beside their packages and adapter tests under `tests/integration`. Use `tests/fixtures/profile.json` for synthetic profile data.
- Create the application data file at `data/profile.json` when owner data is available. Do not populate it with invented personal details.

### Contracts

- `ProfileRepository.getPublicProfile()` returns `PublicProfile`. `getFullProfile()` returns `Profile`.
- `ProfileService.getPublicProfile()` delegates to the public repository method.
- `SummaryService.generateSummary(jobDescription)` validates input, retrieves the full profile and calls `SummaryGenerator.generate(profile, jobDescription)`.
- The generator returns `TailoredSummary` with `summary` and `relevantSkills`.
- The proposed Route Handler accepts `POST /api/summary` with `{ jobDescription: string }`. Finalize response error shape and status mapping before adapter implementation.
- AI provider and model selection remain open. Use a fake AI client for tests until selection is complete.

### Dependencies

Use the existing Jest, TypeScript and Next.js tooling. No additional test framework is required. Select an AI SDK only after choosing the provider.

### Risks and trade-offs

- File access may load the complete JSON internally even when returning public fields.
- AI responses vary. Assert output structure and profile grounding with controlled responses, and evaluate live prose separately.
- Provider-specific behavior cannot be verified until the provider is chosen.

### Test strategy

| Requirement | Verification |
| --- | --- |
| REQ-1 | Mock repository calls and verify public output and failure handling. |
| REQ-2 | Read fixture and temporary files to verify projections, optional fields and invalid data. |
| REQ-3 | Mock repository and generator to verify calls, validation order and failures. |
| REQ-4 | Mock the AI client to verify request context, result validation and provider failures. |
| REQ-5 | Invoke adapters with mocked services and check success and error responses. |
| REQ-6 | Check file locations and Jest discovery with `npm test -- --listTests`. |

## 3. Tasks

- [x] Task 1 · REQ-6 — Create package and test directories and TypeScript models. Done when the service structure exists and type checking passes. Page and layout remain planned for the UI work.
- [x] Task 2 · REQ-2 — Add synthetic fixtures, repository tests and JSON repository implementation. Done when repository tests pass.
- [x] Task 3 · REQ-1 — Add ProfileService tests and implementation. Done when public retrieval and failure tests pass.
- [x] Task 4 · REQ-3 — Add SummaryService tests and implementation. Done when validation, delegation and failure tests pass.
- [x] Task 5 · REQ-4 — Add generator tests and the provider-independent generator. Done when mocked AI success and failure cases pass. The owner deferred the live adapter.
- [x] Task 6 · REQ-5 — Add Server Action and Route Handler tests and implementations. Done when adapter tests pass.
- [x] Task 7 · REQ-1 through REQ-6 — Run Jest, lint and type checking. Done when all checks pass and test discovery includes the planned suites.
