# Single-Page Portfolio UI

## Summary of steps

- Configured Tailwind CSS, shadcn/ui and the Next.js root layout.
- Added the portfolio header, profile introduction, grouped skills and summary form.
- Connected the page to the existing profile action and the form to `POST /api/summary`.
- Added theme persistence and offline component tests.

## Decisions & rationale

- Used a single column below the desktop breakpoint, with the summary form before skills. Desktop places skills on the left.
- Used `next-themes` for system preference detection and saved theme selection.
- Kept the existing backend contracts and used mocked requests in component tests to avoid live AI costs.

## Deviations from the spec

None.

## Verification evidence

- `npm test -- --runInBand` passed 12 suites and 76 tests.
- `npm run lint` and `npm run typecheck` passed.
- `npm run build` passed with a Next.js file-tracing warning for the existing OpenRouter configuration loader.
- Reviewed production screenshots at 390, 768 and 1440 CSS pixels in light and dark modes using headless Chrome. Each viewport had no horizontal document overflow.

## Failures & dead ends

- The initial theme test mock lacked the legacy media query listener methods. Adding them fixed the test.
- Initial browser previews could not reach the local server across execution environments. Running the server and headless browser together enabled the visual review.
- Initial screenshots inherited the machine theme. Explicit browser color preference emulation produced both themes.

## Known issues & follow-ups

- Live summary generation requires the existing OpenRouter configuration. Offline UI tests use mocked responses.
- The production build reports a file-tracing warning for the existing OpenRouter configuration loader.
