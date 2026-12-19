# Personal Portfolio Architecture

**Status** — Approved at the architectural level. Provider, model, detailed API contract and hosting remain subject to the decisions below.

## System overview

The portfolio displays one owner's professional overview to recruiters. Visitors can paste a job description (JD) to generate a summary grounded in the owner's professional history.

## High-level design

```mermaid
flowchart TD
    R[Recruiter] --> UI[Portfolio Webpage]
    UI --> PS[Profile Service]
    UI --> SS[Summary Service]
    PS --> PR[Profile Repository]
    SS --> PR
    SS --> SG[Summary Generator]
```

Both services use the same repository. The Profile Service requests public fields. The Summary Service requests the full professional context needed for generation.

## Components

| Component | Responsibility |
| --- | --- |
| Portfolio Webpage | Displays the public profile and accepts the recruiter's JD. |
| Profile Service | Requests name, role, bio and skills from the repository and returns the public profile. |
| Profile Repository | Provides access to the owner's stored professional data, supporting public fields and full context retrieval. |
| Summary Service | Validates the JD, retrieves full context from the repository, invokes the generator and returns the result. |
| Summary Generator | Creates a tailored summary and identifies relevant existing skills using the JD and professional context. |

## Summary Service and Summary Generator

The service coordinates the request lifecycle. The generator performs AI-based summary creation within the summary package.

## Data flow

### Viewing the portfolio

1. The webpage requests the public profile from the Profile Service.
2. The service requests public fields from the repository.
3. The webpage displays the returned name, role, bio and skills.

### Generating a summary

1. The recruiter submits a JD.
2. The Summary Service validates the input and retrieves full professional context from the repository.
3. The generator uses the context and JD to produce a summary and relevant skills.
4. The service returns the result for display.

## Sequence diagrams

### Viewing the portfolio

```mermaid
sequenceDiagram
    actor R as Recruiter
    participant UI as Portfolio Webpage
    participant PS as Profile Service
    participant PR as Profile Repository

    R->>UI: Open portfolio
    UI->>PS: Request public profile
    PS->>PR: Fetch public profile fields
    PR-->>PS: Name, role, bio and skills
    PS-->>UI: Public profile
    UI-->>R: Display portfolio
```

### Generating a summary

```mermaid
sequenceDiagram
    actor R as Recruiter
    participant UI as Portfolio Webpage
    participant SS as Summary Service
    participant PR as Profile Repository
    participant SG as Summary Generator

    R->>UI: Paste JD and request summary
    UI->>SS: Submit JD
    SS->>SS: Validate JD
    SS->>PR: Fetch full professional context
    PR-->>SS: Profile, skills, experience, projects, education, certifications
    SS->>SG: Generate summary using context and JD
    SG->>SG: Identify relevant qualifications
    SG-->>SS: Tailored summary and relevant skills
    SS-->>UI: Return result
    UI-->>R: Display tailored summary
```

## Proposed data entities

### Profile

| Field | Type |
| --- | --- |
| name | String |
| professionalRole | String |
| bio | String |
| skills | List of Skill |
| workExperience | List of WorkExperience |
| projects | List of Project |
| education | List of Education |
| certifications | List of Certification |

### Skill

| Field | Type |
| --- | --- |
| name | String |
| category | String, optional |

### WorkExperience

| Field | Type |
| --- | --- |
| company | String |
| role | String |
| startDate | Date |
| endDate | Date, nullable |
| responsibilities | List of String |
| achievements | List of String |

### Project

| Field | Type |
| --- | --- |
| name | String |
| description | String |
| technologies | List of String |
| contributions | List of String |
| outcomes | List of String |

### Education

| Field | Type |
| --- | --- |
| institution | String |
| degree | String |
| fieldOfStudy | String |
| graduationDate | Date |

### Certification

| Field | Type |
| --- | --- |
| name | String |
| issuingOrganization | String |
| issueDate | Date |

