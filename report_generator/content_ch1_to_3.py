"""Chapters 1, 2, and 3 content for CrewX Major Project Report."""
from document_schema import DocBuilder
from content_ext_1_5 import (
    expand_ch1_intro,
    expand_ch1_need,
    expand_ch1_purpose,
    expand_ch2_objectives,
    expand_ch3_tech_eval,
    expand_ch3_cba_and_survey,
)
from content_ext_deep import expand_ch1_deep, expand_ch3_deep


def add_chapter_1_to_3(b: DocBuilder):
    # =========================================================================
    # CHAPTER 1: PROBLEM DEFINITION
    # =========================================================================
    b.chapter(1, 'Problem Definition')

    b.sec2('1.1', 'Introduction')
    b.paras(
        'Technical competitions—including national hackathons such as the Smart India Hackathon (SIH), '
        'collegiate coding marathons, UI/UX designathons, robotics sprints, and decentralized protocol builders’ '
        'gatherings—have evolved into vital catalysts for experiential engineering education. Across universities '
        'and technical institutes, participation in competitive problem-solving enables undergraduate students to '
        'translate theoretical coursework in algorithms, software engineering, relational databases, and web '
        'architecture into functional prototypes built under strict time constraints.',

        'Despite the rapid proliferation of hackathons and developer challenges across India and globally, the '
        'process of discovering compatible collaborators and coordinating multidisciplinary teams remains largely '
        'informal, ad-hoc, and unsystematic. While competition announcements themselves are hosted across disparate '
        'portals, college notice boards, social media channels, and institutional circulars, students rarely possess '
        'a unified mechanism to evaluate whether prospective teammates possess complementary technical proficiencies, '
        'verified availability windows, compatible experience levels, and dependable sprint execution track records.',

        '**CrewX – A Skill-Based Team Formation and Collaboration Platform for Technical Competitions** is conceived '
        'and engineered as a full-stack web application that bridges this operational divide between technical talent '
        'and competitive innovation opportunities. Developed using a decoupled modern architecture comprising **React.js**, '
        '**HTML5**, **CSS3**, and **JavaScript** on the presentation tier, **Python**, **Django**, and **Django REST '
        'Framework (DRF)** on the application tier, **MySQL** for ACID-compliant relational persistence, **JWT** and '
        'Role-Based Access Control (RBAC) for security, and **Django Channels with WebSockets** for low-latency '
        'bi-directional collaboration, CrewX unifies the entire lifecycle of competition preparation inside a single platform.',

        'Unlike generic job boards or unstructured chat servers, CrewX models team formation as an algorithmic '
        'complementarity problem governed by explicit event rules. Each registered participant maintains a structured '
        'skill portfolio (bounded to up to five verified core skills at registration to discourage keyword padding), '
        'preferred project role, experience tier, institutional metadata, GitHub identity, and real-time squad '
        'availability status. When a student creates or discovers a squad targeting a specific competition—such as '
        'a 6-member Smart India Hackathon team requiring at least one female participant—the platform enforces rule '
        'compliance programmatically while computing a transparent, weighted **Synergy Match Score** between open '
        'team vacancies and eligible candidates.'
    )

    b.fig('fig_1_1_problem_ecosystem.png',
          'Figure 1.1: Fragmented Manual Team Formation Workflow vs. Centralized CrewX Platform',
          width_in=6.0)

    b.paras(
        'As illustrated in Figure 1.1, CrewX replaces four disconnected manual bottlenecks—noisy messaging channels, '
        'scattered event calendars, guesswork-driven recruiting, and fragmented task tracking—with an integrated '
        'workspace structured around three clearly demarcated system actors:'
    )
    b.bullets([
        '**Guest Users:** Unauthenticated visitors who explore the CrewX home experience, read platform documentation '
        '(About), browse and filter public technical competitions, inspect event deadlines and team-size quotas, access '
        'contact dispatch channels, and transition smoothly into registration or sign-in.',
        '**Registered Users:** Authenticated students and competition builders who curate skill profiles, search teammates '
        'by stack/role/experience/availability, receive algorithmic synergy recommendations, create squads with open '
        'role vacancies, send invitations or apply to teams, collaborate through WebSocket chat and Kanban task boards, '
        'track notifications, submit peer trait ratings, and export competition history.',
        '**Administrators (Admin):** Privileged platform overseers who access a secure administrative console to '
        'search/view/block/unblock user accounts, publish and update competition metadata, oversee active team '
        'formations, resolve moderation reports (`tbl_Report`), inspect platform analytics, review audit logs, and '
        'manage system credentials.'
    ])

    b.table(
        'Table 1.1: Comparative Overview of CrewX Stakeholders and Primary Value Proposition',
        ['Stakeholder Group', 'Primary Pain Points Today', 'CrewX Platform Capabilities', 'Measurable Impact'],
        [
            ['Student Participants', 'Hard to find missing backend, AI, or design skills in peer circles',
             'Skill-filtered directory + weighted Synergy Engine with match explanations',
             'Faster formation of balanced multidisciplinary squads'],
            ['Team Captains / Leaders', 'Manual tracking of team size limits, female quotas & role gaps',
             'Automated team quota validator, invite workflow & vacant-role matching',
             'Zero last-minute disqualifications from eligibility rules'],
            ['Squad Members', 'Switching between Discord/WhatsApp, Trello, and spreadsheets',
             'Built-in Django Channels team chat, drag-and-drop Kanban tasks & alerts',
             'Higher sprint delivery accountability and task visibility'],
            ['Platform Administrators', 'No centralized moderation, spam control, or skill-trend metrics',
             'Admin dashboard with user block/unblock, report queue, audit logs & stats',
             'Clean data governance and competition ecosystem integrity'],
        ],
        col_widths_pct=[18, 27, 30, 25]
    )
    expand_ch1_intro(b)

    b.sec2('1.2', 'Need')
    b.paras(
        'The need for CrewX arises directly from empirical observations of collegiate participation patterns across '
        'engineering and computer applications programs. Every academic semester, thousands of technically capable '
        'students either abstain from hackathons altogether or underperform during final evaluations—not due to a lack '
        'of individual coding ability, but because of structural friction prior to and during team assembly.',

        'First, **difficulty in finding teammates with complementary technical skills** severely limits team capability. '
        'Students naturally network within homogeneous peer groups—for instance, four friends who all specialize in '
        'basic frontend web development often struggle to build an end-to-end solution requiring relational database '
        'modeling, REST API design, machine learning inference, or UI/UX prototyping. Without a searchable, role-aware '
        'discovery directory, capable developers in other batches or departments remain invisible.',

        'Second, **fragmented information regarding upcoming hackathons and coding contests** causes missed deadlines '
        'and poorly planned submissions. Critical competition attributes—registration cutoffs, permissible team sizes '
        '(e.g., 2–4 members versus mandatory 6-member teams), mode of participation (online, offline, hybrid), prize '
        'structures, and diversity rules—are scattered across dozens of external websites and institutional WhatsApp forwards.',

        'Third, there is a glaring **lack of a centralized platform for team collaboration and task tracking** tailored '
        'specifically to short-cycle competition sprints. Once a team forms on an external chat group, members frequently '
        'lose track of who owns which module, miss task deadlines, and possess no objective record of whether a '
        'teammate actually delivered assigned work reliably in previous competitions.',

        'Fourth, **inefficient manual team formation leads directly to skill mismatches and accountability gaps**. When '
        'recruitment happens purely through "anyone free for hackathon?" broadcasts, captains discover too late that a '
        'recruited member overclaimed expertise or lacks availability during the crucial 36-hour build window. By '
        'combining structured skill proficiency levels, explicit availability toggles, quota enforcement, and peer-rated '
        'delivery reliability, CrewX addresses the exact root causes of team failure.'
    )

    b.table(
        'Table 1.2: Root Cause Analysis of Manual Competition Team Formation Failures',
        ['Failure Dimension', 'Underlying Cause', 'Operational Consequence', 'CrewX Architectural Remedy'],
        [
            ['Skill Homogeneous Teams', 'Recruiting solely within immediate classroom friend circles',
             'Missing backend, security, cloud, or ML competencies during judging',
             'Complementarity scoring awards highest points to missing team skills'],
            ['Quota Non-Compliance', 'Misreading complex organizer guidelines (e.g., SIH female mandate)',
             'Portal rejection at registration deadline',
             'Atomic quota validator in team accept/invite workflows'],
            ['Ghosting & Unavailability', 'Unverified commitments during exam or internship schedules',
             'Half-built prototypes and missed demo submissions',
             'Explicit availability flag + historical Delivery Reliability score'],
            ['Collaboration Silos', 'Chat, tasks, and file milestones dispersed across 3–4 apps',
             'High coordination overhead during 24–48 hour sprints',
             'Integrated Room Chat (Channels), Task Board & Notifications'],
        ],
        col_widths_pct=[20, 26, 26, 28]
    )
    expand_ch1_need(b)

    b.sec2('1.3', 'Purpose')
    b.paras(
        'The overarching purpose of CrewX is to design, implement, and validate a unified, skill-aware web platform '
        'that streamlines the journey **from competition discovery to cohesive team execution and verified portfolio '
        'building**. Rather than functioning merely as a static competition directory or a generic social network, CrewX '
        'serves as an operational collaboration environment engineered for student innovators.',

        'From a software engineering perspective, the purpose of developing CrewX as a BCA Major Project is twofold: '
        '(1) to deliver a practical solution addressing real collegiate competition challenges, and (2) to demonstrate '
        'proficiency across the complete full-stack web development lifecycle—encompassing normalized MySQL schema '
        'design, RESTful API construction in Django REST Framework, stateless JWT authentication with role-based '
        'authorization, real-time WebSocket messaging using Django Channels, responsive single-page application design '
        'in React.js, and systematic testing.',

        'More specifically, the purpose of the platform manifests across four functional pillars:'
    )
    b.bullets([
        '**Centralized Event Intelligence:** Present verified competition listings with searchable categories, modes, '
        'computed status badges (`Open`, `Closing Soon`, `Closed`), team-size rules, and special quota mandates.',
        '**Algorithmic Teammate Matching:** Replace blind trial-and-error recruitment with deterministic weighted scoring '
        'that surfaces candidates filling vacant team roles and absent technical skills while explaining *"Why this match"* transparently.',
        '**Real-Time Squad Execution:** Equip newly formed teams with a private squad dashboard, persistent WebSocket '
        'group chat, Kanban sprint task tracking with deadlines, and event-driven notification alerts.',
        '**Trustworthy Developer Reputation:** Capture structured multi-trait peer evaluations and on-time task completion '
        'rates after sprints, synthesizing a verifiable **Crew Score** and downloadable participation portfolio PDF.'
    ])
    expand_ch1_purpose(b)
    expand_ch1_deep(b)

    # =========================================================================
    # CHAPTER 2: OBJECTIVE
    # =========================================================================
    b.chapter(2, 'Objective')
    b.paras(
        'The objectives of **CrewX – A Skill-Based Team Formation and Collaboration Platform for Technical Competitions** '
        'define the measurable engineering goals, user capabilities, and system guarantees established at project '
        'inception based on the approved CrewX Major Project Proposal. Every software component, database relation, '
        'and API endpoint in the system traces back to these core objectives.'
    )

    b.sec4('Primary Project Objectives')
    b.bullets([
        '**1. Build a Centralized Platform for Teammate Discovery:** Design an accessible, filterable developer '
        'directory enabling registered users to search prospective collaborators by technical skill, target role, '
        'experience tier, availability status, gender quota eligibility, and institution.',
        '**2. Implement a Weighted Skill-Based Matching Mechanism:** Develop a Python-based scoring engine on the '
        'Django backend (mirrored cleanly in client previews) that evaluates skill complementarity, open role fit, '
        'availability, experience balance, and historical reputation to rank candidate recommendations with clear match percentages.',
        '**3. Provide End-to-End Team Formation & Quota Compliance:** Enable users to create squads tied to specific '
        'competitions, specify vacant roles and join policies (`open`, `request`, `invite_only`), dispatch invitations, '
        'process join requests atomically, and enforce hard organizer rules such as maximum team capacity and mandatory '
        'diversity quotas.',
        '**4. Support Real-Time Collaboration (Chat, Tasks, Notifications):** Integrate Django Channels WebSockets for '
        'team chat, live presence awareness, and nudge/typing indicators alongside a drag-and-drop Kanban task board '
        'and automated notifications for invites, join requests, task assignments, approaching deadlines, and ratings.',
        '**5. Maintain Competition Information & Verified Skill Profiles:** Provide an always-accessible competition '
        'repository with search, category, team-size, and deadline tracking alongside structured user profiles capped '
        'at five primary skills at registration to ensure high-signal expertise profiles.',
        '**6. Establish Reputation, History & Administrative Governance:** Implement peer trait ratings, delivery '
        'reliability computation, competition participation history, and a dedicated Admin governance layer supporting '
        'user search/blocking, competition CRUD, report moderation, platform statistics, and audit logging.'
    ])

    b.sec4('Role-Specific Functional Objectives')
    b.table(
        'Table 2.1: Role-Wise Objectives and Architectural Traceability Matrix',
        ['System Role', 'Objective ID', 'Objective Description', 'Implementing Modules'],
        [
            ['Guest', 'OBJ-G1', 'Browse public home, about, competition listings & event details without login',
             'Public Portal, Competition ViewSet (AllowAny)'],
            ['Guest', 'OBJ-G2', 'Register a new account (with <=5 skills) or sign in via JWT authentication',
             'Accounts Auth API, Register & Login UI'],
            ['Guest', 'OBJ-G3', 'Submit inquiries through validated contact form',
             'Core Contact API & Contact Page'],
            ['Registered User', 'OBJ-U1', 'Manage developer profile, skills, proficiency, roles, GitHub & availability',
             'Accounts Profile & Skills Views, My Profile'],
            ['Registered User', 'OBJ-U2', 'Search teammates and view weighted Synergy Match recommendations',
             'Matching Service, Find Teammates & Recommended'],
            ['Registered User', 'OBJ-U3', 'Create squads, invite members, apply to teams & enforce quota rules',
             'Teams Service, My Teams, Create Team'],
            ['Registered User', 'OBJ-U4', 'Collaborate via team chat, Kanban tasks & actionable notifications',
             'Chat Consumer (WS), Tasks API, Notifications API'],
            ['Registered User', 'OBJ-U5', 'Evaluate teammates post-sprint, track Crew Score & export history PDF',
             'Reputation Service, Ratings & History Pages'],
            ['Admin', 'OBJ-A1', 'Moderate users (block/unblock), manage competitions & oversee teams',
             'Admin Console, Competition & User Ops'],
            ['Admin', 'OBJ-A2', 'Resolve abuse reports (tbl_Report), inspect platform metrics & audit logs',
             'Report Moderation Service & Audit Dashboard'],
        ],
        col_widths_pct=[16, 12, 44, 28]
    )

    b.sec4('Technical & Quality Objectives')
    b.paras(
        'Alongside functional capabilities, CrewX pursues strict engineering quality benchmarks suited for modern '
        'web platforms:'
    )
    b.bullets([
        '**API Consistency & Contract Clarity:** Expose clean, versioned RESTful JSON endpoints under `/api/v1/` with '
        'standardized error envelopes (`error`, `detail`, `fields`), pagination (`page`, `page_size`), filtering, '
        'searching, and automated OpenAPI/Swagger documentation (`/api/docs/`).',
        '**Security & Role Isolation:** Protect user passwords using Django PBKDF2 hashing, enforce short-lived JWT '
        'access tokens paired with blacklisting refresh token rotation, apply rate throttling on authentication and '
        'contact endpoints, and enforce strict team-membership checks on private chat, task boards, and rosters.',
        '**Data Integrity in MySQL:** Model all twelve relational entities using foreign keys, unique composite constraints '
        '(e.g., preventing duplicate peer ratings per team or duplicate memberships), and atomic database transactions '
        '(`transaction.atomic`) when accepting join requests or moving Kanban tasks.',
        '**Maintainable Modular Architecture:** Isolate business logic inside dedicated Python service modules (`services.py`), '
        'keep Axios/WebSocket transport concerns separated inside `src/services/`, and structure React state cleanly via '
        'Zustand stores.'
    ])
    expand_ch2_objectives(b)

    # =========================================================================
    # CHAPTER 3: SYSTEM STUDY
    # =========================================================================
    b.chapter(3, 'System Study')

    b.sec2('3.1', 'Feasibility Study')
    b.paras(
        'Before committing implementation effort to any software system, a comprehensive feasibility study is essential '
        'to determine whether the proposed solution is viable from economic, operational, technical, behavioral, and '
        'scheduling perspectives. Following standard software engineering methodology, the CrewX system was evaluated '
        'across each dimension prior to database construction and interface coding.'
    )

    b.sec3('3.1.1', 'Economic Feasibility')
    b.paras(
        'Economic feasibility assesses whether the expected tangible and intangible benefits of the proposed platform '
        'justify the financial outlay required for development, software licensing, and deployment. A deliberate '
        'architectural principle of CrewX is **zero proprietary software licensing dependency** during development.'
    )
    b.bullets([
        '**Open-Source Stack Zero License Cost:** React.js (MIT), Vite (MIT), Tailwind CSS (MIT), Python (PSF License), '
        'Django and Django REST Framework (BSD), Django Channels, MySQL Community Edition (GPL), VS Code, Git, and '
        'GitHub are all free for academic and initial deployment use.',
        '**Existing Academic Hardware:** Development and local verification run comfortably on standard student laptops '
        '(minimum 4 GB RAM, dual-core/quad-core CPU, 10 GB available storage) without specialized GPU or server clusters.',
        '**Scalable Cloud Deployment Option:** For live campus rollout, a minimal virtual private server or managed '
        'platform tier (estimated academic/pilot budget noted transparently in Section 3.2) is sufficient to serve '
        'hundreds of concurrent student users.'
    ])

    b.sec3('3.1.2', 'Feasibility Study')
    b.paras(
        'In accordance with the prescribed university format, this subsection consolidates the comparative feasibility '
        'assessment contrasting CrewX against existing alternatives available to students—namely (a) informal '
        'WhatsApp/Telegram campus groups and Discord servers, (b) standalone event aggregator websites (which list '
        'competitions without structured team-matching or collaboration), and (c) generic project tools (such as '
        'Trello or Jira without hackathon quota awareness).'
    )
    b.table(
        'Table 3.1: Comparative Study — Existing Approaches vs. Proposed CrewX Platform',
        ['Evaluation Criterion', 'WhatsApp / Discord Groups', 'External Contest Portals', 'CrewX Platform (Proposed)'],
        [
            ['Skill-Based Matching Score', 'None (manual keyword scrolling)', 'Basic/minimal tag filters',
             'Weighted multi-factor Synergy Score (0–100) + reasons'],
            ['Quota Validation (e.g. SIH)', 'Manual spreadsheet checking', 'Text-only rule display',
             'Programmatic member-limit & female-quota enforcement'],
            ['Max-Skill Noise Prevention', 'Self-claims without structure', 'Unbounded tag lists',
             'Max 5 verified core skills + 1–5 proficiency scale'],
            ['Integrated Sprint Workspace', 'Unstructured chat only', 'None after registration',
             'Channels WebSocket chat + Kanban tasks + alerts'],
            ['Reputation & Delivery Tracking', 'None', 'Basic participation badges',
             '5-trait peer ratings, delivery reliability & Crew Score'],
            ['Academic License & Custom Cost', 'N/A (Third-party hosted)', 'Closed proprietary SaaS',
             'Full-stack open-source ownership & full campus control'],
        ],
        col_widths_pct=[22, 24, 24, 30]
    )

    b.sec3('3.1.3', 'Operational Feasibility')
    b.paras(
        'Operational feasibility examines how naturally end users—college students, hackathon team captains, and '
        'faculty/club administrators—can adopt and operate the platform without extensive training manuals or administrative overhead.'
    )
    b.bullets([
        '**Familiar Web Ergonomics:** CrewX runs directly inside any modern desktop or mobile browser (Chrome, Edge, '
        'Firefox, Safari) with zero client installation required.',
        '**Frictionless Guest Onboarding:** Prospective users can browse competitions, inspect deadlines, and explore '
        'teammate skill profiles immediately in Guest mode before deciding to register.',
        '**Clear Error Feedback & Guardrails:** Form validation messages map directly to fields (e.g., enforcing '
        'maximum 5 skills at registration, rejecting self-ratings, and blocking team actions that would break SIH '
        'diversity quotas), preventing silent user mistakes.',
        '**Minimal Administrative Effort:** Administrators operate from a single console to add competitions, block '
        'abusive accounts, review flagged reports, and view live growth metrics without running raw SQL queries.'
    ])

    b.sec3('3.1.4', 'Technical Feasibility')
    b.paras(
        'Technical feasibility evaluates whether the chosen technology stack can reliably satisfy functional, concurrency, '
        'security, and data-integrity requirements within the team’s skillset.'
    )
    b.fig('fig_3_2_system_architecture.png',
          'Figure 3.2: CrewX Full-Stack Three-Tier & Real-Time WebSocket System Architecture',
          width_in=6.0)
    b.table(
        'Table 3.2: Technology Stack Justification and Architectural Contribution',
        ['Layer', 'Technology', 'Technical Rationale & System Contribution'],
        [
            ['Frontend UI', 'React.js, HTML5, CSS3, JavaScript',
             'Component-based SPA architecture with fast virtual DOM rendering, responsive Tailwind CSS theming, and interactive Kanban/chat views.'],
            ['Backend API', 'Python 3.11+, Django 5, Django REST Framework',
             'Rapid, secure MVC/MVT development with mature ORM, serializers, pagination, filtering, throttling, and OpenAPI schema generation.'],
            ['Database', 'MySQL 8 (PyMySQL driver)',
             'ACID-compliant relational storage ensuring referential integrity across users, skills, teams, requests, tasks, ratings, and reports.'],
            ['Auth & RBAC', 'JWT (SimpleJWT) & Role Permissions',
             'Stateless Bearer authentication with short-lived access tokens, refresh token rotation/blacklisting, and Guest/User/Admin isolation.'],
            ['Real-Time', 'Django Channels, Daphne ASGI & WebSockets',
             'Persistent bi-directional socket connections for instant team chat, live online presence tracking, typing indicators, and nudges.'],
            ['Tooling', 'VS Code, Git, GitHub, Postman, Figma',
             'IDE productivity, distributed version control, REST endpoint verification, and high-fidelity interface wireframing prior to build.'],
        ],
        col_widths_pct=[15, 30, 55]
    )

    b.table(
        'Table 3.3: Minimum Hardware and Software Requirements (Development & Client)',
        ['Category', 'Requirement Component', 'Minimum Baseline Specification'],
        [
            ['Developer / Server Hardware', 'Processor & Memory', '64-bit Dual-Core CPU (or Apple Silicon/x64), Minimum 4 GB RAM (8 GB recommended)'],
            ['Developer / Server Hardware', 'Disk Storage', 'Minimum 10 GB free disk space (for Python environment, Node modules, MySQL data & logs)'],
            ['Server / Dev Software', 'Operating System', 'Windows 10/11, macOS, or Linux (Ubuntu 22.04+)'],
            ['Server / Dev Software', 'Backend Runtime & DB', 'Python 3.11+, MySQL 8.0+ Server, Node.js 18+ (for React Vite build)'],
            ['Client / End-User', 'Browser & Connectivity', 'Modern Chromium/Firefox/Safari browser with WebSocket support & active broadband/campus Wi-Fi'],
        ],
        col_widths_pct=[24, 24, 52]
    )
    expand_ch3_tech_eval(b)

    b.sec3('3.1.5', 'Motivational Feasibility')
    b.paras(
        'Motivational feasibility addresses the human behavioral dimension: why students and administrators will actively '
        'choose to adopt CrewX instead of reverting to ad-hoc group chats. CrewX embeds clear structural incentives into '
        'everyday usage:'
    )
    b.bullets([
        '**Meritocratic Discovery:** Capable students from lesser-known batches or branches gain visibility purely '
        'through verified skills and delivery reliability rather than social popularity.',
        '**Portfolio & Resume Asset:** Every completed hackathon sprint, peer rating, and Crew Score feeds into a '
        'verified participation timeline and one-click exportable **CrewX Portfolio PDF** useful for internships and placements.',
        '**Reduced Coordination Stress:** Team leaders save hours of vetting candidates manually and avoid mid-hackathon '
        'dropouts thanks to explicit availability toggles and reputation indicators.'
    ])

    b.sec3('3.1.6', 'Schedule Feasibility')
    b.paras(
        'Schedule feasibility verifies whether all design, backend, frontend, integration, and testing milestones fit '
        'within the 20-week academic project window for the 2026–2027 BCA Major Project cycle. By adopting an iterative '
        'milestone structure—finalizing database models and REST contracts early before wiring React views—both '
        'contributors (Ashmi Sharma and Tejal Sharma) can work concurrently across frontend and backend modules without blocking.'
    )
    b.fig('fig_3_1_gantt_schedule.png',
          'Figure 3.1: CrewX 20-Week Academic Development Schedule (Planned Estimates)',
          width_in=6.0)

    b.sec2('3.2', 'Cost and Benefit Analysis')
    b.paras(
        'Cost and Benefit Analysis weighs estimated financial and engineering investments against anticipated operational '
        'value. *Note: Because CrewX is an academic BCA Major Project built on university-student hardware using '
        'open-source software, the figures in Tables 3.4 and 3.5 represent clearly labeled **planning estimates and '
        'assumptions** for an optional single-campus pilot deployment rather than actual commercial expenditure.*'
    )
    b.table(
        'Table 3.4: Estimated Development and Optional Pilot Hosting Costs (Assumptions)',
        ['Cost Category', 'Item Description', 'Development Phase Estimate', 'Annual Pilot Estimate (INR)'],
        [
            ['Software Licenses', 'Python, Django, React, MySQL Community, VS Code, Git', 'INR 0 (Open Source)', 'INR 0 (Open Source)'],
            ['Development Hardware', 'Student personal laptops already owned', 'INR 0 (Sunk/Existing)', 'INR 0'],
            ['Cloud Compute & DB', 'Single 2-vCPU / 4 GB RAM Linux VPS + MySQL + Redis', 'INR 0 (Localhost Dev)', 'INR 7,200 – 12,000 / yr'],
            ['Domain & SSL Cert', 'Standard `.app` / `.in` domain + Let’s Encrypt TLS', 'INR 0 (Localhost Dev)', 'INR 1,000 / yr + INR 0 SSL'],
            ['Email / Monitoring', 'SMTP free tier / console logs during pilot', 'INR 0', 'INR 0 – 1,500 / yr'],
            ['Total Estimated Outlay', 'Combined Financial Investment Assumption', 'INR 0 (Academic Dev)', 'INR 8,200 – 14,500 / yr'],
        ],
        col_widths_pct=[22, 34, 22, 22]
    )

    b.table(
        'Table 3.5: Projected Tangible and Intangible Platform Benefits',
        ['Benefit Classification', 'Benefit Area', 'Expected Qualitative / Operational Gain'],
        [
            ['Tangible (Operational)', 'Team Formation Time Reduction',
             'Cuts teammate search and vetting time from days of manual messages to minutes via weighted recommendations.'],
            ['Tangible (Governance)', 'Zero Quota Disqualification',
             'Eliminates costly registration rejections by validating team-size and diversity mandates pre-submission.'],
            ['Tangible (Consolidation)', 'Tool Consolidation',
             'Replaces separate chat, Kanban tracker, and deadline spreadsheets with one cohesive browser workspace.'],
            ['Intangible (Academic)', 'Cross-Department Collaboration',
             'Connects CS, BCA, Data Science, and Design students across years to raise institutional hackathon win rates.'],
            ['Intangible (Career)', 'Verified Execution Proof',
             'Provides faculty, mentors, and recruiters transparent peer-validated trait scores and downloadable portfolios.'],
        ],
        col_widths_pct=[22, 26, 52]
    )

    b.sec2('3.3', 'Fact Finding Techniques')
    b.paras(
        'To ensure that CrewX reflects genuine operational workflows rather than theoretical assumptions, four classical '
        'structured Fact Finding Techniques were employed during Requirement Analysis:'
    )
    b.bullets([
        '**1. Structured Interviews:** Informal and semi-structured discussions were conducted with frequent student '
        'hackathon participants, past Smart India Hackathon team captains, and technical club coordinators to catalog '
        'how squads actually assemble, where dropouts occur, and why teams struggle with skill balance.',
        '**2. Document & Rule Inspection:** Official competition rulebooks (including Smart India Hackathon team '
        'composition rules—6 members mandatory with minimum 1 female participant—alongside ETHIndia, Flipkart GRiD, '
        'and Google Solution Challenge guidelines) were inspected to extract data fields (`team_size_min`, `team_size_max`, '
        '`quota_rules`, `registration_deadline`, `mode`).',
        '**3. Observation of Existing Workflows:** Existing campus Discord servers, Telegram groups, and manual Google '
        'Forms used for hackathon team matching were observed, confirming common failure points: duplicate skill overlap, '
        'missing experience clarity, and stalled threads once 4–5 messages buried earlier introductions.',
        '**4. Comparative Portal Review:** Public competition directories and collaborative boards were reviewed to '
        'identify functional gaps—specifically noting that listing portals lack post-formation sprint Kanban boards, '
        'live chat, and peer reliability tracking.'
    ])
    b.table(
        'Table 3.6: Summary of Insights Gathered Through Fact Finding Techniques',
        ['Technique Applied', 'Target Source', 'Key Finding Captured', 'Resulting System Design Decision'],
        [
            ['Interviews', 'Student Captains & Builders', 'Users inflate long 20-tag skill lists, diluting match quality',
             'Strict cap of max 5 skills at registration + 1–5 proficiency ratings'],
            ['Document Review', 'SIH & Hackathon Rulebooks', 'Teams get rejected when diversity/size rules are violated',
             'JSON `quota_rules` field + atomic validator on invite/accept'],
            ['Observation', 'Campus Chat Channels', 'Messages lack persistent task state & deadline reminders',
             'Coupled Django Channels Chat + Kanban Task Board + 24h Alert Command'],
            ['Portal Analysis', 'Existing Contest Sites', 'No verifiable trust signal exists for reliable teammates',
             '5-trait Rating model + Delivery Reliability + Crew Score calculation'],
        ],
        col_widths_pct=[18, 22, 30, 30]
    )

    b.sec2('3.4', 'System Overview')
    b.paras(
        'At a macro level, **CrewX** operates as a multi-role web platform connecting three conceptual domains: '
        '**(1) Competition & Talent Discovery**, **(2) Algorithmic Team Formation**, and **(3) Real-Time Collaborative '
        'Execution & Reputation**.'

        'In the public layer (**Guest access**), unauthenticated visitors experience the interactive landing page, '
        'review platform documentation, search and filter the curated catalog of technical competitions (`Open`, '
        '`Closing Soon`, `Closed`), inspect detailed event dossiers, send inquiries via the Contact page, or onboard '
        'via Registration/Login.'

        'Upon JWT authentication (**Registered User access**), the system unlocks the personalized Mission Control '
        'Dashboard summarizing active squads, pending sprint tasks, top recommended teammate matches, and delivery '
        'reliability metrics. Users manage their developer profile (role, university, GitHub link, availability toggle, '
        'skills), browse the teammate directory with multi-faceted filters, invoke the **Synergy Matching Engine** to '
        'evaluate compatibility scores against open team roles, form new squads with configurable join policies, '
        'process invitations and join requests, communicate inside live WebSocket chat rooms, manage Kanban tasks across '
        '`todo`, `in_progress`, and `done` columns, respond to actionable notifications, rate past teammates across five '
        'professional traits, and export a formatted one-page Portfolio PDF.'

        'In the administrative governance layer (**Admin access**), authorized staff oversee system health through '
        'user search and account block/unblock controls, competition creation/editing/deletion, team oversight, '
        'moderation report resolution (`tbl_Report`), growth/category analytics, audit logs, and secure credential '
        'management.'
    )
    expand_ch3_cba_and_survey(b)
    expand_ch3_deep(b)
