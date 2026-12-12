"""Genuine deep-dive technical sections expanding Chapters 1–5."""
from document_schema import DocBuilder


def expand_ch1_intro(b: DocBuilder):
    b.sec4('Evolution & Typology of Technical Competitions')
    b.paras(
        'Modern student technical competitions vary dramatically in format, evaluation criteria, regulatory composition, '
        'and duration. Understanding these structural variations is critical to designing a team-formation engine '
        'that generalizes across campus coding marathons and national ministry hackathons alike. Broadly, collegiate '
        'competitions observed by the CrewX domain study fall into five categories summarized in Table 1.3.'
    )
    b.table(
        'Table 1.3: Taxonomy of Technical Competitions Supported by CrewX',
        ['Competition Category', 'Representative Events', 'Typical Team Size', 'Key Skill Mix Required', 'Special Constraints'],
        [
            ['National Civic & GovTech Hackathons', 'Smart India Hackathon (SIH), UNESCO India-Africa', '6 Members Fixed',
             'Full Stack + Embedded/IoT + AI/ML + UI Design + Pitch Lead', 'Mandatory minimum 1 female member quota; institutional endorsement'],
            ['Web3 & Protocol Hackathons', 'ETHIndia, ETHGlobal, Solana Buildathons', '2 – 4 Members',
             'Solidity / Rust, Smart Contracts, ZK Proofs, React/Wagmi Frontend', '36-hour intense live coding; strict on-chain demo submission'],
            ['Corporate Campus Engineering Sprints', 'Flipkart GRiD, Adobe GenSolve, Walmart Sparkathon', '2 – 4 Members',
             'Distributed Systems, Computer Vision, Security, Scalable Backend', 'Multi-round elimination (MCQ, coding, architecture, prototype)'],
            ['Social Impact & Cloud Challenges', 'Google Solution Challenge, Microsoft Imagine Cup', '1 – 4 Members',
             'Flutter/Mobile, Cloud Architecture, ML Inference, SDG Domain UI', 'Cross-disciplinary UN SDG alignment & measurable field pilot'],
            ['Autonomous Systems & RL Contests', 'AWS DeepRacer League, NASA Space Apps', '1 – 5 Members',
             'Reinforcement Learning, Python, Physics/Telemetry Simulation, Cloud', 'Iterative simulation training logs & reproducibility metrics'],
        ],
        col_widths_pct=[20, 22, 13, 25, 20]
    )


def expand_ch1_need(b: DocBuilder):
    b.sec4('Quantifying Pre-Competition Friction: Manual Timeline Breakdown')
    b.paras(
        'To further demonstrate the practical necessity of CrewX, Table 1.4 contrasts how a typical five-student '
        'cohort allocates effort during the crucial seven-day window preceding a major competition registration cutoff '
        'under traditional unstructured workflows versus the centralized CrewX operational workflow.'
    )
    b.table(
        'Table 1.4: Pre-Registration Lifecycle — Traditional Workflow vs. CrewX Platform Workflow',
        ['Preparation Stage', 'Traditional Manual Workflow', 'CrewX Integrated Workflow'],
        [
            ['Day 1–2: Event Discovery', 'Checking 5–8 Telegram/WhatsApp groups & separate contest sites; missing eligibility footnotes.',
             'Unified `/competitions` catalog with real-time `Closing Soon` indicators & structured quota rules.'],
            ['Day 2–4: Teammate Vetting', 'Posting text bios in general chats; DM-ing dozens of peers blindly without portfolio validation.',
             'Synergy Engine scores missing skills, open role alignment, availability & reliability in seconds.'],
            ['Day 4–5: Quota & Roster Lock', 'Last-minute realization that team lacks a required specialist or violates female-quota mandate.',
             'Live 6-slot quota compliance pipeline blocks invalid merges early and highlights exact open roles.'],
            ['Day 6–7: Sprint Kickoff', 'Spinning up separate Discord servers, Trello boards, and shared sheets from scratch.',
             'Instant transition into Squad Dashboard with WebSocket Team Chat & pre-linked Kanban Task Board.'],
        ],
        col_widths_pct=[22, 39, 39]
    )


