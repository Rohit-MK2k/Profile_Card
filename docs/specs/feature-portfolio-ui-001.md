# Single-Page Portfolio UI
- Status: Implemented
- Created: 2026-12-20

## 1. Spec

### Goal and context

Create the first usable portfolio page for recruiters. The existing Next.js application already provides profile retrieval and summary generation. This first design should be a polished sample that can be refined later.

### Scope

Set up shadcn/ui and its styling in the existing Next.js and TypeScript project. Add one responsive page at `/` with the public profile, technical skills, JD input, summary results and a light/dark theme toggle.

Additional pages, authentication, profile editing, animations and a redesign of backend services are outside scope.

### Sample design

Use a restrained, professional layout with a centered content area, generous spacing, subtle card borders and an indigo accent. Use a light neutral background in light mode and charcoal surfaces in dark mode.

```text
┌────────────────────────────────────────────────────────────┐
│ Portfolio                                      Light / Dark│
├────────────────────────────────────────────────────────────┤
│  [RM]  Rohit Malakar                                       │
│        Full-stack and Backend Engineer                     │
│        Professional introduction                          │
├───────────────────────┬────────────────────────────────────┤
│ Technical skills      │ Tailor summary to a role           │
│                       │                                    │
│ Languages             │ Paste job description              │
│ [Python] [TypeScript] │ ┌────────────────────────────────┐ │
│                       │ │                                │ │
│ Backend               │ └────────────────────────────────┘ │
│ [FastAPI] [NestJS]    │ [Generate summary] [Clear]         │
│                       │                                    │
│ Other skill groups    │ Summary and relevant skills        │
└───────────────────────┴────────────────────────────────────┘
```

The initials are derived from the profile name. Skill groups use the categories in the public profile. On smaller screens, stack the cards with the JD form after the profile introduction and before the skills list.

### Mobile sample design

Use a single column on phones. Keep the header compact with the portfolio title on the left and the theme toggle on the right.

```text
┌─────────────────────────────┐
│ Portfolio       Light/Dark  │
├─────────────────────────────┤
│ [RM] Rohit Malakar          │
│ Full-stack and Backend      │
│ Engineer                    │
│ Professional introduction   │
├─────────────────────────────┤
│ Tailor summary to a role     │
│ Paste job description       │
│ ┌─────────────────────────┐ │
│ │                         │ │
│ │                         │ │
│ └─────────────────────────┘ │
│ [Generate summary] [Clear] │
│ Summary and relevant skills │
├─────────────────────────────┤
│ Technical skills            │
│ Languages                   │
│ [Python] [TypeScript]       │
│ Backend                     │
│ [FastAPI] [NestJS]          │
│ Other skill groups          │
└─────────────────────────────┘
```

- Use full-width cards with comfortable side padding and vertical spacing.
- Let the name, role, bio and skill badges wrap naturally.
- Keep the textarea full width. Stack the form buttons when they cannot fit comfortably side by side.
- Keep the summary and its relevant skills inside the form card after generation.
- Provide comfortably sized touch targets for the theme toggle and form buttons.
- Use the same content order and layout in light and dark modes.
- At tablet widths, use the single-column layout until both cards have enough space for readable side-by-side content.

### Requirements and acceptance criteria

#### REQ-1 — Application setup

- Configure shadcn/ui in the existing Next.js project with Tailwind CSS and the existing TypeScript alias.
- Provide the root layout, global styles and a single page at `/`.
- Use shadcn/ui components such as Card, Badge, Button, Textarea, Label and Alert where appropriate.
- Preserve the existing API routes and service packages.

#### REQ-2 — Profile display

- Load the public profile through the existing profile action/service.
- Display name, professional role, bio and technical skills.
- Group skills by category and provide a fallback group for uncategorized skills.
- Show a readable fallback if profile loading fails.

#### REQ-3 — Summary interaction

- Provide a labeled multiline JD field and a Generate summary button.
- Reject blank input without calling the endpoint.
- Submit the JD to `POST /api/summary` and display the returned summary and relevant skills.
- Show progress while generating and prevent duplicate submissions.
- Show an actionable error on failure. Clear resets the input, result and error.

#### REQ-4 — Theme toggle

- Provide an accessible light/dark toggle in the page header.
- Initially follow the system theme when no preference is saved.
- Persist the visitor's selected theme across reloads using `next-themes`.
- Apply the theme to page backgrounds, text, cards, form controls and focus states.

