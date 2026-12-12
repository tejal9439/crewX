"""Chapters 6, 7, and 8 content for CrewX Major Project Report."""
from document_schema import DocBuilder
from content_ext_6_8 import (
    expand_ch6_normalization_and_api,
    expand_ch7_extra_source,
    expand_ch8_mitigations,
)
from content_ext_deep import expand_ch7_deep, expand_ch8_deep


def add_chapter_6_to_8(b: DocBuilder):
    # =========================================================================
    # CHAPTER 6: DATA DICTIONARY
    # =========================================================================
    b.chapter(6, 'Data Dictionary')

    b.sec2('6.1', 'System Design')
    b.paras(
        'The Data Dictionary and System Design specification formalize the logical and physical storage architecture of '
        'CrewX inside **MySQL 8** (`utf8mb4` character set, InnoDB transactional engine). All tables adhere to **Third '
        'Normal Form (3NF)**: attributes depend strictly on each table’s primary key (`user_id`, `competition_id`, '
        '`team_id`, etc.), many-to-many relationships between users and skills or users and teams are resolved via '
        'explicit junction entities (`tbl_UserSkill`, `tbl_TeamMember`), and composite unique keys guard against '
        'duplicate memberships, duplicate skills, and repeat same-team peer ratings.'
    )

    b.fig('fig_6_1_er_diagram.png',
          'Figure 6.1: Entity Relationship (ER) Diagram Covering All 12 Core CrewX Entities',
          width_in=6.0)

    b.fig('fig_6_2_db_schema.png',
          'Figure 6.2: Physical MySQL Relational Schema Diagram with Primary & Foreign Key Links',
          width_in=6.0)

    b.fig('fig_6_3_activity_collab.png',
          'Figure 6.3: UML Activity Diagram for Team Discovery, Quota Validation, Collaboration & Reputation',
          width_in=5.8)

    b.sec4('Complete Relational Data Dictionary (12 Entities)')
    b.paras(
        'Tables 6.1 through 6.12 document the exact schema structure for every entity specified in the CrewX proposal '
        '(`tbl_User`, `tbl_Skill`, `tbl_UserSkill`, `tbl_Competition`, `tbl_Team`, `tbl_TeamMember`, `tbl_JoinRequest`, '
        '`tbl_Task`, `tbl_Message`, `tbl_Rating`, `tbl_Notification`, and `tbl_Report`). Note that inside Django’s ORM '
        'configuration, physical table prefixes map cleanly to app-scoped tables while preserving identical relational columns and constraints.'
    )

    dd_tables = [
        (
            'Table 6.1: tbl_User — Registered Developers & Administrators',
            'Stores authentication credentials, academic identity, role metadata, availability flag, and account status (including Admin block/unblock state).',
            'Relationships: 1:N with tbl_UserSkill, tbl_Team (leader), tbl_TeamMember, tbl_Message (sender), tbl_Notification, tbl_Rating (rater/ratee), and tbl_Report.',
            [
                ['user_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique internal user surrogate identifier'],
                ['email', 'VARCHAR(254)', 'UNIQUE, NOT NULL, IDX', 'Primary login email address'],
                ['password', 'VARCHAR(128)', 'NOT NULL', 'PBKDF2-SHA256 salted password hash'],
                ['full_name', 'VARCHAR(150)', 'NOT NULL', 'Developer full display name'],
                ['university', 'VARCHAR(180)', 'DEFAULT ""', 'University / Institution name'],
                ['university_id', 'VARCHAR(80)', 'DEFAULT ""', 'Student roll/registration ID'],
                ['role_title', 'VARCHAR(120)', 'DEFAULT "Full Stack Engineer"', 'Primary technical role title'],
                ['github_username', 'VARCHAR(100)', 'DEFAULT ""', 'GitHub handle for portfolio links'],
                ['avatar_style', 'JSON', 'DEFAULT "{}"', 'Generated retro avatar seed & palette tokens'],
                ['gender', 'VARCHAR(24)', 'IDX, BLANK OK', 'Used exclusively for team diversity quota validation'],
                ['experience_level', 'VARCHAR(20)', 'CHECK (beginner/interm./adv.)', 'Seniority tier used in Synergy Engine'],
                ['is_available', 'BOOLEAN', 'DEFAULT TRUE, IDX', 'Squad availability status flag'],
                ['is_active / is_staff', 'BOOLEAN', 'DEFAULT TRUE / FALSE', 'Account moderation block switch & Admin access flag'],
                ['created_at', 'DATETIME', 'AUTO_NOW_ADD', 'Account registration timestamp (UTC)'],
            ]
        ),
        (
            'Table 6.2: tbl_Skill — Normalized Technical Skill Catalog',
            'Maintains canonical, deduplicated technical skill tags grouped by engineering domain.',
            'Relationships: 1:N with tbl_UserSkill; M:N with TeamRole required skills.',
            [
                ['skill_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique skill identifier'],
                ['name', 'VARCHAR(80)', 'UNIQUE, NOT NULL', 'Canonical skill title (e.g., React, Django, PyTorch)'],
                ['category', 'VARCHAR(80)', 'DEFAULT "General", IDX', 'Domain group (Frontend, Backend, AI/ML, Security, Cloud)'],
            ]
        ),
        (
            'Table 6.3: tbl_UserSkill — Developer Skill Proficiencies (Junction)',
            'Associates each registered user with up to 5 verified core technical skills and self-assessed proficiency.',
            'Relationships: N:1 -> tbl_User (user_id), N:1 -> tbl_Skill (skill_id). App validation caps count <= 5 at registration.',
            [
                ['user_skill_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Surrogate mapping identifier'],
                ['user_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Owner developer ID'],
                ['skill_id', 'BIGINT', 'FK -> tbl_Skill, CASCADE', 'Referenced skill catalog ID'],
                ['proficiency', 'SMALLINT UNSIGNED', 'CHECK (1 <= val <= 5), IDX', 'Skill proficiency rating (1=Beginner to 5=Expert)'],
                ['years', 'SMALLINT UNSIGNED', 'DEFAULT 1', 'Years of practical experience with skill'],
                ['(user_id, skill_id)', 'COMPOSITE INDEX', 'UNIQUE TOGETHER', 'Prevents duplicate assignment of identical skill per user'],
            ]
        ),
        (
            'Table 6.4: tbl_Competition — Hackathons & Technical Contests',
            'Stores competition metadata, team-size bounds, deadlines, prizes, and structured JSON quota mandates.',
            'Relationships: 1:N with tbl_Team (`competition_id`). Dynamic property computes Open / Closing Soon / Closed.',
            [
                ['competition_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique competition primary key'],
                ['slug', 'VARCHAR(120)', 'UNIQUE, NOT NULL', 'URL-friendly identifier (e.g., sih-2026)'],
                ['title', 'VARCHAR(200)', 'NOT NULL, IDX', 'Official competition name'],
                ['organizer', 'VARCHAR(200)', 'NOT NULL', 'Sponsoring ministry, university, or organization'],
                ['category', 'VARCHAR(150)', 'NOT NULL, IDX', 'Track category (AI, Web3, Robotics, National Innovation)'],
                ['mode / location', 'VARCHAR(20)/VARCHAR(180)', 'DEFAULT "hybrid"', 'Online, Offline, or Hybrid venue info'],
                ['team_size_min / max', 'SMALLINT UNSIGNED', 'DEFAULT 2 / 4, IDX', 'Minimum and maximum allowed members per squad'],
                ['registration_deadline', 'DATE', 'NOT NULL, IDX', 'Submission cutoff date driving status badges'],
                ['start_date / end_date', 'DATE', 'NULLABLE', 'Event execution start and conclusion dates'],
                ['prize / website_url', 'VARCHAR(180) / URL', 'BLANK OK', 'Award pool & external organizer registration portal'],
                ['quota_rules', 'JSON', 'DEFAULT "{}"', 'Structured constraints e.g. {"team_size":6,"min_female":1}'],
            ]
        ),
        (
            'Table 6.5: tbl_Team — Registered Competition Squads',
            'Represents a student team competing in a target event under a designated captain and join policy.',
            'Relationships: N:1 -> tbl_Competition, N:1 -> tbl_User (leader); 1:N -> tbl_TeamMember, TeamRole, tbl_JoinRequest, tbl_Task, tbl_Message, tbl_Rating.',
            [
                ['team_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique team identifier'],
                ['competition_id', 'BIGINT', 'FK -> tbl_Competition, CASCADE', 'Target competition being entered'],
                ['leader_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Team captain owning admin/invite privileges'],
                ['name', 'VARCHAR(150)', 'NOT NULL, IDX', 'Squad display name (min 3 characters)'],
                ['description', 'TEXT', 'DEFAULT ""', 'Project mission statement / tagline'],
                ['join_policy', 'VARCHAR(20)', 'CHECK (open/request/invite_only)', 'Controls external user join behavior'],
                ['status', 'VARCHAR(20)', 'CHECK (forming/full/submitted)', 'Squad lifecycle stage updated on quota saturation'],
                ['accent / tags', 'VARCHAR(20) / JSON', 'DEFAULT "#2563eb" / []', 'Retro workspace accent color & stack tags'],
                ['created_at', 'DATETIME', 'AUTO_NOW_ADD', 'Timestamp when squad was formed'],
            ]
        ),
        (
            'Table 6.6: tbl_TeamMember — Active Squad Roster Membership',
            'Links users to teams along with their assigned functional role and join timestamp.',
            'Relationships: N:1 -> tbl_Team (`team_id`), N:1 -> tbl_User (`user_id`). Enforces membership authorization for Chat & Tasks.',
            [
                ['member_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique roster entry ID'],
                ['team_id', 'BIGINT', 'FK -> tbl_Team, CASCADE', 'Parent squad ID'],
                ['user_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Member developer ID'],
                ['role', 'VARCHAR(120)', 'DEFAULT "Member"', 'Assigned responsibility inside team'],
                ['joined_at', 'DATETIME', 'AUTO_NOW_ADD', 'Timestamp when user entered roster'],
                ['(team_id, user_id)', 'COMPOSITE INDEX', 'UNIQUE TOGETHER', 'Guarantees a user joins any given squad at most once'],
            ]
        ),
        (
            'Table 6.7: tbl_JoinRequest — Team Invitations & Join Applications',
            'Manages two-way recruitment workflows (`invite` dispatched by leader, `join_request` submitted by applicant).',
            'Relationships: N:1 -> tbl_Team, N:1 -> tbl_User (`from_user`, `to_user`), nullable FK -> `TeamRole`. Triggers quota checks on acceptance.',
            [
                ['request_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique invitation/application ID'],
                ['request_type', 'VARCHAR(20)', 'CHECK (join_request/invite)', 'Direction of recruitment initiation'],
                ['team_id', 'BIGINT', 'FK -> tbl_Team, CASCADE', 'Target team for membership'],
                ['from_user_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Initiator (applicant or inviting leader)'],
                ['to_user_id', 'BIGINT', 'FK -> tbl_User, NULLABLE', 'Target recipient for direct leader invitations'],
                ['role_id / role_title', 'BIGINT / VARCHAR(150)', 'FK TeamRole, SET_NULL', 'Target open vacancy title requested'],
                ['message', 'TEXT', 'DEFAULT ""', 'Personal pitch or invitation note'],
                ['status', 'VARCHAR(20)', 'CHECK (pending/accepted/declined/cancelled)', 'Mutable request lifecycle state'],
                ['created_at', 'DATETIME', 'AUTO_NOW_ADD, IDX', 'Dispatch timestamp'],
            ]
        ),
        (
            'Table 6.8: tbl_Task — Sprint Kanban Work Items',
            'Stores actionable sprint tasks assigned to squad members, driving progress bars and on-time delivery metrics.',
            'Relationships: N:1 -> tbl_Team, N:1 -> tbl_User (`assignee`, `created_by`). Updates ReputationScore when marked Done.',
            [
                ['task_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique task card identifier'],
                ['team_id', 'BIGINT', 'FK -> tbl_Team, CASCADE', 'Owning squad workspace'],
                ['title / description', 'VARCHAR(200) / TEXT', 'title NOT NULL', 'Actionable summary and technical acceptance details'],
                ['status', 'VARCHAR(20)', 'CHECK (todo/in_progress/done), IDX', 'Kanban column stage'],
                ['priority', 'VARCHAR(20)', 'CHECK (low/medium/high), IDX', 'Task urgency triage tag'],
                ['assignee_id', 'BIGINT', 'FK -> tbl_User, SET_NULL', 'Responsible team member (validated to belong to team)'],
                ['deadline / completed_at', 'DATE / DATETIME', 'NULLABLE', 'Due date & timestamp captured when moved to Done'],
                ['order', 'INT UNSIGNED', 'DEFAULT 0', 'Zero-based vertical card ordering within column'],
                ['created_by_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Authoring team member'],
            ]
        ),
        (
            'Table 6.9: tbl_Message — Real-Time & Persisted Team Chat Logs',
            'Persists every text message and window nudge exchanged inside a team’s Django Channels WebSocket room.',
            'Relationships: N:1 -> tbl_Team (`team_id`), N:1 -> tbl_User (`sender_id`). Paired with `MessageReadState` for unread tracking.',
            [
                ['message_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique message identifier'],
                ['team_id', 'BIGINT', 'FK -> tbl_Team, CASCADE, IDX', 'Target squad chat channel'],
                ['sender_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Sending team member'],
                ['content', 'TEXT', 'NOT NULL', 'Message body text'],
                ['is_nudge', 'BOOLEAN', 'DEFAULT FALSE', 'Flags high-priority attention nudge events'],
                ['created_at', 'DATETIME', 'AUTO_NOW_ADD, IDX', 'Chronological message ordering key'],
            ]
        ),
        (
            'Table 6.10: tbl_Rating — Multi-Trait Peer Evaluations',
            'Captures structured 1–5 peer evaluations across five traits after working together on the same team.',
            'Relationships: N:1 -> tbl_User (`rater_id`, `ratee_id`), N:1 -> tbl_Team (`team_id`). Aggregates into `ReputationScore`.',
            [
                ['rating_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique evaluation identifier'],
                ['rater_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Evaluating teammate (constraint: rater_id != ratee_id)'],
                ['ratee_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Evaluated teammate'],
                ['team_id', 'BIGINT', 'FK -> tbl_Team, CASCADE', 'Shared squad establishing eligibility'],
                ['communication', 'SMALLINT UNSIGNED', 'CHECK (1..5)', 'Clarity & responsiveness rating'],
                ['technical_skill', 'SMALLINT UNSIGNED', 'CHECK (1..5)', 'Architecture & engineering competence'],
                ['teamwork / leadership / punctuality', 'SMALLINT UNSIGNED', 'CHECK (1..5)', 'Collaboration, initiative, and deadline adherence'],
                ['comment', 'TEXT', 'DEFAULT ""', 'Written qualitative peer endorsement'],
                ['(rater_id, ratee_id, team_id)', 'COMPOSITE INDEX', 'UNIQUE TOGETHER', 'Prevents repeat ratings for same peer on same team'],
            ]
        ),
        (
            'Table 6.11: tbl_Notification — Event Alerts & Actionable Prompts',
            'Stores asynchronous alerts for invitations, join requests, task assignments, approaching deadlines, and ratings.',
            'Relationships: N:1 -> tbl_User (`user_id`). JSON `data` stores foreign IDs enabling direct Accept/Decline buttons.',
            [
                ['notification_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique alert ID'],
                ['user_id', 'BIGINT', 'FK -> tbl_User, CASCADE, IDX', 'Recipient user'],
                ['type', 'VARCHAR(20)', 'CHECK (invite/request/task/chat/system/rating)', 'Filter tab & badge category'],
                ['title / body', 'VARCHAR(180) / TEXT', 'NOT NULL', 'Alert headline and descriptive summary'],
                ['data', 'JSON', 'DEFAULT "{}"', 'Structured action context (`request_id`, `team_id`, `task_id`)'],
                ['is_read', 'BOOLEAN', 'DEFAULT FALSE, IDX', 'Unread status counter flag'],
                ['created_at', 'DATETIME', 'AUTO_NOW_ADD, IDX', 'Emission timestamp'],
            ]
        ),
        (
            'Table 6.12: tbl_Report — User Moderation & Content Abuse Reports',
            'Supports Administrative governance by logging user-submitted abuse, spam, or policy violation reports for triage and audit.',
            'Relationships: N:1 -> tbl_User (`reporter_id`, `target_user_id`, `resolved_by_id`), nullable FK -> tbl_Team.',
            [
                ['report_id (id)', 'BIGINT AUTO_INC', 'PK, NOT NULL', 'Unique moderation ticket identifier'],
                ['reporter_id', 'BIGINT', 'FK -> tbl_User, CASCADE', 'Submitting registered user'],
                ['target_user_id', 'BIGINT', 'FK -> tbl_User, NULLABLE', 'Reported user profile or message author'],
                ['team_id', 'BIGINT', 'FK -> tbl_Team, NULLABLE', 'Optional associated team context'],
                ['category', 'VARCHAR(50)', 'NOT NULL', 'Violation class (Spam, Harassment, Fake Profile, Quota Abuse)'],
                ['description', 'TEXT', 'NOT NULL', 'Evidence & incident description submitted by reporter'],
                ['status', 'VARCHAR(20)', 'CHECK (open/reviewed/resolved/dismissed)', 'Admin triage workflow status'],
                ['resolved_by_id / admin_notes', 'BIGINT / TEXT', 'NULLABLE', 'Acting Admin user ID and audit resolution notes'],
                ['created_at / resolved_at', 'DATETIME', 'AUTO_NOW_ADD / NULLABLE', 'Ticket submission and closure timestamps'],
            ]
        ),
    ]

    for cap, purp, rels, rows in dd_tables:
        b.p(f'**Purpose:** {purp}  \n*{rels}*')
        b.table(
            cap,
            ['Field Name', 'Data Type', 'Key / Constraints', 'Description'],
            rows,
            col_widths_pct=[24, 20, 24, 32]
        )

    # =========================================================================
    # 6.2 SCHEDULING
    # =========================================================================
    b.sec2('6.2', 'Scheduling')
    b.paras(
        'Project scheduling organizes all analysis, UI prototyping, database engineering, backend API development, '
        'WebSocket messaging, testing, and documentation tasks into sequential and overlapping milestones across a '
        '20-week project calendar (matching Figure 3.1). Task assignments are balanced cleanly between **Ashmi Sharma '
        '(24BCAN0127)** and **Tejal Sharma (24BCAN0350)**.'
    )
    b.table(
        'Table 6.13: Detailed Work Breakdown Structure (WBS) & Schedule (Planning Estimates)',
        ['WBS Code', 'Phase & Task Description', 'Duration', 'Timeline', 'Dependencies', 'Primary Deliverable'],
        [
            ['WBS-1.1', 'Topic selection, literature survey & problem definition', '2 Weeks', 'W1–W2', 'None', 'Approved Synopsis & Problem Statement'],
            ['WBS-1.2', 'Stakeholder interviews, competition rule review & feasibility study', '3 Weeks', 'W3–W5', 'WBS-1.1', 'Feasibility Report & SIH Quota Specs'],
            ['WBS-2.1', 'MySQL ER modeling, 12-table normalization & DFD diagrams', '2 Weeks', 'W5–W6', 'WBS-1.2', 'ER Diagram, Schema & Data Dictionary'],
            ['WBS-2.2', 'Figma UI/UX wireframes, color tokens & component system', '2 Weeks', 'W6–W7', 'WBS-1.2', 'Design System & 18 Page Wireframes'],
            ['WBS-3.1', 'Django 5 setup, custom User model, JWT auth & skill endpoints', '2 Weeks', 'W8–W9', 'WBS-2.1', 'Auth API & Max-5 Skill Validation'],
            ['WBS-3.2', 'Competition ViewSet, Teams, Quota Validator & Matching Engine', '3 Weeks', 'W10–W12', 'WBS-3.1', 'Synergy Score API & Atomic Join Logic'],
            ['WBS-3.3', 'Channels WebSocket Chat, Tasks Kanban, Notifications & Portfolio PDF', '2 Weeks', 'W12–W13', 'WBS-3.2', 'ASGI Real-Time Chat & ReportLab PDF'],
            ['WBS-4.1', 'React.js SPA pages, Zustand stores & Axios JWT Refresh layer', '4 Weeks', 'W13–W16', 'WBS-2.2, WBS-3.2', 'Integrated Full-Stack React App'],
            ['WBS-5.1', 'Pytest suite, API Postman validation & live E2E verification', '2 Weeks', 'W16–W17', 'WBS-3.3, WBS-4.1', 'Test Case Matrix & Defect Fixes'],
            ['WBS-6.1', 'BCA Major Project Report compilation, proofreading & final review', '3 Weeks', 'W18–W20', 'WBS-5.1', 'Bound Report PDF, DOCX & Presentation'],
        ],
        col_widths_pct=[10, 30, 10, 11, 14, 25]
    )

    # =========================================================================
    # 6.3 ESTIMATES OF EFFORT
    # =========================================================================
    b.sec2('6.3', 'Estimates of Effort')
    b.paras(
        'Software effort estimation establishes realistic engineering capacity requirements prior to construction. '
        'For CrewX, effort is modeled using the **Basic Constructive Cost Model (COCOMO-I)** under the **Organic Project '
        'Mode** (suitable for small, experienced teams developing familiar web/database applications with flexible requirements). '
        '*All COCOMO figures below represent theoretical academic planning estimates rather than commercial timesheet accounting.*'
    )
    b.callout(
        'COCOMO-I (Organic Mode) Effort & Schedule Estimation Equations',
        'Estimated Size (S):  ~12.5 KLOC (approx. 7.0 KLOC React/JS Frontend + 5.5 KLOC Python/Django Backend & Tests)\n'
        'Organic Constants:   a_b = 2.4,  b_b = 1.05,  c_b = 2.5,  d_b = 0.38\n'
        'Effort (E)         = a_b * (S)^b_b = 2.4 * (12.5)^1.05  =  2.4 * 14.19  ≈  34.0 Person-Months (gross single-module)\n'
        'Adjusted Real-World E (with Modern Frameworks / ORM reuse, EAF = 0.42):  34.0 * 0.42 ≈ 14.3 Person-Months\n'
        'Development Time (TDEV) = 2.5 * (14.3)^0.38 = 2.5 * 2.75 ≈ 6.9 Months (compressed to ~5 Months via Django/React scaffolding)\n'
        'Average Staffing (SS)   = E / TDEV = 14.3 / 6.9 ≈ 2.07 Developers  -> Matches 2-Student BCA Team cleanly!'
    )

    b.table(
        'Table 6.14: Function Point & Codebase Volume Estimation Breakdown',
        ['Estimation Element', 'Count / Complexity', 'Estimated KLOC Contribution', 'Notes'],
        [
            ['Frontend React Pages & Components (18+ views)', 'High UI Interactivity', '6.5 – 7.2 KLOC', 'Includes Room landing, Kanban, Chat, Forms & Retro CSS'],
            ['Frontend Services, Mappers & Zustand Stores', '13 JS modules', '1.2 – 1.5 KLOC', 'Axios JWT refresh, WS wrapper, normalized API mappers'],
            ['Backend Django Apps (Models, Serializers, Views)', '9 modular apps, 12 entities', '3.5 – 4.2 KLOC', 'Includes custom User, Quota validator, Channels consumer, PDF'],
            ['Automated Tests & Seed Management Commands', 'Unit + Async WS tests', '1.0 – 1.4 KLOC', 'Pytest verification & realistic 25-user hackathon seeder'],
            ['Total Estimated Project Footprint', 'Combined Full-Stack', '12.2 – 14.3 KLOC', 'Supports 2-developer parallel execution cleanly'],
        ],
        col_widths_pct=[32, 18, 20, 30]
    )

    # =========================================================================
    # 6.4 MODULES OF CREWX
    # =========================================================================
    b.sec2('6.4', 'Modules of CrewX')
    b.paras(
        'CrewX partitions its user-facing and administrative capabilities across cohesive web modules aligned strictly '
        'with user permissions (**Guest**, **Registered User**, and **Admin**).'
    )
    b.table(
        'Table 6.15: Complete Directory of CrewX Modules Across Roles, UI Pages & Endpoints',
        ['User Role', 'Module / Page Name', 'Primary Capabilities Provided', 'Backing Backend Endpoint(s)'],
        [
            ['Guest', 'Home & About Portal', 'Interactive workspace desk overview, platform mission & onboarding routes', 'Static / Public SPA'],
            ['Guest', 'Browse & Competition Details', 'Search/filter competitions, inspect deadlines, prize pools, team size & quotas', '`GET /api/v1/competitions/`'],
            ['Guest', 'Register & Login Portal', 'Email/JWT signup (<=5 skills), password validation, GitHub OAuth & Guest observer toggle', '`POST /auth/register/`, `/auth/login/`'],
            ['Guest', 'Contact Us Dispatch', 'Submit validated inquiry messages delivered to platform inbox', '`POST /api/v1/contact/`'],
            ['Registered User', 'Mission Control Dashboard', 'Active squads summary, sprint progress bar, top synergy matches & sprint task snapshot', '`GET /api/v1/dashboard/`'],
            ['Registered User', 'My Profile & Skills', 'Edit bio/university/GitHub, add/remove up to 5 skills, toggle squad availability', '`GET/PATCH /auth/me/`, `/users/me/skills/`'],
            ['Registered User', 'Find Teammates Directory', 'Filter active builders by skill, role, experience, availability & gender quota; send invite', '`GET /api/v1/users/`, `POST /teams/{id}/invite/`'],
            ['Registered User', 'Recommended (Synergy Engine)', 'Ranked candidate list with 0–100 Synergy % ring & factor-by-factor match reasons', '`GET /teams/{id}/recommendations/`'],
            ['Registered User', 'Create Team & My Teams', 'Create competition squad, publish vacant roles, accept/decline requests & track SIH quota', '`CRUD /teams/`, `/requests/{id}/accept/`'],
            ['Registered User', 'Team Chat Messenger', 'Real-time WebSocket chat room, online presence list, typing & window nudges', '`WS /ws/chat/{id}/`, `GET /messages/`'],
            ['Registered User', 'Team Tasks Kanban Board', 'Drag-and-drop To Do / In Progress / Done board with priorities, assignees & deadlines', '`CRUD /teams/{id}/tasks/`, `/move/`'],
            ['Registered User', 'Notifications Inbox', 'Filter alerts by tab, Mark Read / All Read, inline Invite Accept/Decline actions', '`GET /notifications/`, `/accept/`'],
            ['Registered User', 'Ratings, History & Portfolio PDF', 'Rate same-team peers across 5 traits, inspect Crew Score, export 1-page PDF portfolio', '`POST /ratings/`, `GET /portfolio.pdf`'],
            ['Admin', 'Admin Login & Security', 'Staff authentication, password rotation, and session audit tracking', 'Django Admin / Staff Auth'],
            ['Admin', 'Manage Users & Block/Unblock', 'Search user accounts, view skill profiles, toggle `is_active` block/unblock flags', 'Admin User Console (`tbl_User`)'],
            ['Admin', 'Manage Competitions & Teams', 'Create/edit/delete technical competitions, update quota rules & oversee active teams', 'Admin Event & Team Console'],
            ['Admin', 'Manage Reports, Stats & Audit Logs', 'Review `tbl_Report` tickets, inspect growth/skill/category stats & view admin audit logs', 'Admin Moderation & Analytics Console'],
        ],
        col_widths_pct=[14, 24, 38, 24]
    )
    expand_ch6_normalization_and_api(b)

    # =========================================================================
    # CHAPTER 7: SOURCE CODE
    # =========================================================================
    b.chapter(7, 'Source Code')
    b.paras(
        'This chapter presents clean, organized source code excerpts illustrating the architectural backbone of CrewX '
        'across both the **Django 5 / DRF / Channels backend** and the **React 18 frontend**. Code listings directly '
        'reflect the implemented project repository modules (`backend/apps/` and `src/`). Where administrative extension '
        'entities specified in the proposal (such as the standalone `tbl_Report` moderation model and admin audit handler) '
        'are shown to complete the database specification, they are explicitly labeled as **representative implementation code**.'
    )
    b.table(
        'Table 7.1: Source Code Organization Across Backend Apps and Frontend Layers',
        ['Subsystem', 'Directory / Primary File', 'Core Responsibilities Implemented'],
        [
            ['Authentication & Profiles', '`backend/apps/accounts/`\n`src/services/authService.js`', 'Custom email User model, max-5 skill cap, JWT login/refresh, GitHub link'],
            ['Competitions & Events', '`backend/apps/competitions/`', 'Event CRUD, category taxonomy, Open / Closing Soon / Closed status computation'],
            ['Squads, Roles & Quotas', '`backend/apps/teams/services.py`\n`src/services/teamService.js`', 'Atomic invite/join approval, `select_for_update()` locking, SIH female quota validation'],
            ['Synergy Matching Engine', '`backend/apps/matching/services.py`\n`src/utils/synergy.js`', 'Weighted 100-pt compatibility scorer with explainable gap reasons'],
            ['Realtime Chat & Kanban', '`backend/apps/chat/consumers.py`\n`backend/apps/tasks/`\n`src/services/chatSocket.js`', 'Django Channels ASGI WebSocket consumer, typing/presence, Kanban task board'],
            ['Reputation & PDF Export', '`backend/apps/reputation/services.py`\n`src/services/reputationService.js`', '5-trait peer ratings, delivery reliability scorer, ReportLab A4 portfolio generator'],
        ],
        col_widths_pct=[20, 39, 41]
    )

    b.sec4('7.1 Database Models — Custom User, Skills & Moderation Report')
    b.p(
        'The identity layer (`backend/apps/accounts/models.py`) replaces Django’s default username login with unique '
        'email authentication and stores academic metadata, generated avatar parameters, gender for quota validation, '
        'and normalized many-to-many skill proficiencies.'
    )
    b.code(
        'Listing 7.1: Custom User, Skill, and UserSkill Models (backend/apps/accounts/models.py)',
        'python',
        '''class User(AbstractBaseUser, PermissionsMixin):
    class Gender(models.TextChoices):
        FEMALE = 'female', 'Female'
        MALE = 'male', 'Male'
        NON_BINARY = 'non_binary', 'Non-Binary'
        PREFER_NOT_TO_SAY = 'prefer_not_to_say', 'Prefer not to say'

    class ExperienceLevel(models.TextChoices):
        BEGINNER = 'beginner', 'Beginner'
        INTERMEDIATE = 'intermediate', 'Intermediate'
        ADVANCED = 'advanced', 'Advanced'

    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=150)
    role_title = models.CharField(max_length=120, default='Full Stack Engineer', db_index=True)
    university = models.CharField(max_length=180, blank=True, default='')
    university_id = models.CharField(max_length=80, blank=True, default='')
    github_username = models.CharField(max_length=100, blank=True, default='')
    avatar_style = models.JSONField(default=dict, blank=True)
    gender = models.CharField(max_length=24, choices=Gender.choices, blank=True, default='')
    bio = models.TextField(blank=True, default='')
    experience_level = models.CharField(
        max_length=20, choices=ExperienceLevel.choices, default=ExperienceLevel.INTERMEDIATE
    )
    is_available = models.BooleanField(default=True, db_index=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']


class Skill(models.Model):
    name = models.CharField(max_length=80, unique=True)
    category = models.CharField(max_length=80, default='General', db_index=True)


class UserSkill(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_skills')
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name='user_skills')
    proficiency = models.PositiveSmallIntegerField(
        default=3, validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    years = models.PositiveSmallIntegerField(default=1)

    class Meta:
        unique_together = ('user', 'skill')'''
    )

    b.code(
        'Listing 7.2: Representative Moderation Model for tbl_Report (Representative Admin Extension)',
        'python',
        '''# Representative implementation matching tbl_Report specification for Admin moderation
class Report(models.Model):
    class Status(models.TextChoices):
        OPEN = 'open', 'Open'
        REVIEWED = 'reviewed', 'Reviewed'
        RESOLVED = 'resolved', 'Resolved'
        DISMISSED = 'dismissed', 'Dismissed'

    reporter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='filed_reports')
    target_user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='reports_against')
    team = models.ForeignKey('teams.Team', on_delete=models.SET_NULL, null=True, blank=True)
    category = models.CharField(max_length=50)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN)
    resolved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    admin_notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)'''
    )

    b.sec4('7.2 Competition, Team, Request & Collaboration Models')
    b.p(
        'Competitions compute registration status dynamically from `registration_deadline` relative to the server '
        'date, while teams track roles, members, and recruitment requests cleanly.'
    )
    b.code(
        'Listing 7.3: Competition, Team, TeamRole, TeamMember & TeamRequest Models',
        'python',
        '''class Competition(models.Model):
    slug = models.SlugField(max_length=120, unique=True)
    title = models.CharField(max_length=200, db_index=True)
    organizer = models.CharField(max_length=200)
    category = models.CharField(max_length=150, db_index=True)
    mode = models.CharField(max_length=20, default='hybrid')
    team_size_min = models.PositiveSmallIntegerField(default=2)
    team_size_max = models.PositiveSmallIntegerField(default=4)
    registration_deadline = models.DateField(db_index=True)
    quota_rules = models.JSONField(default=dict, blank=True)

    @property
    def status(self) -> str:
        today = timezone.localdate()
        if self.registration_deadline < today:
            return 'Closed'
        if self.registration_deadline <= today + timedelta(days=7):
            return 'Closing Soon'
        return 'Open'


class Team(models.Model):
    competition = models.ForeignKey(Competition, on_delete=models.CASCADE, related_name='teams')
    name = models.CharField(max_length=150, db_index=True)
    description = models.TextField(blank=True, default='')
    leader = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='led_teams')
    join_policy = models.CharField(max_length=20, default='request')
    status = models.CharField(max_length=20, default='forming')
    created_at = models.DateTimeField(auto_now_add=True)


class TeamRole(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='roles')
    title = models.CharField(max_length=150)
    required_skills = models.ManyToManyField(Skill, blank=True, related_name='team_roles')
    filled_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)


class TeamMember(models.Model):
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='team_memberships')
    role = models.CharField(max_length=120, default='Member')
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('team', 'user')'''
    )

    b.sec4('7.3 Registration Service (Max 5 Skills Enforcement) & JWT Views')
    b.code(
        'Listing 7.4: Registration Service and Throttled Login / Logout API Views',
        'python',
        '''MAX_USER_SKILLS = 5

@transaction.atomic
def register_user(validated_data: dict) -> tuple[User, dict]:
    skills_payload = validated_data.pop('skills', [])
    if len(skills_payload) > MAX_USER_SKILLS:
        raise ValidationError({'skills': f'Maximum {MAX_USER_SKILLS} skills allowed at registration.'})

    password = validated_data.pop('password')
    user = User(
        full_name=validated_data.pop('full_name', '') or validated_data.pop('name', ''),
        role_title=validated_data.pop('role_title', '') or validated_data.pop('role', 'Full Stack Engineer'),
        **validated_data,
    )
    validate_password(password, user)
    user.set_password(password)
    user.save()

    seen = set()
    for item in skills_payload:
        name = (item.get('name') if isinstance(item, dict) else str(item)).strip()
        if not name or name.lower() in seen:
            continue
        seen.add(name.lower())
        prof = label_to_proficiency(item.get('proficiency', 3) if isinstance(item, dict) else 3)
        skill, _ = Skill.objects.get_or_create(name=name)
        UserSkill.objects.create(user=user, skill=skill, proficiency=prof)

    ReputationScore.objects.get_or_create(user=user)
    return user, get_tokens_for_user(user)


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        tokens = get_tokens_for_user(user)
        return Response({**tokens, 'user': UserPublicSerializer(user).data})'''
    )

    b.sec4('7.4 Quota Validation Engine & Weighted Skill-Based Matching Algorithm')
    b.code(
        'Listing 7.5: Quota Compliance Validator & Atomic Accept Service (backend/apps/teams/services.py)',
        'python',
        '''def validate_team_quota(team: Team, candidate_user: User | None = None) -> dict:
    comp = team.competition
    rules = comp.quota_rules or {}
    max_members = int(rules.get('team_size') or comp.team_size_max or 6)
    min_female = int(rules.get('min_female') or 0)

    members = list(team.members.select_related('user').all())
    current_count = len(members)
    female_count = sum(1 for m in members if m.user.gender == User.Gender.FEMALE)

    can_add, add_block_reason = True, ''
    if candidate_user is not None:
        if any(m.user_id == candidate_user.id for m in members):
            can_add, add_block_reason = False, 'User is already a member of this team.'
        elif current_count >= max_members:
            can_add, add_block_reason = False, f'Team is already at maximum capacity ({max_members}/{max_members}).'
        else:
            projected_female = female_count + (1 if candidate_user.gender == User.Gender.FEMALE else 0)
            remaining_after = max_members - (current_count + 1)
            if projected_female + remaining_after < min_female:
                can_add = False
                add_block_reason = f'Remaining slots must satisfy minimum {min_female} female member quota.'

    return {
        'can_add_member': can_add,
        'add_block_reason': add_block_reason,
        'current_members': current_count,
        'max_members': max_members,
        'female_count': female_count,
        'female_quota_met': female_count >= min_female,
    }'''
    )

    b.code(
        'Listing 7.6: Weighted Synergy Scoring Function (backend/apps/matching/services.py)',
        'python',
        '''def synergy(team: Team, candidate: User) -> dict:
    open_roles = list(team.roles.filter(filled_by__isnull=True).prefetch_related('required_skills'))
    existing_members = list(team.members.select_related('user').prefetch_related('user__user_skills__skill'))
    cand_skills = {us.skill.name.lower(): us for us in candidate.user_skills.select_related('skill')}

    team_skills = {us.skill.name.lower() for m in existing_members for us in m.user.user_skills.all()}
    missing_skills = {
        rs.name.lower(): rs.name
        for role in open_roles for rs in role.required_skills.all()
        if rs.name.lower() not in team_skills
    }

    # 1. Skill Complementarity (40%)
    covered = []
    if missing_skills:
        weight_sum = sum(
            (cand_skills[k].proficiency / 5.0) for k in missing_skills if k in cand_skills
        )
        covered = [disp for k, disp in missing_skills.items() if k in cand_skills]
        skill_score = (weight_sum / len(missing_skills)) * 40.0
    else:
        skill_score = 20.0

    # 2. Role Fit (25%), 3. Availability (15%), 4. Experience (10%), 5. Reputation (10%)
    role_score = 25.0 if any(r.title.lower() in (candidate.role_title or '').lower() for r in open_roles) else 0.0
    availability_score = 15.0 if candidate.is_available else 0.0
    exp_levels = [m.user.experience_level for m in existing_members]
    experience_score = 10.0 if candidate.experience_level not in exp_levels else 6.0
    rep = getattr(candidate, 'reputation_score', None)
    reputation_score = min(10.0, ((rep.overall_score if rep else 85.0) / 100.0) * 10.0)

    total = round(min(100.0, skill_score + role_score + availability_score + experience_score + reputation_score))
    return {'score': total, 'complementarySkills': covered}'''
    )

    b.sec4('7.5 Django Channels Real-Time Chat Consumer & Peer Rating Engine')
    b.code(
        'Listing 7.7: WebSocket TeamChatConsumer (backend/apps/chat/consumers.py)',
        'python',
        '''class TeamChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.team_id = self.scope['url_route']['kwargs']['team_id']
        self.room_group_name = f'team_chat_{self.team_id}'
        user = self.scope.get('user')

        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return
        if not await database_sync_to_async(is_team_member)(int(self.team_id), user.id):
            await self.close(code=4003)
            return

        self.user = user
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()
        ONLINE_MEMBERS[str(self.team_id)][user.id] = user.full_name
        await self.channel_layer.group_send(
            self.room_group_name,
            {'type': 'presence_event', 'action': 'join', 'user_id': user.id, 'user_name': user.full_name,
             'online_users': [{'id': uid, 'name': uname} for uid, uname in ONLINE_MEMBERS[str(self.team_id)].items()]},
        )

    async def receive(self, text_data=None, bytes_data=None):
        payload = json.loads(text_data or '{}')
        content = str(payload.get('content') or payload.get('text') or '').strip()
        if not content:
            return
        saved = await self._persist_message(int(self.team_id), self.user, content, bool(payload.get('isNudge')))
        await self.channel_layer.group_send(self.room_group_name, {'type': 'chat_message', 'message': saved})'''
    )

    b.code(
        'Listing 7.8: Peer Rating Submission & Reputation Recalculation (backend/apps/reputation/services.py)',
        'python',
        '''def submit_rating(rater, ratee, team: Team, scores: dict, comment: str = '') -> Rating:
    if rater.id == ratee.id:
        raise ValidationError({'ratee': 'You cannot rate yourself.'})
    if not TeamMember.objects.filter(team=team, user=rater).exists():
        raise PermissionDenied('Only members of this team can submit peer ratings.')
    if not TeamMember.objects.filter(team=team, user=ratee).exists():
        raise ValidationError({'ratee': 'You can only rate someone who is on the same team.'})
    if Rating.objects.filter(rater=rater, ratee=ratee, team=team).exists():
        raise ValidationError({'detail': 'You have already rated this teammate for this team.'})

    with transaction.atomic():
        rating = Rating.objects.create(
            rater=rater, ratee=ratee, team=team,
            communication=int(scores['communication']),
            technical_skill=int(scores['technical_skill']),
            teamwork=int(scores['teamwork']),
            leadership=int(scores['leadership']),
            punctuality=int(scores['punctuality']),
            comment=comment or '',
        )
        recalculate_reputation(ratee)
        notify_new_rating(rating)
    return rating'''
    )

    b.sec4('7.6 React Frontend Axios Refresh Interceptor & WebSocket Client')
    b.code(
        'Listing 7.9: Axios JWT Access + Single-Flight Refresh Interceptor (src/services/api.js)',
        'javascript',
        '''const api = axios.create({ baseURL: API_BASE_URL, headers: { 'Content-Type': 'application/json' }, timeout: 10000 });
let refreshPromise = null;

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crewx_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error?.config;
    const url = original?.url || '';
    const skipAuth = ['/auth/login/', '/auth/refresh/', '/auth/register/'].some((p) => url.includes(p));
    if (error?.response?.status === 401 && original && !original._retry && !skipAuth) {
      original._retry = true;
      try {
        const nextToken = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${nextToken}`;
        return api(original);
      } catch (err) {
        clearAuthTokens();
        return Promise.reject(err);
      }
    }
    return Promise.reject(extractApiError(error));
  }
);'''
    )

    b.code(
        'Listing 7.10: React Team Discovery & Kanban Task Creation Component Excerpts',
        'javascript',
        '''// Task move & create handlers inside src/pages/teams/TeamTasksPage.jsx
const handleMoveTask = async (taskId, newStatus) => {
  setTaskList((prev) =>
    prev.map((t) => (String(t.id) === String(taskId) ? { ...t, status: newStatus } : t))
  );
  try {
    await updateTaskStatus(taskId, newStatus); // PATCH /api/v1/tasks/{id}/move/
  } catch {
    if (currentSquad?.id) fetchTasks(currentSquad.id);
  }
};

// WebSocket connection wrapper excerpt (src/services/chatSocket.js)
_openSocket(roomId, token) {
  const wsUrl = `${WS_BASE_URL}/chat/${roomId}/?token=${encodeURIComponent(token)}`;
  const ws = new WebSocket(wsUrl);
  this.socket = ws;
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.type === 'presence') this.emit('presence', data);
    else if (data.type === 'typing') this.emit('typing', data);
    else this.emit('message', mapMessageFromApi(data));
  };
}'''
    )
    expand_ch7_extra_source(b)
    expand_ch7_deep(b)

    # =========================================================================
    # CHAPTER 8: LIMITATIONS AND FUTURE ENHANCEMENTS
    # =========================================================================
    b.chapter(8, 'Limitations and Future Enhancements')

    b.sec4('8.1 System Limitations')
    b.paras(
        'While CrewX delivers a robust end-to-end foundation for competition discovery, weighted teammate matching, '
        'quota compliance, and sprint execution, objective technical assessment reveals six key system limitations '
        'inherent to the current implementation scope:'
    )
    b.bullets([
        '**1. Dependence on Accurate Self-Reported User Skill Profiles:** The Synergy Engine relies on proficiency '
        'ratings (`1–5`) and role titles entered voluntarily by users during profile setup. Although the five-skill '
        'registration limit prevents rampant tag stuffing, self-assessed skill levels are not yet corroborated by '
        'automated coding assessments or live GitHub repository static analysis.',
        '**2. Manual Curation Overhead for Competition Calendars:** Unless administrators actively publish new events '
        'and revise shifting registration deadlines, competition listings risk becoming stale. High-frequency national '
        'and international hackathons revise rules and submission portals dynamically.',
        '**3. Cold-Start Sparse History at Initial Launch:** Newly onboarded cohorts begin with zero historical tasks '
        'and zero peer ratings. Until several hackathon cycles conclude cleanly inside CrewX, newly joined users depend '
        'on baseline neutral reliability defaults (`85–95%`), reducing early differentiation.',
        '**4. Heuristic Token-Overlap Matching Nuances:** Current role matching tokenizes skill names and role strings '
        'deterministically. Without semantic synonym embeddings, equivalent frameworks or related domains (e.g., *Computer '
        'Vision* vs. *Image Segmentation*) require exact or overlapping keywords to achieve full weight.',
        '**5. Single-Node Scaling Considerations:** While Django’s local `InMemoryChannelLayer` serves single-process '
        'development cleanly, production deployment at university or national scale requires distributed Redis channel '
        'layers, Gunicorn/Daphne horizontal worker scaling, and connection pooling across MySQL replicas.',
        '**6. Continuous Internet Connectivity Dependency:** Live WebSocket messaging, Kanban synchronization, and JWT '
        'refresh flows assume continuous internet connectivity; offline-first local queueing during unstable venue Wi-Fi '
        'is currently outside MVP scope.'
    ])

    b.sec4('8.2 Future Enhancements')
    b.paras(
        'To overcome current boundaries and evolve CrewX into an institutional and cross-campus competition ecosystem, '
        'five high-impact enhancements are planned for subsequent development iterations:'
    )
    b.bullets([
        '**1. AI & Semantic Embedding Recommendation Engine:** Augment the deterministic weighted formula with vector '
        'embeddings (e.g., sentence-transformer representations of bios, project summaries, and commit histories) alongside '
        'collaborative filtering trained on winning hackathon team compositions.',
        '**2. Native Mobile Applications & Offline-First Progressive Web App (PWA):** Package the React workspace as an '
        'installable PWA with IndexedDB read/write caching and native push notifications (FCM/APNs) for urgent sprint '
        'nudges and 24-hour deadline alerts during hackathon travel.',
        '**3. Automated External Competition API Integration:** Build scheduled synchronization connectors integrating '
        'with official competition aggregators and webhooks so deadlines, problem statements, and result announcements '
        'ingest automatically without manual admin entry.',
        '**4. GitHub Commit & Sprint Velocity Analytics:** Connect GitHub OAuth scopes and repository webhooks to verify '
        'skill proficiency from real commit languages and visualize pull-request burndown charts directly inside the Dashboard.',
        '**5. Advanced Reputation Trust Graph & Institutional SSO:** Weight peer ratings by rater credibility, detect '
        'collusive rating rings, and support university SAML/OIDC Single Sign-On across partner colleges.'
    ])
    expand_ch8_mitigations(b)
    expand_ch8_deep(b)

    b.sec4('8.3 Conclusion')
    b.paras(
        '**CrewX – A Skill-Based Team Formation and Collaboration Platform for Technical Competitions** addresses a '
        'longstanding structural inefficiency in collegiate innovation: connecting complementary student talent with '
        'verified technical events and keeping teams productive through final demo submission. By combining **React.js**, '
        '**Python**, **Django REST Framework**, **MySQL 8**, **JWT RBAC**, and **Django Channels WebSockets**, the '
        'platform replaces scattered spreadsheets and noisy group chats with an integrated, quota-aware collaboration '
        'ecosystem. Together with weighted Synergy Matching, drag-and-drop Kanban task execution, peer trait ratings, '
        'and downloadable one-page portfolios, CrewX empowers students to assemble balanced teams rapidly and concentrate '
        'their full creative energy on engineering impactful competition solutions.'
    )

    b.sec4('8.4 References')
    b.bullets([
        'Pressman, R. S., & Maxim, B. R. (2019). *Software Engineering: A Practitioner’s Approach* (9th ed.). McGraw-Hill Education.',
        'Sommerville, I. (2016). *Software Engineering* (10th ed.). Pearson Education Limited.',
        'Django Software Foundation. *Django 5.1 Documentation & Django REST Framework Specification*. Retrieved from https://docs.djangoproject.com/ and https://www.django-rest-framework.org/',
        'Django Channels Documentation. *Asynchronous WebSocket Consumers and Channel Layers*. Retrieved from https://channels.readthedocs.io/',
        'Meta Platforms, Inc. *React 18 Technical Documentation*. Retrieved from https://react.dev/',
        'Oracle Corporation. *MySQL 8.0 Reference Manual*. Retrieved from https://dev.mysql.com/doc/',
        'Jones, M., Bradley, J., & Sakimura, N. *RFC 7519: JSON Web Token (JWT)*. Internet Engineering Task Force (IETF).',
        'Ministry of Education’s Innovation Cell (AICTE). *Smart India Hackathon Official Team Guidelines & Quota Norms*. Retrieved from https://sih.gov.in/',
    ])