def expand_ch1_purpose(b: DocBuilder):
    b.sec4('Project Scope and Explicit System Boundaries')
    b.table(
        'Table 1.5: Scope Boundaries — Included System Capabilities vs. Out-of-Scope Items',
        ['System Boundary Dimension', 'Explicitly In-Scope (CrewX v1.0)', 'Out-of-Scope (Deferred to Future Roadmap)'],
        [
            ['User Identity & Profiles', 'Email/JWT registration, max-5 skills cap, proficiency ratings, availability toggle, role titles.',
             'Automated LeetCode/Codeforces judge scraping or Aadhaar KYC verification.'],
            ['Matching & Recommendations', 'Weighted Python scoring on skills, open roles, availability, experience balance & reputation.',
             'Deep-learning LLM resume parsing or collaborative neural graph embeddings.'],
            ['Team & Quota Engine', 'Open/Request/Invite-Only policies, role vacancies, atomic join acceptance & JSON quota checks.',
             'Automated payment splitting of cash prize payouts or legal IP agreements.'],
            ['Collaboration Tools', 'Django Channels WebSocket chat, presence, typing/nudges, drag-and-drop Kanban tasks, alerts.',
             'Built-in browser video/audio WebRTC conferencing or IDE live code co-editing.'],
            ['Reputation & Portfolio', '5-trait same-team peer evaluations, delivery reliability %, Crew Score & one-page PDF export.',
             'On-chain NFT credential minting or third-party HR ATS integrations.'],
        ],
        col_widths_pct=[22, 42, 36]
    )


def expand_ch2_objectives(b: DocBuilder):
    b.sec4('SMART Engineering Goals and Verification Benchmarks')
    b.paras(
        'Each primary project objective in Chapter 2 is formulated according to the **SMART** criteria (**Specific, '
        'Measurable, Achievable, Relevant, Time-bound**) so architectural completeness and system quality can be '
        'verified objectively during project evaluation.'
    )
    b.table(
        'Table 2.2: SMART Engineering Goals & Verification Criteria for CrewX',
        ['Goal ID', 'Engineering Focus', 'Measurable Completion Benchmark'],
        [
            ['SMART-01', 'Controlled Skill Signal Quality', 'Enforce strict hard validation rejecting registration payloads exceeding 5 technical skills while storing 1–5 proficiency grades.'],
            ['SMART-02', 'Deterministic Multi-Factor Matching', 'Compute 0–100 Synergy Match score plus transparent textual explanations covering missing role skills in < 200ms per query batch.'],
            ['SMART-03', 'Zero-Violation Team Quota Enforcement', 'Guarantee 100% atomic rejection of invite/accept mutations that would violate competition capacity or minimum female representation rules.'],
            ['SMART-04', 'Full-Duplex Real-Time Collaboration', 'Deliver authenticated Django Channels WebSocket chat rooms rejecting non-members (code 4003) and persisting history in MySQL.'],
            ['SMART-05', 'Automated Accountability Loops', 'Recalculate Delivery Reliability & Crew Score cleanly on every Kanban task completion change or peer trait rating submission.'],
            ['SMART-06', 'Administrative Governance & Audit', 'Support role-isolated Admin operations for user block/unblock, competition updates, report moderation (`tbl_Report`), and statistics.'],
        ],
        col_widths_pct=[13, 28, 59]
    )


