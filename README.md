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

## Phase 2 deliverable (D-2 — System Design)

Status: **Baseline v1.0 (complete, ready for Phase 3 implementation)**.

| Artifact | File |
| --- | --- |
| System Design & Development Report (23 pages) | `FlyMate_D2_Design_Report.docx` / `FlyMate_D2_Design_Report.pdf` |
| Three-tier architecture diagram | `diagrams/flymate_architecture_diagram.png` / `.svg` |
| Logical ER diagram (8 tables, 3NF) | `diagrams/flymate_er_diagram.png` / `.svg` |
| Physical SQLite schema (tested) | `database/schema.sql` |
| Nine colourful desktop wireframes (1280 × 900) | `wireframes/png/01_landing_login.png` … `09_admin_flights.png` |
| Editable wireframe sources | `wireframes/src/*.html` |

The D-2 report covers the selected stack (React 18 + Vite + MUI, Node.js + Express, SQLite), tier responsibilities, authentication/request flow, ER model and normalization, 41 REST API endpoints with request/response examples, 9 wireframes, security controls, performance design and the S6–S11 Phase 3 sprint plan.

### Visual direction

The UI is designed to be **colourful and presentation-ready**, matching the energy of the project PPT: navy/blue base (`#1F3864`, `#2E75B6`) with violet (`#7C5CDB`), teal (`#14B8A6`), amber (`#F59E0B`), coral/pink (`#EC4899`) and green (`#10B981`) accents, soft page gradients, gradient primary buttons, colour-coded stat/budget cards and pastel badges. Colour tokens are defined in Section 5.5 of the D-2 report and will be implemented through the Material UI theme in Phase 3.

## Planned baseline scope (Phases 2–5)

- Frontend: separated SPA (Vue 3 or React 18) with at least 5 pages and real API integration
- Backend: REST API with JWT authentication, bcrypt password hashing, role-based access and at least 12 endpoints
- Database: 8 related tables with enforced foreign keys (users, airlines, airports, flights, trips, trip_activities, expenses, saved_flights)
- Testing: at least 15 functional test cases and 5 unit tests
- Collaboration: at least 20 meaningful commits with genuine contributions from all four members

## Notes

- Proposed role allocation in the SRS is a planning baseline and should be confirmed by the team.
- Working draft `FlyMate_D1_SRS_Draft.docx` is kept for history; the final baseline is `FlyMate_D1_SRS.docx`.
