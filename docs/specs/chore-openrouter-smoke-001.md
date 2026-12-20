# OpenRouter Summary Smoke Tests
- Status: Implemented
- Created: 2026-12-20

## 1. Spec

### Goal and context

Verify that the portfolio summary flow works with the real OpenRouter model after configuration. Existing Jest tests mock HTTP responses. These smoke cases exercise the actual provider and assess basic result quality, including long job descriptions.

### Scope

Add four opt-in live smoke cases through `SummaryService`, using the application profile and existing `OpenRouterSummaryClient`. Route behavior is covered separately by offline integration tests.

Normal Jest runs must remain offline. UI testing, load testing and exact prose comparisons are outside scope.

### Requirements and acceptance criteria

#### REQ-1 — Explicit live execution

- Provide a separate `npm run test:smoke` command and Jest configuration.
- `npm run test` must run only offline tests and must never discover or execute smoke cases.
- Keep `npm run test:watch` and `npm run test:coverage` offline as well.
- Require `RUN_OPENROUTER_SMOKE=1` and `OPENROUTER_API_KEY` before sending requests.
- Fail with a clear configuration message if either is missing when the smoke command is invoked.
- Do not print API keys or persist request or response bodies. Include the service error chain in smoke failure diagnostics.
- Use `google/gemma-4-31b-it:free` and the existing 60-second provider timeout.

#### REQ-2 — SMOKE-01: Matching backend role

Submit this JD to the summary service.

> We are hiring a backend engineer experienced in TypeScript, NestJS and PostgreSQL. The role involves building REST APIs and working with cloud deployments.

Acceptance criteria

- The service returns a non-empty `summary` string and a `relevantSkills` array.
- Every returned skill exists in the application profile.
- At least one of TypeScript, NestJS or PostgreSQL appears in relevant skills when present in the profile.
- Manual review confirms the summary emphasizes supported backend experience without inventing qualifications.

#### REQ-3 — SMOKE-02: Unrelated role

Submit this JD to the summary service.

> We are hiring a pastry chef to prepare desserts, manage bakery production and develop seasonal recipes.

Acceptance criteria

- The handler returns HTTP 200 with a non-empty `summary` string and a `relevantSkills` array.
- The result contains no invented culinary skills or experience.
- An empty relevant skills array is acceptable and expected when the profile has no matching skills.
- Manual review confirms the summary stays grounded in the professional profile.

#### REQ-4 — Failure reporting

- A service failure fails the smoke case with its error chain, including provider HTTP status and error body when available.
- The run does not retry automatically or switch models.
- Failures caused by provider availability are reported as live integration failures and can be investigated separately from the offline unit suite.

#### REQ-5 — SMOKE-03: Long matching backend JD

- Submit the long backend JD fixture below, approximately 500 words.
- Expect a non-empty summary and a valid relevantSkills array containing only profile skills.
- Expect at least one of TypeScript, NestJS or PostgreSQL when present in the profile.
- Review the summary for relevance to the backend responsibilities and factual grounding.

#### REQ-6 — SMOKE-04: Long unrelated ecology JD

- Submit the long marine ecology JD fixture below, approximately 500 words.
- Expect a non-empty summary and a valid relevantSkills array.
- Expect an empty relevantSkills array when the profile has no matching ecology skills.
- Review the summary for invented marine research credentials or experience.

### Edge cases and failure modes

- The free model may be unavailable or rate limited.
- Generated wording varies between calls. Assert response structure and supported skills instead of exact sentences.
- Automated assertions cannot fully verify factual prose quality. Review the summaries manually.

### Assumptions and open decisions

- The owner supplies a valid OpenRouter API key in local environment configuration.
- Each case makes one live request and consumes provider quota. A full run makes four requests.
- The application profile contains at least one of the backend skills named in SMOKE-01. Update the case if the profile changes.
- Invoking the opt-in command sends the application profile's professional context and the sample JDs to OpenRouter.

### Long JD fixtures

- SMOKE-03 uses [jd-related-long.txt](../../tests/fixtures/jd-related-long.txt).
- SMOKE-04 uses [jd-unrelated-long.txt](../../tests/fixtures/jd-unrelated-long.txt).

## 2. Plan

### Files and responsibilities

- Add `jest.smoke.config.mjs` using the existing Next.js Jest integration and a dedicated test match for `*.smoke.ts`.
- Add `test:smoke` to `package.json` to run that configuration in band. Keep the existing `test` script on the default Jest configuration.
- Add `tests/smoke/openrouter.smoke.ts` to invoke the summary service with four JDs and validate the results.
- Move the two long fixture texts into `tests/fixtures/jd-related-long.txt` and `tests/fixtures/jd-unrelated-long.txt`, replacing the inline copies in this spec with links when implemented.
- Keep the two short JDs in the smoke test file. Leave the default Jest configuration and production code unchanged.

### Execution and assertions

- Check `RUN_OPENROUTER_SMOKE=1` and the API key before any request. Report missing configuration clearly.
- Load the application profile for skill membership checks. Assert summary shape and skill relevance for each case.
- Allow enough time for the existing 60-second provider timeout plus service overhead.
- Run each case once without automatic retries. Report the full error chain on failure.
- Review live prose separately for factual grounding. The automated checks cannot establish every claim's accuracy.

### Test strategy

| Requirement | Verification |
| --- | --- |
| REQ-1 | Check missing configuration and verify default Jest discovery excludes smoke cases. |
| REQ-2 | Exercise the short matching backend JD. |
| REQ-3 | Exercise the short unrelated pastry chef JD. |
| REQ-4 | Verify service failures include the error chain. |
| REQ-5 | Exercise the long matching backend JD. |
| REQ-6 | Exercise the long unrelated ecology JD. |

### Verification and trade-offs

Run offline Jest, type checking, lint and smoke test discovery. Live execution is opt-in and uses provider quota. Report live results only if the command was explicitly run with configuration.

## 3. Tasks

- [x] Task 1 · REQ-1 — Add smoke configuration, `npm run test:smoke` and execution guard. Done when default test, watch and coverage exclude smoke cases and smoke discovery finds them.
- [x] Task 2 · REQ-2, REQ-3 — Add short matching and unrelated cases. Done when assertions cover response shape and skill membership.
- [x] Task 3 · REQ-5, REQ-6 — Move long fixtures to files and add both long cases. Done when fixtures retain their full text and cases are discoverable.
- [x] Task 4 · REQ-4 — Report service error chains, including provider errors.
- [x] Task 5 · REQ-1 through REQ-6 — Run offline checks and smoke discovery. Done when Jest, type checking and lint pass and verification evidence is recorded.