def expand_ch3_tech_eval(b: DocBuilder):
    b.sec4('Comparative Architectural & Stack Evaluation')
    b.paras(
        'During Technical Feasibility assessment (`3.1.4`), candidate frameworks and databases were evaluated against '
        'four engineering criteria: concurrency capability, relational data integrity, ecosystem maturity for student '
        'maintainers, and full-stack portability across Windows, macOS, and Linux. Tables 3.7 and 3.8 summarize the '
        'architectural trade-offs justifying CrewX’s selected stack.'
    )
    b.table(
        'Table 3.7: Comparative Database Evaluation — MySQL 8 vs. NoSQL Document Store',
        ['Criterion', 'MySQL 8 (Selected RDBMS)', 'Document Store (e.g., MongoDB)'],
        [
            ['Referential Integrity', 'Native foreign keys & `ON DELETE CASCADE` enforce consistency across 12 entities.', 'No native cross-collection FK constraints at storage engine level.'],
            ['Many-to-Many Modeling', 'Clean junction tables (`tbl_UserSkill`, `tbl_TeamMember`) with composite unique constraints.', 'Requires manual array deduplication and dual-write synchronization.'],
            ['Transactional Quota Safety', 'InnoDB `SELECT ... FOR UPDATE` locks team rows atomically when filling last slot.', 'Multi-document ACID transactions add latency and complexity.'],
            ['Academic Alignment', 'Standard relational SQL directly demonstrates BCA RDBMS normalization & ER design.', 'Document schemas obscure relational normalization concepts.'],
        ],
        col_widths_pct=[22, 42, 36]
    )

    b.table(
        'Table 3.8: Comparative Backend Framework Evaluation — Django 5 + DRF vs. Minimal Microframeworks',
        ['Criterion', 'Django 5 + DRF + Channels (Selected)', 'Lightweight Microframework (e.g., Flask)'],
        [
            ['Built-In Admin Governance', 'Immediate production-grade Django Admin customizable for users, competitions, reports & audits.', 'Requires building every admin CRUD screen manually from scratch.'],
            ['Security Defaults', 'PBKDF2 password hashing, ORM parameterization against SQLi, CORS & DRF throttling built in.', 'Security middleware must be assembled and audited piecemeal.'],
            ['Real-Time Support', 'Official Django Channels ASGI seamlessly shares Django ORM & JWT middleware with WebSockets.', 'Requires separate Socket.IO/async server process and manual auth bridging.'],
        ],
        col_widths_pct=[22, 42, 36]
    )


