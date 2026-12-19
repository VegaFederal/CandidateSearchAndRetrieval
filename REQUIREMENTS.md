# Cleared Candidate Resume Database: Project Plan and Requirements

## Overview and goals

Phase 1 turns years of collected TS-cleared candidate resumes into one secure, searchable internal database. Recruiters will find the best-matching candidates for an open requisition in seconds, without digging through files. The intern team builds it over a 12-week program. Its data model and services are designed so Phase 2 (an applicant tracking system and a public job board) can build on top of it, not replace it.

### Goals

1. Bulk-upload every historical resume (PDF, DOCX, DOC, RTF, TXT, and scanned images) into one repository.
2. Automatically pull out name, contact details, location, clearance level, skills, and work history from each resume.
3. Let recruiters search by name, location, and experience, with the most relevant candidates ranked first.
4. Keep candidate data secure, access-controlled, and audited.
5. Lay the foundation for Phase 2 (jobs, applications, pipeline stages, website integration).

### Success metrics (measured at end of Phase 1)

| Metric                                                       | Target                                                                            |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Historical resumes ingested                                  | 100% of the archive; fewer than 2% left unparseable                               |
| Field extraction accuracy (name, email, location, clearance) | 90% or better on a 100-resume hand-checked sample                                 |
| Search response time                                         | Under 3 seconds for 95% of queries                                                |
| Relevance                                                    | A relevant candidate in the top 5 for 8 of 10 test searches written by recruiters |
| Recruiter adoption                                           | Every recruiter uses it weekly by week 4 after launch                             |
| Time to build a shortlist                                    | Down 50% compared with today's process (baseline measured in week 1)              |

## Scope

Phase 1 is an internal recruiter tool only. Nothing is public facing until Phase 2.

| Area              | Phase 1 (this project)                                            | Phase 2 (planned)                                                           |
| ----------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Resume intake     | Bulk upload of the archive; single upload by recruiters           | Candidates apply online; resumes arrive from the job board                  |
| Parsing           | Extract contact, location, clearance, skills, experience          | Same pipeline, reused                                                       |
| Search            | Name, location, skills/experience, clearance, ranked by relevance | Match candidates to a posted job automatically                              |
| Candidate records | Profile, notes, tags, duplicate merge                             | Application history per job                                                 |
| Jobs              | Saved searches tied to a requisition name                         | Job postings, requisitions, hiring managers                                 |
| Workflow          | None beyond tags and notes                                        | Pipeline stages (applied, screened, submitted, interviewed, offered, hired) |
| Website           | None                                                              | Embedded job board and apply form on the company site                       |
| Communication     | None                                                              | Email templates, interview scheduling                                       |
| Reporting         | Basic counts (resumes by clearance, location, skill)              | Pipeline, time-to-fill, source, and EEO/OFCCP reports                       |

**Out of scope for Phase 1:** candidate-facing pages, emailing candidates, integrations with job sites (ClearanceJobs, LinkedIn, Indeed), and checking clearances against government systems.

## Users and roles

Three roles cover Phase 1. Every user signs in with a company account, and every action is tied to that user.

| Role      | Who                                    | Can do                                                                                                                                |
| --------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Admin     | Recruiting lead, IT owner              | Manage users and roles, run bulk imports, set retention rules, view audit logs, delete records                                        |
| Recruiter | Recruiting team                        | Search, view and download resumes, upload single resumes, edit candidate details, add notes and tags, merge duplicates, save searches |
| Viewer    | Hiring managers, executives (optional) | Search and view candidate profiles; no downloads, edits, or exports                                                                   |

Phase 2 adds a Hiring Manager role (sees only candidates for their own jobs) and a Candidate role (manages their own application). The permission system should be role-based from day one so these slot in without rework.

## Functional requirements

Priority uses MoSCoW: **Must** = required for launch, **Should** = planned for launch but can slip, **Could** = only if time allows.

### Upload and ingestion

| ID   | Requirement                                                                                                                                        | Priority |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| UP-1 | Admins can bulk-upload a folder or ZIP of thousands of resumes in one job, with a progress screen and a per-file success/failure report            | Must     |
| UP-2 | Recruiters can drag and drop single or multiple resumes into the browser                                                                           | Must     |
| UP-3 | Accept PDF, DOCX, DOC, RTF, TXT; run OCR on scanned PDFs and images (JPG, PNG, TIFF)                                                               | Must     |
| UP-4 | Keep the original file unchanged and retrievable                                                                                                   | Must     |
| UP-5 | Detect exact duplicate files (by file hash) and skip them                                                                                          | Must     |
| UP-6 | Flag likely duplicate candidates (same email, phone, or name + location) for a recruiter to merge; keep every resume version on the merged profile | Should   |
| UP-7 | Scan uploads for malware before processing                                                                                                         | Must     |
| UP-8 | Record the source and date received for each resume (e.g., "2019 career fair", "referral") when known                                              | Should   |