#### REQ-5 — Responsiveness and accessibility

- Support mobile, tablet and desktop widths without horizontal page overflow.
- Keep controls keyboard accessible with visible focus indicators and accessible names.
- Announce loading, result and error states to assistive technologies.
- Maintain readable text and sufficient contrast in both themes.

#### REQ-6 — Verification

- Add offline tests for the theme toggle and JD form behavior, mocking summary requests.
- Verify loading, success, blank input, failure and reset states.
- Run Jest, type checking, lint and the Next.js production build.
- Review the page at mobile, tablet and desktop widths in both themes.

### Edge cases and failure modes

- A failed summary request leaves the profile visible and allows another attempt.
- Long skill names and long summaries wrap within their containers.
- An empty relevant skills list displays a clear message.
- The page remains usable if the saved theme differs from the system preference.

### Assumptions and open decisions

- The sample page uses the existing public profile fields. Contact metadata is outside the current public response.
- Summary generation uses the existing OpenRouter backend and requires its configuration for live requests.
- The visual design is a starting point for later refinement.

### References

- [shadcn/ui Next.js installation](https://ui.shadcn.com/docs/installation/next)
- [shadcn/ui manual installation](https://ui.shadcn.com/docs/installation/manual)
- [shadcn/ui dark mode for Next.js](https://ui.shadcn.com/docs/dark-mode/next)

## 2. Plan

### Files and responsibilities

- Configure Tailwind CSS, PostCSS and shadcn/ui in the existing project. Add `components.json`, global styles and the required UI components under `src/components/ui/`.
- Add `src/app/layout.tsx` for the document, global styles and theme provider. Add `src/app/page.tsx` for the single portfolio page.
- Add a client theme provider and toggle using `next-themes`.
- Add portfolio components under `src/components/portfolio/` for the profile introduction, grouped skills and summary form.
- Load the public profile through the existing action. Pass only public profile fields to the display components.
- Have the summary form call the existing `POST /api/summary` endpoint. Preserve the backend contracts.

### Layout and interaction

- Use a centered content area with a maximum width around 1120px.
- At desktop widths, place skills on the left and the summary form on the right. At narrower widths, stack the form before skills.
- Use the sample wireframes for the header, introduction and cards. Choose neutral surfaces and an indigo accent in both themes.
- Use the system theme initially and retain an explicit light or dark selection across reloads.
- Disable submission while generating. Clear resets the form and result.

### Dependencies

- Add the Tailwind CSS and PostCSS integration and the dependencies required by the selected shadcn/ui components.
- Add `next-themes` for theme persistence and `lucide-react` for the toggle icons.
- Add Jest's jsdom environment and React Testing Library packages for offline component tests.
- Preserve the existing Next.js application and npm lockfile.

### Test strategy

| Requirement | Verification |
| --- | --- |
| REQ-1 | Check Next.js build and render the page with shadcn/ui components. |
| REQ-2 | Test profile display, skill grouping and unavailable-profile fallback. |
| REQ-3 | Test blank input, loading, success, failure and clear with mocked requests. |
| REQ-4 | Test theme selection and persistence. Review both themes visually. |
| REQ-5 | Review keyboard navigation and layouts at phone, tablet and desktop widths. |
| REQ-6 | Run Jest, type checking, lint and the production build. |

### Risks and trade-offs

- The sample design may change after visual review.
- Theme selection depends on browser state. Keep the initial render compatible with hydration.
- Live summary generation depends on OpenRouter configuration. Automated UI tests use mocked responses.

## 3. Tasks

- [x] Task 1 · REQ-1 — Configure Tailwind CSS and shadcn/ui and add the root layout. Done when the application builds with the new styles.
- [x] Task 2 · REQ-4 — Add the theme provider and accessible toggle. Done when theme selection persists across reloads.
- [x] Task 3 · REQ-2, REQ-5 — Build the responsive profile introduction and skill cards. Done when public data and fallback states render.
- [x] Task 4 · REQ-3 — Add the summary form and result states. Done when the form handles validation, loading, success, failure and clear.
- [x] Task 5 · REQ-4, REQ-6 — Add offline component tests. Done when theme and form tests pass without live AI requests.
- [x] Task 6 · REQ-5, REQ-6 — Review both themes at mobile, tablet and desktop widths. Run Jest, type checking, lint and the production build, then record verification in spec memory.