### TailoredSummary

| Field | Type |
| --- | --- |
| summary | String |
| relevantSkills | List of Skill |

The JD is a string supplied to the Summary Service. The tailored summary is generated on demand. Neither requires persistent storage in the initial design.

### Entity relationships

```mermaid
classDiagram
    Profile "1" *-- "0..*" Skill
    Profile "1" *-- "0..*" WorkExperience
    Profile "1" *-- "0..*" Project
    Profile "1" *-- "0..*" Education
    Profile "1" *-- "0..*" Certification
    TailoredSummary --> Skill : selects from profile
```

## Service data usage

| Data | Profile Service | Summary Service |
| --- | --- | --- |
| Name, role, bio | Yes | Yes |
| Skills | Yes | Yes |
| Work experience | No | Yes |
| Projects | No | Yes |
| Education | No | Yes |
| Certifications | No | Yes |

The repository is the single source of professional data. The public response contains only the fields needed by the webpage.

## Logical layers

- Presentation layer — responsive portfolio webpage
- Service layer — Profile Service and Summary Service, including the generator
- Data access layer — shared Profile Repository

## Initial deployment recommendation

Use a modular monolith with both services in one backend application. A structured file is an initial storage option for the single profile. Separate deployments are not currently required.

## Open decisions

- AI provider and model. Choose before implementing the generator.
- Detailed request and response contracts. Proposed contract below.
- Hosting and deployment details. Deferred until deployment planning.

### Proposed summary contract

Use `POST /api/summary` with a JSON body containing `jobDescription: string`. Return `summary: string` and `relevantSkills: Skill[]` on success. Return a clear error for invalid input or generation failure and allow the visitor to retry. The exact error format and input length limit remain to be confirmed.

## Technology stack

| Area | Selection |
| --- | --- |
| Web application | Next.js |
| Language | TypeScript |
| Backend | Next.js server-side code for the Profile Service and Summary Service |
| Data storage | A JSON file committed to the project repository |
| Data access | FileProfileRepository reads the JSON file on the server |
| Testing | Jest |

The JSON file contains the complete professional profile. The Profile Service returns the public fields, while the Summary Service retrieves the full context through the repository interface.

Both service packages run within the Next.js application. The initial design requires no separate database. A suggested location is `data/profile.json`. Profile updates are made by editing the file in the repository and deploying the updated application.

The JSON file is read-only at runtime. Generated summaries and recruiter JDs are not stored in it.

## Next.js integration decisions

| Feature | Mechanism | Responsibility |
| --- | --- | --- |
| Public profile | Server Action | Calls ProfileService and returns PublicProfile. |
| Tailored summary | Route Handler | Accepts the JD, calls SummaryService and returns TailoredSummary. |
| Summary generation | AI | Uses the complete professional context and JD to generate a grounded summary and relevant skills. |

The Route Handler delegates generation to the service and generator. AI provider and model selection remain open. Hosting will be decided later.

## Testing

Use Jest for unit and integration tests. Test service workflows with fake repositories and generators, verify JSON profile retrieval, and test summary input validation and response handling. Mock external AI calls in automated tests.


## Low-level design

The following language-independent class design is proposed for the two service packages.

### Service classes and interfaces

```mermaid
classDiagram
    class ProfileService {
        -ProfileRepository repository
        +getPublicProfile() PublicProfile
    }
    class SummaryService {
        -ProfileRepository repository
        -SummaryGenerator generator
        +generateSummary(String jobDescription) TailoredSummary
        -validateJobDescription(String jobDescription) void
    }
    class ProfileRepository {
        <<interface>>
        +getPublicProfile() PublicProfile
        +getFullProfile() Profile
    }
    class FileProfileRepository {
        -String filePath
        +getPublicProfile() PublicProfile
        +getFullProfile() Profile
    }
    class SummaryGenerator {
        <<interface>>
        +generate(Profile profile, String jobDescription) TailoredSummary
    }
    class ProfileSummaryGenerator {
        +generate(Profile profile, String jobDescription) TailoredSummary
    }
    ProfileService --> ProfileRepository
    SummaryService --> ProfileRepository
    SummaryService --> SummaryGenerator
    FileProfileRepository ..|> ProfileRepository
    ProfileSummaryGenerator ..|> SummaryGenerator
```

