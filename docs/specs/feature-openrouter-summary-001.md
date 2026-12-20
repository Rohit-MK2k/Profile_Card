# OpenRouter Summary Generation
- Status: Implemented
- Created: 2026-12-20

## 1. Spec

### Goal and context

Enable live AI summary generation for the portfolio using OpenRouter and `google/gemma-4-31b-it:free`. The existing Summary Service, ProfileSummaryGenerator and `SummaryAIClient` contract already separate orchestration from generation. Replace the unconfigured client with an OpenRouter adapter.

### Scope

Include server-side OpenRouter integration, configuration, structured response parsing, failure handling and Jest tests with mocked HTTP responses. Retain the existing `POST /api/summary` contract and profile repository.

UI, hosting, model fallback, streaming and persistent storage of requests or summaries are outside scope.

### Requirements and acceptance criteria

#### REQ-1 — Provider integration

- Implement `SummaryAIClient` using the OpenRouter Chat Completions API at `https://openrouter.ai/api/v1/chat/completions`.
- Send the exact model ID `google/gemma-4-31b-it:free` with a non-streaming request.
- Read `OPENROUTER_API_KEY` from server environment configuration and fail clearly when it is missing. Include a placeholder in an example environment file.
- Wire the adapter into `createSummaryService`. No live request occurs during application initialization.

#### REQ-2 — Summary context

- Send the JD and relevant professional context from the profile.
- Request a concise professional summary grounded in the supplied experience, projects, education, certifications, skills and achievements.
- Request JSON containing `summary` and `relevantSkills`, with each skill represented by an object containing its profile name.
- Exclude contact details such as email and phone from the provider request.
- Allow an empty relevant skills list when the JD has no matching skills.

#### REQ-3 — Response handling

- Request JSON output using `response_format: { type: "json_object" }` and describe the expected shape in the prompt.
- Read the first completion's message content, parse it as JSON and pass the result through existing generator validation.
- Reject missing, empty, malformed or truncated responses and unknown skill names.
- Use canonical skill details from the profile for the returned result.

The model page describes JSON output support without JSON Schema enforcement. Application validation remains necessary.

#### REQ-4 — Failure behavior

- Handle network failures, request timeouts, non-success HTTP responses, provider errors in successful HTTP responses and missing completion content.
- Preserve the existing summary endpoint's invalid-input and generation-failure responses.
- Do not expose provider response details or API keys in client-facing errors.
- Use a bounded request timeout. The initial proposal is 60 seconds, with no automatic retries or paid model fallback.

#### REQ-5 — Verification

- Test request URL, model, message content, JSON mode and configuration using mocked HTTP calls.
- Test valid output, invalid JSON, missing choices, provider errors, timeout and rate limiting.
- Verify contact details are omitted from the request and existing generator validation remains effective.
- Verify composition uses the adapter and existing service and route tests pass.
- Run Jest, TypeScript checking and ESLint. Automated tests must not call OpenRouter.

### Edge cases and failure modes

- Free model availability and rate limits can change. Return a generation failure for unavailable or rate-limited requests.
- JSON mode does not guarantee valid application fields. Validate the parsed response locally.
- Live output quality requires manual evaluation with representative JDs after configuration.

### Assumptions and open decisions

- Use the built-in server-side `fetch` API to avoid an additional SDK dependency.
- The proposed timeout and no-retry behavior can be revised at Gate 1.
- A valid OpenRouter API key will be supplied separately for live evaluation.

### Documentation consulted

- [OpenRouter Quickstart](https://openrouter.ai/docs/quickstart)
- [Gemma 4 31B free model](https://openrouter.ai/google/gemma-4-31b-it%3Afree)
- [Structured outputs](https://openrouter.ai/docs/guides/features/structured-outputs)
- [Read the response](https://learn.openrouter.ai/courses/first-request/read-the-response)
- [OpenRouter FAQ](https://openrouter.ai/docs/faq)

## 2. Plan

### Files and responsibilities

- Add `src/packages/summary/clients/OpenRouterSummaryClient.ts` implementing `SummaryAIClient`.
- Update `src/packages/summary/createSummaryService.ts` to construct the client from server environment configuration.
- Add `.env.example` with an empty `OPENROUTER_API_KEY` placeholder.
- Add Jest tests under `src/packages/summary/__tests__/` for the client and composition.
- Keep `ProfileSummaryGenerator`, `SummaryService` and the Route Handler contracts unchanged.

### Request and response

- Use server-side `fetch` with a JSON POST to `/api/v1/chat/completions` on `https://openrouter.ai`.
- Include the bearer API key, exact model ID, system instructions, user context and JSON response format.
- Build the context from professional fields and additional achievements. Omit contact details and location.
- Request `summary` as a string and `relevantSkills` as an array of objects with a `name` field.
- Read `choices[0].message.content`, check completion errors and truncation, and parse JSON. The existing generator validates the resulting object.
- Use an abortable 60-second timeout. Map provider and network failures to a generation error handled by the existing service.

### Dependencies and trade-offs

Use built-in fetch and existing TypeScript and Jest tooling. No SDK is required. Free model availability and latency can vary. A single attempt avoids consuming extra quota on automatic retries.

### Test strategy

| Requirement | Verification |
| --- | --- |
| REQ-1 | Mock fetch and inspect the endpoint, model, configuration and service wiring. |
| REQ-2 | Inspect messages for professional context and JD, and confirm contact details are absent. |
| REQ-3 | Exercise valid JSON, invalid JSON, missing content, truncation and unknown skills. |
| REQ-4 | Simulate timeout, network errors, HTTP 429, other failures and error payloads on HTTP 200. |
| REQ-5 | Run Jest, type checking and lint without live provider calls. |

## 3. Tasks

- [x] Task 1 · REQ-1 — Add the OpenRouter client and environment example. Done when configuration and request construction tests pass.
- [x] Task 2 · REQ-2, REQ-3 — Build the professional context prompt and parse the completion. Done when valid and invalid response tests pass.
- [x] Task 3 · REQ-4 — Add timeout and failure handling. Done when mocked failure cases pass.
- [x] Task 4 · REQ-1, REQ-5 — Wire the client into the summary service and verify composition. Done when existing service and route tests pass.
- [x] Task 5 · REQ-5 — Run Jest, TypeScript checking and ESLint. Done when all checks pass and spec memory records the results.