### Parsing and extraction

| ID   | Requirement                                                                                                                       | Priority |
| ---- | --------------------------------------------------------------------------------------------------------------------------------- | -------- |
| PA-1 | Extract name, email, phone, city, state, and ZIP                                                                                  | Must     |
| PA-2 | Extract clearance level and qualifiers (TS, TS/SCI, CI poly, full-scope poly, Secret, "active", "current", "inactive")            | Must     |
| PA-3 | Extract skills and map synonyms to one standard skill (e.g., "JS", "Javascript" → JavaScript; "AWS", "Amazon Web Services" → AWS) | Must     |
| PA-4 | Extract work history: employer, title, start and end dates; calculate total years of experience                                   | Must     |
| PA-5 | Estimate years of experience per skill from the jobs where it appears                                                             | Should   |
| PA-6 | Extract education, degrees, and certifications (Security+, CISSP, PMP, AWS certs)                                                 | Should   |
| PA-7 | Store the full resume text for keyword search                                                                                     | Must     |
| PA-8 | Recruiters can correct any extracted field; corrected fields are not overwritten by re-parsing                                    | Must     |
| PA-9 | Show a parse-confidence flag and a review queue for low-confidence resumes                                                        | Should   |

### Search

| ID    | Requirement                                                                                                                        | Priority |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- | -------- |
| SE-1  | Search by candidate name (partial and misspelled names still match)                                                                | Must     |
| SE-2  | Search by location: city, state, ZIP, and "within N miles of" a place                                                              | Must     |
| SE-3  | Search by skills and experience with AND / OR / NOT and exact phrases (e.g., `java AND python NOT intern`)                         | Must     |
| SE-4  | Filter by clearance level, polygraph, minimum years of experience, certifications, and resume date                                 | Must     |
| SE-5  | Rank results by relevance, most relevant first (see [Search and relevance ranking](#search-and-relevance-ranking))                 | Must     |
| SE-6  | Results list shows name, location, clearance, top matching skills, years of experience, resume date, and highlighted matching text | Must     |
| SE-7  | Paste a full job description and get ranked candidates for it                                                                      | Should   |
| SE-8  | Save searches and name them after a requisition                                                                                    | Should   |
| SE-9  | Sort by relevance, most recent resume, or years of experience                                                                      | Should   |
| SE-10 | Export a shortlist to CSV (Recruiter and Admin only; logged)                                                                       | Could    |

### Candidate profile

| ID   | Requirement                                                                                                 | Priority |
| ---- | ----------------------------------------------------------------------------------------------------------- | -------- |
| CP-1 | Profile page shows extracted fields, skills, work history, and an in-browser preview of the original resume | Must     |
| CP-2 | Recruiters can add notes and tags (e.g., "strong Java", "do not contact")                                   | Must     |
| CP-3 | Show the history of all resumes and edits for the candidate                                                 | Should   |
| CP-4 | Record clearance status as "self-reported" or "verified by FSO", with date checked                          | Should   |

### Administration

| ID   | Requirement                                                                                 | Priority |
| ---- | ------------------------------------------------------------------------------------------- | -------- |
| AD-1 | Manage users and roles                                                                      | Must     |
| AD-2 | Audit log of logins, searches, views, downloads, exports, edits, and deletions              | Must     |
| AD-3 | Retention rules: flag or delete records older than a set age; delete a candidate on request | Must     |
| AD-4 | Maintain the skills synonym list without code changes                                       | Should   |
| AD-5 | Dashboard of counts by clearance, state, and top skills                                     | Could    |

## Search and relevance ranking

Ranking combines structured matches (skills, clearance, location) with full-text keyword relevance, so a search for "java python" puts candidates with deep, recent experience in both at the top. Hard requirements are filters; everything else adds to a score.

### How a search runs

1. **Normalize the query.** "Java" and "python" map to standard skills through the synonym list, so "Python3" and "Py" in resumes also match.
2. **Apply hard filters.** Clearance level, location radius, and minimum years remove candidates who don't qualify.
3. **Score each remaining candidate.** A weighted score combines the signals below.
4. **Sort and explain.** Results show the score's main reasons (e.g., "Java 8 yrs · Python 4 yrs · TS/SCI · resume 2025") and highlight matching text.

| Signal            | What it rewards                                                                                               | Starting weight |
| ----------------- | ------------------------------------------------------------------------------------------------------------- | --------------- |
| Skill coverage    | Share of requested skills the candidate has (both Java and Python beats only one)                             | 35%             |
| Skill depth       | Years of experience in each requested skill                                                                   | 20%             |
| Keyword relevance | Full-text match strength (BM25), with more weight for skills listed in job descriptions than in a skills list | 20%             |
| Recency           | Recent skill use and a recent resume (a 2025 resume beats a 2014 one)                                         | 10%             |
| Clearance fit     | Exact or higher clearance and polygraph than the requirement                                                  | 10%             |
| Location fit      | Closer to the job site, or open to relocation                                                                 | 5%              |

The weights are a starting point. Interns tune them in weeks 8–9 against a test set of 20 real requisitions, where recruiters mark the candidates who should appear in the top 10. Weights live in configuration, not code.

**Semantic search (Should).** Add an embedding-based similarity score so a search for "Kubernetes" also surfaces resumes that only mention "EKS" or "OpenShift". Any embedding model must run inside the company's environment (self-hosted, or an approved cloud service) so resume text never goes to an unapproved third party.

**Pasting a job description (SE-7).** The system extracts required skills, clearance, and location from the pasted text, fills in the search form, and lets the recruiter adjust it before running. Phase 2 reuses this exact feature to auto-match candidates to each posted job.

## Data model

The candidate, not the resume file, is the center of the model. One candidate can have many resumes over the years, and in Phase 2 many applications. Phase 2 tables are listed so Phase 1 leaves room for them.

| Entity                    | Key fields                                                                                                                                                                                                                                             | Phase |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| Candidate                 | id, first/last name, emails, phones, city, state, ZIP, lat/long, relocation flag, current clearance, polygraph, clearance status (self-reported / verified), verified date, total years of experience, source, consent/retention date, created/updated | 1     |
| Resume                    | id, candidate id, original file location, file hash, file type, extracted text, parse confidence, received date, uploaded by                                                                                                                           | 1     |
| Skill                     | id, standard name, category (language, cloud, tool, domain)                                                                                                                                                                                            | 1     |
| Skill alias               | alias text → skill id ("JS" → JavaScript)                                                                                                                                                                                                              | 1     |
| Candidate skill           | candidate id, skill id, years of experience, last used year, source (parsed / recruiter)                                                                                                                                                               | 1     |
| Work history              | candidate id, employer, title, start, end, description                                                                                                                                                                                                 | 1     |
| Education / certification | candidate id, type, name, issuer, date                                                                                                                                                                                                                 | 1     |
| Note and tag              | candidate id, author, text or tag, date                                                                                                                                                                                                                | 1     |
| Saved search              | name, query, filters, owner, linked requisition (free text in Phase 1)                                                                                                                                                                                 | 1     |
| User and role             | id, name, email, role                                                                                                                                                                                                                                  | 1     |
| Audit event               | user, action, target record, time, IP address                                                                                                                                                                                                          | 1     |
| Job / requisition         | title, description, location, clearance required, skills required, hiring manager, status                                                                                                                                                              | 2     |
| Application               | candidate id, job id, resume id, stage, source, applied date                                                                                                                                                                                           | 2     |
| Stage history             | application id, from stage, to stage, user, date                                                                                                                                                                                                       | 2     |

### Rules

- Use stable unique IDs (UUIDs) everywhere, so Phase 2 records and website integrations can reference candidates safely.
- Keep extracted values and recruiter-corrected values separately, so re-parsing never wipes human edits.
- Store dates as dates, not text, so "resume from the last 3 years" and years-of-experience calculations work.

## Security, privacy and compliance

A single searchable list of cleared people is a high-value target, so security is a launch requirement, not a later add-on. The data is unclassified, but it is sensitive personal information about people with clearances, and an aggregated list of them deserves stronger protection than an ordinary HR file.

### Protecting the data

- Sign-in through the company's identity provider (single sign-on) with multi-factor authentication; no shared accounts.
- Role-based access as defined in [Users and roles](#users-and-roles); downloads and exports limited and logged.
- Encrypt data in transit (TLS 1.2+) and at rest (database, file storage, backups).
- Host in a US data center inside the company's own cloud account or network; not on a personal account or a free hosting tier.
- No resume text goes to public AI services or outside parsing APIs unless IT and legal approve the vendor in writing.
- Malware scanning on every upload; resumes are previewed safely, never opened as executable content.
- Audit log kept for at least one year and reviewed monthly by the Admin.
- Run a vulnerability scan and fix high and critical findings before launch.

### Interns and real data

- Interns build and test with synthetic or redacted resumes. Real resumes are loaded only into the production system, by an Admin, after security review.
- Any intern who needs production access gets the least access needed, for a set period, approved by the program lead.

### Clearance information

- Treat clearance details on a resume as self-reported. The system records them, but verification happens through your Facility Security Officer (FSO) in the government system of record, outside this tool.
- Add a parsing check that flags resumes mentioning possibly sensitive program names or classification markings for FSO review before they enter search.

### Privacy and records retention

- Confirm with legal what candidates agreed to when these resumes were collected, and whether past resumes can be kept and searched.
- Set a retention period with legal and HR. Federal contractor and EEO recordkeeping rules set minimums, and state privacy laws (e.g., California's) can give applicants rights to access or delete their data.
- Support deleting one candidate completely (all resumes, notes, and search index entries) on request.
- Coordinate with IT and the FSO on whether this system falls inside any existing compliance boundary (e.g., a CMMC-scoped environment).

## Non-functional requirements

| Area            | Requirement                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Scale           | Handle 5000 resumes and 5 concurrent users without redesign (confirm the archive size in week 1)                                           |
| Search speed    | Under 3 seconds for 95% of searches                                                                                                        |
| Ingestion speed | At least 1,000 resumes an hour in bulk import; new single uploads searchable within 1 minute                                               |
| Availability    | Business hours, 99% uptime; planned maintenance after hours                                                                                |
| Backup          | Nightly backups kept 30 days; a restore tested before launch                                                                               |
| Browsers        | Current Chrome, Edge, Firefox, and Safari; usable on a laptop screen                                                                       |
| Accessibility   | WCAG 2.1 AA (also required for the Phase 2 public job board)                                                                               |
| Maintainability | Code in the company's Git repository, automated tests on search and parsing, a README and runbook so the next intern cohort can pick it up |
| API-first       | Every screen uses a documented internal API (OpenAPI spec); Phase 2 and the website use the same API                                       |

## Recommended architecture

A small web app over one API, a background worker for parsing, and three encrypted data stores fits a 12-week intern build and scales to Phase 2 without redesign.

**Phase 1 architecture: 3 entry points, 2 services, 3 data stores.** Every upload and search runs through one API. Uploads go to the API, which queues them for the worker; the worker parses each file and fills storage, the database, and the search index. Recruiters search through the same API, and the Phase 2 job board will too.

```mermaid
flowchart LR
    subgraph entry["Entry points"]
        direction TB
        web["<b>Recruiter web app</b><br/>Search, profiles,<br/>single uploads"]
        bulk["<b>Admin bulk import</b><br/>ZIP or folder of<br/>historical resumes"]
        board["<b>Public job board</b> (Phase 2)<br/>Apply form on<br/>company website"]
    end

    api["<b>API service</b><br/>SSO sign-in and roles<br/>Search and ranking<br/>Audit log of every action"]
    worker["<b>Ingestion worker</b><br/>Malware scan<br/>Text extraction and OCR<br/>Field and skill extraction"]

    subgraph stores["Encrypted data stores"]
        direction TB
        files[("<b>File storage</b><br/>Original resumes,<br/>never altered")]
        pg[("<b>PostgreSQL</b><br/>Candidates, skills,<br/>work history, notes")]
        idx[("<b>Search index</b><br/>OpenSearch: keywords,<br/>skills, location")]
    end

    web --> api
    bulk --> api
    board -.-> api
    api -->|queues new files| worker
    api --> stores
    worker --> stores

    style api fill:#e8f1fd,stroke:#2f6fdb,stroke-width:2px
    style board stroke-dasharray: 5 5
```

Dashed parts arrive in Phase 2 and reuse the same API.

| Component         | Role in Phase 1                                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Recruiter web app | Search, candidate profiles, and single-resume uploads. Calls the API only.                                              |
| Admin bulk import | Upload of a ZIP or folder of historical resumes. Calls the API only.                                                    |
| Public job board  | **Phase 2.** Apply form on the company website. Calls the same API.                                                     |
| API service       | SSO sign-in and roles, search and ranking, and an audit log of every action. Queues new files for the ingestion worker. |
| Ingestion worker  | Malware scan, text extraction and OCR, then field and skill extraction. Writes results to the data stores.              |
| File storage      | Original resumes, never altered.                                                                                        |
| PostgreSQL        | Candidates, skills, work history, and notes.                                                                            |
| Search index      | OpenSearch index for keywords, skills, and location.                                                                    |

The diagram draws one arrow from the API to the encrypted data stores as a group, so it doesn't show which store the API reads or writes for each action. The data model and search sections above fill that in.

| Layer                      | Recommendation                                                                                                        | Why                                                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Front end                  | React with TypeScript                                                                                                 | Widely taught, large component libraries, reusable for the Phase 2 job board                                          |
| API and worker             | Python (FastAPI), with a job queue (Celery and Redis, or the cloud provider's queue)                                  | Python has the strongest resume-parsing and text-processing libraries                                                 |
| Text extraction and OCR    | Apache Tika for documents, Tesseract for scanned images                                                               | Free, mature, handle PDF, Word, RTF, and images                                                                       |
| Field and skill extraction | Rules plus a skills dictionary, with spaCy for names and places; evaluate a commercial resume parser if budget allows | Rules are easy for interns to test and tune; a commercial parser can lift accuracy                                    |
| Database                   | PostgreSQL                                                                                                            | Reliable, free, handles relationships Phase 2 needs                                                                   |
| Search                     | OpenSearch (or Elasticsearch)                                                                                         | Built-in relevance scoring, synonyms, highlighting, location radius search, and vector search for the semantic option |
| Simpler alternative        | PostgreSQL full-text search with pgvector                                                                             | One fewer system to run if the archive is under about 50,000 resumes; weaker ranking controls                         |
| File storage               | Encrypted object storage (e.g., Amazon S3 or Azure Blob) in the company account                                       | Cheap, durable, access-logged                                                                                         |
| Sign-in                    | SSO through the company identity provider (e.g., Microsoft Entra ID or Okta)                                          | No new passwords; MFA and offboarding handled centrally                                                               |
| Deployment                 | Docker containers, built and tested by a CI pipeline                                                                  | Same setup on intern laptops and production                                                                           |

## Project plan and timeline

Phase 1 runs 12 weeks in six two-week sprints. Each sprint ends with a demo to recruiters. Two gates protect the real data: a security and legal review before production setup (end of week 2), and a security sign-off before any real resume is loaded (week 11).

| Weeks | Sprint focus             | Key deliverables                                                                                                                                                                                                 | Gate / milestone                                                  |
| ----- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1–2   | Discovery and setup      | Archive inventory (count, formats, location); recruiter interviews and 20 test requisitions; baseline time-to-shortlist; repo, CI, local Docker setup; synthetic test resume set; hosting and SSO requests filed | Security, FSO, and legal review of the plan                       |
| 3–4   | Ingestion foundation     | Database schema; upload API and bulk import; malware scan; text extraction and OCR; original files stored                                                                                                        | Demo: upload 500 synthetic resumes                                |
| 5–6   | Parsing and basic search | Contact, location, clearance, skill, and work-history extraction; skills synonym list; search index; keyword search with filters; first search screen                                                            | Demo: search "java python" with clearance filter                  |
| 7–8   | Ranking and profiles     | Relevance scoring; result explanations and highlighting; candidate profile with preview, notes, and tags; duplicate detection; SSO and roles                                                                     | Parsing accuracy measured on 100 hand-checked resumes             |
| 9–10  | Tuning and admin         | Ranking weights tuned against the test requisitions; job-description paste search; saved searches; audit log; retention tools; admin dashboard                                                                   | Recruiter usability test; FSO and legal re-review                 |
| 11–12 | Hardening and launch     | Vulnerability scan and fixes; backup and restore test; bulk load of the real archive by an Admin; user guide, runbook, API docs; handoff to staff owner                                                          | Security sign-off before real data loads; launch and handoff demo |

**Definition of done for Phase 1:** every Must requirement works in production, the success-metric targets in the overview are measured and reported, and a named staff owner has accepted the runbook.

## Team structure

The plan assumes 4–5 interns with a staff mentor. With fewer interns, cut the Should and Could items first.

| Role                           | Who                                | Responsibilities                                                  | Time                                |
| ------------------------------ | ---------------------------------- | ----------------------------------------------------------------- | ----------------------------------- |
| Product owner                  | Recruiting lead                    | Sets priorities, writes test searches, accepts features           | 2–3 hrs/week                        |
| Technical mentor               | Staff software engineer            | Architecture decisions, code reviews, unblocking                  | 4–6 hrs/week                        |
| IT / security contact          | IT                                 | Hosting, SSO, security review, production access                  | As needed; review in weeks 2 and 11 |
| FSO and legal                  | Facility Security Officer, counsel | Clearance-data handling, retention, consent                       | Two reviews (weeks 2 and 10)        |
| Intern: ingestion and parsing  | Intern 1                           | Upload pipeline, OCR, text extraction, field and skill extraction | Full time                           |
| Intern: search                 | Intern 2                           | Search index, query parsing, ranking, relevance testing           | Full time                           |
| Intern: back end and API       | Intern 3                           | Database, API, authentication, roles, audit log                   | Full time                           |
| Intern: front end              | Intern 4                           | Search screen, results, profile, upload and admin screens         | Full time                           |
| Intern: QA and data (optional) | Intern 5                           | Test data, parsing accuracy checks, test plan, user guide         | Full time                           |

Working rhythm: two-week sprints, a 15-minute daily standup, a demo to recruiters at the end of each sprint, and work tracked in one shared board.

## Designing for Phase 2

Six Phase 1 decisions keep the ATS and job board an extension of this system rather than a rewrite.

1. **Candidate-centered model.** Applications in Phase 2 attach to the existing candidate record, so a 2018 resume and a 2027 application show up on one profile.
2. **One reusable ingestion pipeline.** The same parse-and-index service handles bulk imports now and website applications later; only the entry point changes.
3. **API-first.** The recruiter screens, the future ATS screens, and the public job board all call the same documented API. The website never touches the database directly.
4. **Role-based permissions.** Hiring Manager and Candidate roles are added as configuration, not new security code.
5. **Job-description matching built once.** SE-7 (paste a job description, get ranked candidates) becomes automatic matching for every posted job.
6. **Source and consent tracking from day one.** Every record knows where it came from and when it expires, which Phase 2 needs for source reporting and applicant privacy notices.

### Phase 2 preview

- **Job posting:** requisitions with title, description, location, clearance, skills, and hiring manager; draft, open, on hold, and closed states.
- **Candidate apply flow:** a public apply form with resume upload, consent checkbox, and EEO self-identification kept separate from the recruiter view.
- **Pipeline:** stages per application, a kanban view, notes, and scheduling.
- **Website integration:** job list and job detail pages served from your own domain (e.g., careers.yourcompany.com) or embedded in the existing site, matched to its styling. Pages should be crawlable and include standard job-posting structured data so listings can appear in Google's job search.
- **Reporting:** time-to-fill, source effectiveness, pipeline conversion, and federal contractor compliance reports.
- **Security for a public site:** bot protection on the apply form, file scanning, and rate limits; the public site sits apart from the internal recruiter tool.

**Build vs. buy check before Phase 2.** Commercial ATS products, including some built for cleared recruiting, already provide posting, apply flows, and job-site syndication. Before committing interns to Phase 2, compare their cost against build effort. The Phase 1 database stays valuable either way, as your own searchable archive that can feed a purchased ATS through its API.

## Risks

| Risk                                                       | Impact                                              | Mitigation                                                                                                   |
| ---------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Resume data leaks or is accessed improperly                | Severe: harms candidates and the company's standing | Security requirements above, security review before real data loads, interns work with synthetic data        |
| Parsing accuracy is poor on old or oddly formatted resumes | Bad search results; recruiters stop trusting it     | Start from a proven open-source parser, measure accuracy weekly on a hand-checked sample, add a review queue |
| Scanned resumes need OCR and parse badly                   | Some candidates are invisible to search             | OCR in the pipeline, flag low-confidence files, full-text search as a fallback                               |
| Ranking doesn't match recruiter judgment                   | Low adoption                                        | Recruiters supply 20 test requisitions early; tune weights against them                                      |
| Scope creep into Phase 2 features                          | Phase 1 not finished in 12 weeks                    | Product owner holds the Must list; Phase 2 ideas go into a backlog                                           |
| Legal or consent questions block use of old resumes        | Archive cannot be loaded                            | Raise with legal in week 1; plan for a partial load if some records must be excluded                         |
| Knowledge leaves with the interns                          | System stalls after the program                     | Runbook, tests, documented API, recorded handoff demo, named staff owner                                     |
| Hosting or SSO approval takes longer than planned          | Delays the build                                    | Request hosting and SSO in week 1; build locally in containers meanwhile                                     |