### Responsibilities and behavior

- **ProfileService** calls `getPublicProfile()` and returns the public fields for display.
- **SummaryService** validates the JD, calls `getFullProfile()`, invokes the generator with the profile and JD, and returns the result.
- **ProfileRepository** defines access to public and complete profile representations.
- **FileProfileRepository** reads the structured profile file and returns the requested representation. Reading a file may require loading the entire file internally.
- **SummaryGenerator** defines the generation contract.
- **ProfileSummaryGenerator** uses AI to identify relevant qualifications, select supporting experience and skills, and produce a summary grounded in the profile. The provider and model remain open.

### Data classes

```mermaid
classDiagram
    class Profile {
        String name
        String professionalRole
        String bio
        Skill[] skills
        WorkExperience[] workExperience
        Project[] projects
        Education[] education
        Certification[] certifications
    }
    class PublicProfile {
        String name
        String professionalRole
        String bio
        Skill[] skills
    }
    class Skill {
        String name
        String category
    }
    class WorkExperience {
        String company
        String role
        Date startDate
        Date endDate
        String[] responsibilities
        String[] achievements
    }
    class Project {
        String name
        String description
        String[] technologies
        String[] contributions
        String[] outcomes
    }
    class Education {
        String institution
        String degree
        String fieldOfStudy
        Date graduationDate
    }
    class Certification {
        String name
        String issuingOrganization
        Date issueDate
    }
    class TailoredSummary {
        String summary
        Skill[] relevantSkills
    }
    Profile "1" *-- "0..*" Skill
    Profile "1" *-- "0..*" WorkExperience
    Profile "1" *-- "0..*" Project
    Profile "1" *-- "0..*" Education
    Profile "1" *-- "0..*" Certification
    PublicProfile --> Skill
    TailoredSummary --> Skill
```

PublicProfile is the data transfer object for the webpage. Profile holds the full professional context. TailoredSummary contains the generated response. Skill category and work experience end date are optional.

### Package structure

```text
src/
└── packages/
    ├── profile/
    │   ├── models/
    │   │   ├── Profile
    │   │   ├── PublicProfile
    │   │   ├── Skill
    │   │   ├── WorkExperience
    │   │   ├── Project
    │   │   ├── Education
    │   │   └── Certification
    │   ├── repositories/
    │   │   ├── ProfileRepository
    │   │   └── FileProfileRepository
    │   └── ProfileService
    └── summary/
        ├── models/
        │   └── TailoredSummary
        ├── generators/
        │   ├── SummaryGenerator
        │   └── ProfileSummaryGenerator
        └── SummaryService
```

### Package dependencies

```mermaid
flowchart TD
    subgraph Profile Package
        PS[ProfileService]
        PR[ProfileRepository]
        FR[FileProfileRepository]
        PM[Profile Models]
        PS --> PR
        FR -. implements .-> PR
        PR --> PM
    end
    subgraph Summary Package
        SS[SummaryService]
        SG[SummaryGenerator]
        PSG[ProfileSummaryGenerator]
        TM[TailoredSummary]
        SS --> SG
        PSG -. implements .-> SG
        SG --> TM
    end
    SS --> PR
    SG --> PM
```

The profile package owns the professional data and repository contract. The summary package uses those models and the repository interface directly. Generated summaries are not stored, so the summary package has no repository in the initial design.

### Design principles

- Keep service coordination, data retrieval and generation in separate components.
- Depend on repository and generator interfaces to allow testing with substitutes.
- Keep professional information in one source of truth.
- Use TypeScript modules within the Next.js application.

