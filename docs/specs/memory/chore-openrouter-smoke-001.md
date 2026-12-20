# OpenRouter Smoke Tests Memory

## Summary of steps

Added a dedicated Jest configuration and `test:smoke` command, four opt-in live cases, and two long JD fixtures.

## Decisions and rationale

- Use `*.smoke.ts` so ordinary Jest discovery excludes live calls.
- Require explicit opt-in and an API key before any provider request.
- Assert response shape and profile skill membership. Review prose quality manually.
- Invoke the summary service directly. Route behavior remains covered by offline tests.
- Include the full service error chain in failure diagnostics at the owner's request.

## Deviations from the spec

None.

## Verification evidence

- `npm test -- --runInBand` passed, with 8 suites and 57 tests.
- `npm run typecheck` and `npm run lint` passed.
- Smoke discovery found `tests/smoke/openrouter.smoke.ts`.
- Watch and coverage discovery excluded the smoke suite.
- Running the smoke command with opt-in disabled failed with the expected configuration message before any provider request.

## Failures and dead ends

The disabled-opt-in run intentionally failed to verify the execution guard.

## Known issues and follow-ups

The four live cases have not been run against OpenRouter. A configured API key and explicit opt-in are required for live evaluation.