def expand_ch3_cba_and_survey(b: DocBuilder):
    b.sec4('Multi-Year Academic Pilot Cost Projection & Campus Survey Findings')
    b.paras(
        'To contextualize Section 3.2 and 3.3 rigorously, Table 3.9 projects estimated 3-year Total Cost of Ownership '
        '(TCO) under an institutional self-hosted or cloud-VPS pilot model, while Table 3.10 synthesizes structured '
        'student survey observations collected during Fact Finding.'
    )
    b.table(
        'Table 3.9: 3-Year Academic Pilot TCO Projection (Illustrative Planning Estimates)',
        ['Year', 'Estimated Infrastructure Tier', 'Compute + MySQL + Redis', 'Maintenance / Domain', 'Projected Annual Total'],
        [
            ['Year 1 (Campus Pilot)', 'Single 2-vCPU / 4 GB VPS + Local backups', 'INR 9,600', 'INR 1,200', 'INR 10,800'],
            ['Year 2 (Inter-College)', '4-vCPU / 8 GB VPS + Managed MySQL instance', 'INR 21,600', 'INR 1,500', 'INR 23,100'],
            ['Year 3 (Multi-Region)', 'Load-balanced 2x App Nodes + Redis Cluster', 'INR 42,000', 'INR 2,500', 'INR 44,500'],
        ],
        col_widths_pct=[20, 32, 18, 15, 15]
    )

    b.table(
        'Table 3.10: Sample Student Questionnaire & Fact-Finding Themes (Summary Matrix)',
        ['Inquiry Theme', 'Observed Student Challenge', 'Design Feature Directly Derived'],
        [
            ['Team Search Time', 'Majority of respondents spent >3 days DM-ing peers for balanced teams', 'Synergy Engine + Filters (`/teammates`, `/recommended`)'],
            ['Skill Inflation', 'Self-claimed 15-skill resumes masked lack of core production depth', 'Max 5 core skills rule at registration + proficiency levels'],
            ['Quota Confusion', 'Teams routinely overlooked SIH female-member or min/max size constraints', 'Competition `quota_rules` JSON + live 6-slot validator UI'],
            ['Sprint Dropouts', 'Uncommitted recruits abandoned sprints mid-hackathon', 'Explicit availability toggle + Delivery Reliability Crew Score'],
        ],
        col_widths_pct=[20, 42, 38]
    )

    b.sec4('End-to-End Platform Navigation & Workspace Architecture')
    b.paras(
        'CrewX distinguishes visually and structurally between its **Public Navigator Layout** (accessible to Guests '
        'for discovery and onboarding) and its **Authenticated Desktop Workspace Layout** (accessible to Registered Users '
        'with sidebar/desktop shortcuts, live unread notification badges, and real-time socket sync).'
    )
    b.table(
        'Table 3.11: Complete 18-Page User Interface Topology of CrewX',
        ['Access Scope', 'Route Path', 'Screen Title', 'Core Interactive Capability'],
        [
            ['Public (Guest/All)', '`/`, `/home`', 'The Room Home Page', 'Interactive illustrated workspace desk linking to all platform portals'],
            ['Public (Guest/All)', '`/about`', 'About CrewX', 'Platform mission, weighted matching explanation & architecture summary'],
            ['Public (Guest/All)', '`/competitions`', 'Browse Competitions', 'Search, category filter, team-size filter, sort & pagination'],
            ['Public (Guest/All)', '`/competitions/:id`', 'Competition Details', 'Event dossier, quota guidelines banner, participating squads & CTAs'],
            ['Public (Guest/All)', '`/teammates`', 'Find Teammates', 'Multi-filter talent directory with rotating MemberCards & invite modal'],
            ['Public (Guest/All)', '`/recommended`', 'Recommended (Synergy)', 'Squad-targeted candidate ranking with Synergy % ring & match reasons'],
            ['Public (Guest/All)', '`/register`, `/login`', 'Auth Portals', 'Registration (max 5 skills validation), JWT login, GitHub & Guest mode'],
            ['Public (Guest/All)', '`/contact`', 'Contact Us', 'Validated dispatch inquiry form persisted via `/api/v1/contact/`'],
            ['Authenticated User', '`/dashboard`', 'Mission Control Dashboard', 'KPI summary cards, active squads, sprint task table & top 3 matches'],
            ['Authenticated User', '`/profile`', 'My Profile & Resume', 'Profile editing, skill tiles CRUD, availability toggle & print export'],
            ['Authenticated User', '`/teams/create`', 'Create Team', 'Competition target selector, join policy, vacant roles & quota rules'],
            ['Authenticated User', '`/teams`', 'My Teams & Rosters', '6-slot SIH quota tracker, member management & accept/decline requests'],
            ['Authenticated User', '`/teams/chat`', 'Team Chat Messenger', 'Real-time Django Channels chat, online member roster & window nudges'],
            ['Authenticated User', '`/teams/tasks`', 'Sprint Kanban Board', 'Drag-and-drop To Do / In Progress / Done columns & Add Task modal'],
            ['Authenticated User', '`/notifications`', 'Notifications Dispatch', 'Tab filters (`all`, `unread`, `invite`, `task`), Mark Read & Accept/Decline'],
            ['Authenticated User', '`/reputation`', 'Ratings & Crew Score', 'Overall score badge, 4 trait bars, endorsements & Rate-a-Teammate modal'],
            ['Authenticated User', '`/history`', 'History & Portfolio PDF', 'Chronological competition archive & ReportLab PDF download button'],
            ['Admin Role', '`/admin/` / Admin Portal', 'Admin Governance Console', 'User search/block, event CRUD, team management, reports, stats & audits'],
        ],
        col_widths_pct=[16, 18, 24, 42]
    )
    b.fig(
        'fig_3_3_home_landing.png',
        'Figure 3.3: Real-Time Screenshot — Public Landing Workspace ("The Room") Portal (localhost:3002/home)',
        width_in=5.8,
    )


def expand_ch4_api_and_tests(b: DocBuilder):
    b.sec4('Standardized API Error Handling & Validation Contract')
    b.paras(
        'Every REST endpoint under `/api/v1/` routes exceptions through CrewX’s custom DRF exception handler '
        '(`apps/core/exceptions.py`), flattening nested serializer errors into a consistent JSON envelope `{error, detail, '
        'fields}`. This guarantees deterministic client form-field error mapping across React registration, squad '
        'creation, task validation, and peer rating modals.'
    )
    b.table(
        'Table 4.7: Standardized HTTP Status Codes and Error Envelope Semantics',
        ['HTTP Status', 'Error Code Token', 'Triggering System Condition', 'Frontend Handling Behavior'],
        [
            ['400 Bad Request', '`validation_error`', 'Exceeding 5 skills, self-rating, non-teammate rating, capacity overflow, quota rule block.', 'Displays exact `fields` or `detail` alert inline on active form.'],
            ['401 Unauthorized', '`not_authenticated` / `token_not_valid`', 'Missing or expired Bearer JWT access token.', 'Axios interceptor silently calls `POST /auth/refresh/` once and retries request.'],
            ['403 Forbidden', '`permission_denied`', 'Non-leader editing squad/accepting request; non-member accessing chat/tasks/roster; blocked user.', 'Blocks unauthorized state mutation and surfaces access error notice.'],
            ['404 Not Found', '`not_found`', 'Invalid team ID, competition slug, task ID, or notification ID.', 'Renders clean EmptyState fallback or safely aborts request.'],
            ['429 Too Many Requests', '`throttled`', 'Exceeding `20/min` on auth routes or `10/hr` on contact dispatch.', 'Prevents brute-force credential stuffing and spam floods cleanly.'],
        ],
        col_widths_pct=[16, 22, 34, 28]
    )


