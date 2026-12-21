# FlyMate — Smart Flight & Travel Planning Assistant

**Course:** Software Project Development Training (Full-Stack)
**Topic:** T-15 — Flight & Travel Planning Assistant
**Group:** 17
**Repository:** https://github.com/Dipto143/Software-project_FlyMate

## Team members

| No. | Student name | Student ID | Proposed primary responsibility |
| --- | --- | --- | --- |
| 1 | Abrar Abdullah | 202353080124 | Requirements analysis and SRS documentation |
| 2 | Mahamud Nadem | 202353080023 | Backend REST API and database design |
| 3 | Sagor Anup Chandra | 202353080061 | Frontend UI/UX and API integration |
| 4 | Mondol Dipto | 202353080143 | Testing, repository management and deployment |

## Project overview

FlyMate is a full-stack web application that helps travelers search and compare flight records, save useful flights, plan trips and itineraries, record expenses and track trip budgets. Administrators manage the flight catalogue (flights, airlines, airports), user account status and aggregate statistics. Flight records and fares in the baseline are sample demonstration data; real ticket purchase and live airline inventory are out of scope.

## Phase 1 deliverable (D-1 — Requirements)

Status: **Baseline v1.0 (complete, ready for team review and instructor feedback)**.

| Artifact | File |
| --- | --- |
| Software Requirements Specification (final, 13 pages) | `FlyMate_D1_SRS.docx` / `FlyMate_D1_SRS.pdf` |
| Working draft (archive) | `FlyMate_D1_SRS_Draft.docx` |
| Use case diagram (PNG) | `diagrams/flymate_use_case_diagram.png` |
| Use case diagram (editable SVG) | `diagrams/flymate_use_case_diagram.svg` |

The SRS contains:

- Document control, team members, revision history and conventions
- Project overview, objectives, scope boundaries and assumptions/constraints
- Three roles (Visitor, Traveler, Administrator), permission matrix and access-control rules
- 14 testable functional requirements (FR-01 to FR-14) and 9 business rules (BR-01 to BR-09)
- 10 measurable non-functional requirements (NFR-01 to NFR-10) and baseline deliverables
- Use case diagram with 11 use cases and 3 actors, use case catalogue and 11 complete scenarios
- Logical data dictionary with 8 related tables in 3NF, relationships, deletion rules and data flows
- Glossary, Phase 1 review checklist, references and a requirements traceability matrix

## Planned baseline scope (Phases 2–5)

- Frontend: separated SPA (Vue 3 or React 18) with at least 5 pages and real API integration
- Backend: REST API with JWT authentication, bcrypt password hashing, role-based access and at least 12 endpoints
- Database: 8 related tables with enforced foreign keys (users, airlines, airports, flights, trips, trip_activities, expenses, saved_flights)
- Testing: at least 15 functional test cases and 5 unit tests
- Collaboration: at least 20 meaningful commits with genuine contributions from all four members

## Notes

- Proposed role allocation in the SRS is a planning baseline and should be confirmed by the team.
- Working draft `FlyMate_D1_SRS_Draft.docx` is kept for history; the final baseline is `FlyMate_D1_SRS.docx`.
