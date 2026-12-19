# Personal Portfolio Webpage Scope

## Purpose and audience

The webpage showcases one person's professional profile, technical skills, and background. The portfolio owner is the only person represented. Recruiters and hiring managers can review the profile publicly and generate a summary tailored to a pasted job description (JD).

## Functional requirements

| ID | Requirement |
| --- | --- |
| FR-01 | Display the owner's full name. |
| FR-02 | Display the owner's professional role. |
| FR-03 | Display a brief professional introduction. |
| FR-04 | Display technical skills in a readable format. |
| FR-05 | Allow visitors to paste a job description. |
| FR-06 | Generate a tailored summary using the owner's profile and the JD. |
| FR-07 | Highlight the owner's existing skills relevant to the JD. |
| FR-08 | Require a non-empty JD before generating a summary. |
| FR-09 | Allow visitors to clear the JD and generated summary. |
| FR-10 | Show loading and error feedback when applicable. |

## Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-01 | Adapt the layout to desktop, tablet, and mobile screens. |
| NFR-02 | Provide a clean, intuitive, recruiter-friendly interface. |
| NFR-03 | Load quickly and keep interactions responsive. |
| NFR-04 | Support keyboard navigation, readable text, and sufficient contrast. |
| NFR-05 | Work in modern browsers. |
| NFR-06 | Use only the owner's actual qualifications in summaries. |
| NFR-07 | Handle pasted JDs responsibly and disclose external processing if used. |
| NFR-08 | Make profile information easy to update. |

## Out of scope

- Multiple profiles or candidate comparisons
- Registration, login, or recruiter accounts
- Admin dashboards
- Recruitment or job application management

## Assumptions and success criteria

The owner maintains one predefined profile. The summary generation method remains an implementation decision. Visitors can review the profile and request a JD-tailored summary without an account on common screen sizes.