def expand_ch5_sdlc_states(b: DocBuilder):
    b.sec4('Iterative SDLC Phase Breakdown & Deliverable Matrix')
    b.paras(
        'Figure 5.1 through Figure 5.5 operate within an **Iterative Incremental SDLC Framework**. Table 5.4 details '
        'the activities, verification criteria, and software engineering artifacts produced in each lifecycle phase.'
    )
    b.table(
        'Table 5.4: CrewX Iterative SDLC Phases, Engineering Activities & Exit Criteria',
        ['SDLC Phase', 'Core Engineering Activities', 'Primary Tools', 'Phase Exit Criteria'],
        [
            ['1. Planning & Analysis', 'Problem definition, fact-finding interviews, competition quota analysis, feasibility & COCOMO estimation.', 'Docs, Proposal PPTX', 'Approved Requirements & Role Matrix'],
            ['2. System & DB Design', 'Context/Level-1 DFDs, ER & Schema diagrams across 12 tables, Figma UI system design.', 'Figma, ER Modeling', '3NF Schema & 18-Page Wireframes'],
            ['3. Backend Implementation', 'Custom User/JWT, Competitions, Teams/Quota Engine, Synergy Matching, Channels WS, ReportLab PDF.', 'Python, Django, MySQL', 'Clean `makemigrations` + Seeded DB'],
            ['4. Frontend Implementation', 'React 18 SPA, Zustand stores, Axios JWT refresh layer, Tailwind CSS, Channels WS client wrapper.', 'React, Vite, VS Code', 'Zero-error `npm run build` Bundle'],
            ['5. Verification & Integration', 'Pytest unit/integration/WS suite + live Daphne/MySQL HTTP & WebSocket flow checks.', 'Pytest, Postman, Node', 'All Core API/WS Tests Passing'],
            ['6. Documentation & Closure', 'Technical manual, Data Dictionary compilation, User Guide, Deployment readiness checklist.', 'ReportLab, Python-Docx', 'Completed Major Project Report'],
        ],
        col_widths_pct=[18, 38, 18, 26]
    )

    b.sec4('Domain Entity State Transition Specifications')
    b.paras(
        'Critical entities in CrewX follow strict state-machine transitions enforced in Python service functions inside '
        '`transaction.atomic()` blocks so concurrent requests cannot leave entities in corrupted states.'
    )
    b.table(
        'Table 5.5: State Transition Matrix Across Competition, Team, JoinRequest, Task & Report',
        ['Entity', 'Valid States', 'Trigger Event / Guard Condition', 'Resulting State & Side Effects'],
        [
            ['Competition', '`Open` -> `Closing Soon` -> `Closed`', 'Server date reaches <= 7 days or > `registration_deadline`', 'Status property auto-updates; UI displays warning badges cleanly.'],
            ['Team', '`forming` -> `full` -> `submitted`', '`accept_team_request` fills last slot (`remaining == 0`)', 'Transitions to `full`; member removal reverts `full` -> `forming`.'],
            ['JoinRequest', '`pending` -> `accepted` / `declined` / `cancelled`', 'Leader accepts request OR Invitee accepts invite (quota OK)', 'Creates `TeamMember`, fills open `TeamRole`, dispatches `Notification`.'],
            ['Task', '`todo` <-> `in_progress` <-> `done`', 'Team member drags/drops card or calls `PATCH /tasks/{id}/move/`', 'Sets/clears `completed_at`; triggers `recalculate_reputation(assignee)`.'],
            ['Report (`tbl_Report`)', '`open` -> `reviewed` -> `resolved` / `dismissed`', 'Admin inspects report & optionally blocks offending user', 'Updates `resolved_by`, `resolved_at`, `admin_notes` & Audit Log.'],
        ],
        col_widths_pct=[16, 24, 30, 30]
    )
