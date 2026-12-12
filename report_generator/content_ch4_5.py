"""Chapters 4 and 5 content for CrewX Major Project Report."""
from document_schema import DocBuilder
from content_ext_1_5 import expand_ch4_api_and_tests, expand_ch5_sdlc_states
from content_ext_deep import expand_ch4_deep, expand_ch5_deep


def add_chapter_4_5(b: DocBuilder):
    # =========================================================================
    # CHAPTER 4: SYSTEM ANALYSIS
    # =========================================================================
    b.chapter(4, 'System Analysis')

    b.sec2('4.1', 'CrewX – Skill-Based Team Formation and Collaboration Platform')
    b.paras(
        'System Analysis translates stakeholder objectives and feasibility findings into precise behavioral models, '
        'access-control boundaries, algorithmic specifications, and verifiable functional requirements. CrewX is '
        'architected as a multi-tenant academic collaboration platform supporting three distinct operational roles: '
        '**Guest**, **Registered User** (which encompasses standard members and team leaders/captains), and **Admin**.'
    )

    b.fig('fig_4_1_use_case.png',
          'Figure 4.1: Complete UML Use Case Diagram Showing Guest, Registered User, and Admin Interactions',
          width_in=6.0)

    b.table(
        'Table 4.1: Comprehensive Role-Based Access Control (RBAC) Matrix Across CrewX Modules',
        ['System Feature / Module', 'Guest', 'Registered User', 'Team Leader (Captain)', 'Admin'],
        [
            ['Home, About & Contact Pages', 'Allowed', 'Allowed', 'Allowed', 'Allowed'],
            ['Browse & Search Competitions', 'Allowed (Read-Only)', 'Allowed', 'Allowed', 'Full CRUD'],
            ['View Competition Details & Quotas', 'Allowed', 'Allowed', 'Allowed', 'Allowed'],
            ['Register / JWT Login / Refresh', 'Allowed', 'Allowed (Refresh/Logout)', 'Allowed', 'Admin Auth + Audit'],
            ['Profile, Skills (<=5) & Availability', 'Denied', 'Full CRUD (Self)', 'Full CRUD (Self)', 'Inspect / Block'],
            ['Search Teammates & Synergy Score', 'View Public Cards', 'Full View + Invite', 'Full View + Invite', 'View Analytics'],
            ['Create Team & Configure Roles', 'Denied (401)', 'Allowed (Becomes Leader)', 'Edit Own Squad/Roles', 'Oversee All Teams'],
            ['Apply to Join / Accept Invites', 'Denied (401)', 'Allowed', 'Accept/Decline Requests', 'Monitor Disputes'],
            ['Team Chat (WS) & Kanban Tasks', 'Denied (401/403)', 'Member-Only Access', 'Member-Only Access', 'Audit on Reports'],
            ['Peer Trait Ratings & Crew Score', 'View Public Score', 'Rate Same-Team Peers', 'Rate Same-Team Peers', 'Moderate Abuse'],
            ['Block/Unblock Users & Audit Logs', 'Denied (403)', 'Denied (403)', 'Denied (403)', 'Full Access'],
        ],
        col_widths_pct=[28, 16, 18, 20, 18]
    )

    b.sec2('4.2', 'Function Details')
    b.paras(
        'To maintain strict separation of concerns between HTTP request parsing and domain execution, all core logic '
        'in CrewX resides within dedicated Python service modules. Each functional module below is analyzed across ten '
        'structured dimensions: Introduction, Purpose, User Role, Inputs, Processing, Outputs, Functional Behavior, '
        'Validation Rules, Database Interaction, and Expected Results.'
    )

    modules_spec = [
        (
            '4.2.1 Authentication & JWT Session Management Module',
            'Handles user registration, credential verification, stateless JSON Web Token issuance, token rotation, GitHub OAuth development exchange, password updates, and blacklist-backed logout.',
            'Provides secure, role-enforced identity across REST APIs and WebSocket channels while eliminating server-side session bottlenecks.',
            'Guest (for Register/Login/OAuth) and Registered User / Admin (for Refresh/Logout/Password Change).',
            'Email address, password, full name, university, initial skills (max 5), and refresh token during refresh/logout.',
            'Validates email uniqueness and password complexity; hashes password via Django PBKDF2; enforces max 5 skills cap; generates signed JWT access (60 min) and refresh (7 days) tokens; blacklists rotated/logged-out tokens.',
            'JSON payload containing `access`, `refresh`, legacy `token` alias, and serialized `user` object.',
            'React Axios interceptors attach `Bearer <access>` automatically; on HTTP 401, a single-flight refresh executes once using `crewx_refresh` and retries the request, clearing storage on failure.',
            'Email must be unique (case-insensitive); password >= 8 chars against common validators; skills array length <= 5; rate throttling (20 req/min) on auth routes.',
            'Reads/Writes `tbl_User` and `tbl_UserSkill`; writes SimpleJWT `OutstandingToken` and `BlacklistedToken`.',
            'HTTP 201 on registration, HTTP 200 on login/refresh with valid user profile, or structured 400/401 field errors.'
        ),
        (
            '4.2.2 User Profile, Skills & Availability Module',
            'Maintains each builder’s searchable professional identity including bio, preferred role, university metadata, GitHub link, avatar styling, core skills with proficiency ratings, and live squad availability.',
            'Captures high-signal structured expertise data required by the discovery directory and Synergy Matching Engine.',
            'Registered User (owner write access); Guest & Peers (public read access).',
            'Full name, role title, preferred role, bio, GitHub username, experience level/years, `is_available` boolean, skill name, category, proficiency (1–5).',
            'Normalizes skill records via `Skill.objects.get_or_create`, converts proficiency labels (Beginner..Expert) cleanly to 1–5 integers, and toggles availability atomically.',
            'Updated `UserPublicSerializer` profile JSON including `availability` status label and `skills` list.',
            'Supports inline profile editing, dynamic add/remove of skill tags with strict quota enforcement, and one-click availability toggles synced to MySQL.',
            'Maximum 5 skills per user; duplicate skill names rejected per user; proficiency bounded cleanly between 1 and 5.',
            'Queries and updates `tbl_User`, `tbl_Skill`, and `tbl_UserSkill`.',
            'Profile changes reflect immediately in Teammate Search and Matching scores.'
        ),
        (
            '4.2.3 Competition Discovery & Deadline Tracking Module',
            'Stores and serves curated technical events, hackathons, coding contests, and designathons complete with organizer details, categories, prize pools, dates, modes, and JSON quota rules.',
            'Eliminates fragmented hackathon discovery by presenting verified deadlines, dynamic status badges, and exact team rules in one portal.',
            'Guest (read-only), Registered User (read & team creation target), Admin (create/edit/delete).',
            'Search text, category filter, team-size filter (`1-3`, `4`, `6`), computed status filter, mode (`online`/`offline`/`hybrid`), and sort ordering.',
            'Computes dynamic status relative to current local date (`Closed` if deadline passed, `Closing Soon` if <= 7 days remaining, else `Open`) and annotates active team & open role counts.',
            'Paginated JSON competition list (`results`) and individual competition dossiers resolved by slug or numeric ID.',
            'Supports both Browse Competitions directory and Competition Details view with participating squads preview.',
            'Team size min <= max; valid URLs and registration dates; read-only for non-admin accounts.',
            'Reads/Writes `tbl_Competition` and aggregates counts across `tbl_Team` and open team roles.',
            'Accurate live countdown badges (`Open`, `Closing Soon`, `Closed`) and structured quota banner display.'
        ),
        (
            '4.2.4 Teammate Search & Discovery Directory',
            'Provides multi-criteria filtering over the active builder talent pool with rotating retro-styled Member Cards.',
            'Allows students and captains to locate peers outside their immediate circle matching concrete stack, role, and experience needs.',
            'Guest (browse candidates), Registered User (browse & initiate squad invitations).',
            'Search string, `skill`, `role`, `experience`, `availability`, `gender` (for quota compliance), and sort ordering.',
            'Executes distinct filtered ORM queries joining `tbl_User`, `tbl_UserSkill`, and reputation scores while ranking top reliable builders first.',
            'Paginated candidate cards displaying skills, proficiency chips, experience years, hackathons joined, and reliability percentage.',
            'Guest users see an informative sign-in tooltip on Invite actions, whereas authenticated captains launch the Invite Modal directly.',
            'Inactive or blocked accounts (`is_active=False`) are excluded automatically from public discovery.',
            'Queries `tbl_User`, `tbl_UserSkill`, and aggregated `tbl_Rating` / `ReputationScore`.',
            'Fast, accurate filtering of compatible teammates without duplicate rows from M2M joins.'
        ),
        (
            '4.2.5 Team Formation, Roles & Quota Compliance Module',
            'Governs squad creation, vacant role definitions, team join policies (`open`, `request`, `invite_only`), invitations, join applications, member removal, and organizer quota rules.',
            'Ensures squads form orderly rosters with explicit vacant positions while programmatically preventing competition rule violations.',
            'Registered User (apply/leave/create squad) and Team Leader (edit squad, manage roles, invite, accept/decline join requests, remove members).',
            'Competition ID/slug, squad name, description, join policy, vacant roles with required skills, target invitee ID, and join request action.',
            'Creates team and promotes creator as initial `TeamMember`; evaluates `validate_team_quota(team, candidate)` inside `transaction.atomic` before adding any member; fills matching vacant `TeamRole` on acceptance and transitions team status to `full` when capacity reaches max.',
            'Detailed squad dossier containing roster, vacant roles, `quotaProgress` telemetry object (`current_members`, `max_members`, `female_count`, `min_female_required`, `female_quota_met`, `violations`), and updated request state.',
            'Open teams auto-accept eligible applicants (`auto_accepted=True`), whereas Request teams queue pending approvals and emit leader notifications.',
            'Only Team Leader can invite candidates, edit team/roles, or accept/decline join requests; Invite-Only teams reject external applications (403); non-female candidates are blocked if remaining open slots equal `min_female - current_female`.',
            'Reads/Writes `tbl_Team`, `TeamRole`, `tbl_TeamMember`, `tbl_JoinRequest`, and `tbl_Notification`.',
            'Consistent, race-free squad rosters strictly compliant with event regulations such as SIH 6-member + 1-female mandates.'
        ),
        (
            '4.2.6 Real-Time Team Chat (Django Channels WebSocket) Module',
            'Delivers persistent, low-latency team messaging rooms over ASGI WebSockets paired with REST message history pagination.',
            'Replaces external scattered chat apps with a contextual, member-only war room embedded alongside squad tasks.',
            'Team Members of the respective team only (outsiders and unauthenticated users rejected).',
            'WebSocket query JWT `?token=`, JSON chat frames (`message`, `typing`, `nudge`), or fallback REST POST content.',
            'Custom ASGI `JWTAuthMiddleware` decodes token and attaches user to `scope`; `TeamChatConsumer` validates membership, adds channel to `team_chat_<id>` group, tracks online members dict, persists messages to MySQL, and broadcasts JSON events.',
            'Real-time WebSocket frames (`message`, `presence` join/leave, `typing`), plus paginated chronological history on REST GET.',
            'React `chatSocket.js` fetches REST history on connect, opens WS stream, filters frame types cleanly, and triggers single JWT refresh if WS closes with code 4001.',
            'Non-authenticated users closed with 4001; non-members rejected with 4003; empty message strings ignored/rejected (400).',
            'Reads `tbl_TeamMember`; reads/writes `tbl_Message` and `MessageReadState`.',
            'Instantaneous delivery to all connected squad members with persistent history across reloads.'
        ),
        (
            '4.2.7 Sprint Kanban Task Management Module',
            'Provides a three-column drag-and-drop Kanban task pipeline (`To Do`, `In Progress`, `Done`) scoped per squad.',
            'Maintains transparent ownership, priority (`low`/`medium`/`high`), deadline accountability, and sprint velocity tracking.',
            'Team Members of the squad.',
            'Task title, description, status, priority, assignee user ID, deadline date, tags, and target column/order during drag-and-drop moves.',
            'Validates that assignee belongs to the team; updates `completed_at` timestamp automatically when moved to `done`; invokes `recalculate_reputation(assignee)` when task completion changes; triggers `notify_task_assigned` on assignment.',
            'Serialized task items including `frontendStatus` (`in-progress`) and updated squad `sprintProgress` percentage.',
            'Tasks support drag-and-drop reordering (`PATCH /tasks/{id}/move/`), assignee/priority filters, and Dashboard pending/completed summary counts.',
            'Only members of the team can read, create, move, or delete team tasks (403 for outsiders); non-member assignees rejected (400).',
            'Reads `tbl_TeamMember`; reads/writes `tbl_Task`, `tbl_Notification`, and updates `ReputationScore`.',
            'Synchronized sprint board driving real-time delivery reliability calculations.'
        ),
        (
            '4.2.8 Automated Notifications & Deadline Alerts Module',
            'Centralizes platform event alerts across six types: `invite`, `request`, `task`, `chat`, `system`, and `rating`.',
            'Ensures time-critical invitations, approvals, assignments, and 24-hour task deadlines receive timely attention.',
            'Registered User (recipient of alerts).',
            'Tab/type filter query, single notification ID for `mark-read`, `accept`, `decline`, or bulk `mark-all-read`.',
            'Service hooks create notifications automatically on invite dispatch, join application, request approval/decline, task assignment, new rating, and via the scheduled `send_deadline_reminders` command for tasks due within 24 hours.',
            'Categorized notification feed with unread badges, accent tokens, timestamps, and inline accept/decline action proxies.',
            'Accepting/declining an invite notification delegates atomically to `accept_team_request` / `decline_team_request` and marks the alert read.',
            'Users can access and act only on notifications addressed to their own `user_id`.',
            'Reads/Writes `tbl_Notification` and linked `tbl_JoinRequest` / `tbl_Task`.',
            'Responsive notification inbox keeping squad coordination synchronized.'
        ),
        (
            '4.2.9 Peer Ratings, Reputation, History & Portfolio PDF Module',
            'Evaluates post-sprint teammate performance across five traits, tracks participation history, computes Crew Score, and renders a one-page ReportLab PDF portfolio.',
            'Cultivates accountability and rewards reliable hackathon builders with verifiable academic credentials.',
            'Registered Users (teammates who collaborated on the same team).',
            'Target `ratee` ID, `team` ID, integer trait ratings (1–5) for communication, technical skill, teamwork, leadership, punctuality, and review comment.',
            'Verifies rater != ratee, confirms both belong to `team`, enforces unique `(rater, ratee, team)` constraint, saves `Rating`, recalculates average traits, `delivery_reliability` (% of deadlined tasks finished on or before deadline), and `overall_score` (`0.70 * trait_avg_100 + 0.30 * reliability`).',
            'Reputation summary JSON, chronological participation history with win/submission stats, and downloadable binary `%PDF-` portfolio stream.',
            'Portfolio generator renders header banner, bio, metric tiles, trait progress bars, verified skills, and competition timeline onto a crisp single A4 PDF page.',
            'Self-rating rejected (400); rating non-teammate rejected (400/403); duplicate rating on same team rejected (400); trait scores constrained to 1–5.',
            'Reads/Writes `tbl_Rating`, `ReputationScore`; reads `tbl_TeamMember`, `tbl_Competition`, `tbl_Task`, `tbl_UserSkill`.',
            'Tamper-resistant reputation scores and clean resume-ready portfolio download.'
        ),
        (
            '4.2.10 Administrative Governance, Moderation & Audit Module',
            'Equips platform administrators with centralized moderation tools covering user blocking/unblocking, competition management, team inspection, abuse report handling (`tbl_Report`), statistics, and audit logging.',
            'Preserves ecosystem safety, prevents spam/harassment, maintains accurate event calendars, and tracks operational health.',
            'Admin (`is_staff=True` / Admin Role).',
            'Target user ID (block/unblock), competition payload (CRUD), abuse report ID with status (`open`/`reviewed`/`resolved`/`dismissed`) & admin notes, and analytics queries.',
            'Enforces administrative permission checks; toggles user `is_active` status when blocking/unblocking; updates competition records; logs report resolutions with reviewer ID & timestamp; aggregates platform statistics.',
            'Admin dashboard KPIs (total vs active users, competition category distribution, popular skill counts, moderation queue) and immutable audit trail.',
            'Non-admin users attempting administrative actions receive HTTP 403 Forbidden immediately.',
            'Admin cannot inadvertently delete audit trails; blocked users are barred from issuing new tokens or submitting requests.',
            'Reads/Writes `tbl_User`, `tbl_Competition`, `tbl_Team`, `tbl_Report`, and audit log entries.',
            'Governed platform environment with traceable administrative accountability.'
        ),
    ]

    for title, intro, purpose, role, inp, proc, out, beh, val, db, exp in modules_spec:
        b.sec3(title.split(' ')[0], ' '.join(title.split(' ')[1:]))
        b.table(
            f'Module Specification: {title}',
            ['Dimension', 'Detailed Engineering Specification'],
            [
                ['Introduction', intro],
                ['Purpose', purpose],
                ['User Role', role],
                ['Inputs', inp],
                ['Processing', proc],
                ['Outputs', out],
                ['Functional Behavior', beh],
                ['Validation Rules', val],
                ['Database Interaction', db],
                ['Expected Results', exp],
            ],
            col_widths_pct=[24, 76]
        )

    b.sec4('Skill-Based Matching Mechanism & Synergy Score Algorithm')
    b.paras(
        'The centerpiece of CrewX’s intelligent discovery capability is the Python-implemented **Synergy Matching Engine** '
        'located in `apps/matching/services.py`. As outlined in the CrewX Major Project Proposal, candidate scoring follows '
        'a deterministic weighted linear combination combining skill match, open role fit, availability status, experience '
        'complementarity, and historical reputation reliability:'
    )
    b.callout(
        'Implemented Weighted Synergy Formula (0 – 100 Scale)',
        'Proposal Conceptual Model:  Score = Sum(Skill_Weight * Match_Status) + Role_Bonus + Availability_Factor\n'
        'CrewX Implemented Refinement:  Synergy(Team, Candidate) = round(clamp(S_skill + S_role + S_avail + S_exp + S_rep, 0, 100))\n'
        'Where: S_skill in [0, 40], S_role in [0, 25], S_avail in {0, 15}, S_exp in [0, 10], S_rep in [0, 10].'
    )
    b.fig('fig_4_2_matching_flowchart.png',
          'Figure 4.2: Weighted Skill-Based Teammate Matching Flowchart',
          width_in=5.8)

    b.table(
        'Table 4.2: Factor-by-Factor Weight Allocation in CrewX Matching Engine',
        ['Scoring Component', 'Max Weight', 'Exact Computation Method & Normalization Rule'],
        [
            ['Skill Complementarity (40%)', '40 pts',
             'Collects required skills of unfilled TeamRoles not yet held by existing members. Each covered missing skill contributes (proficiency / 5.0) averaged across missing skills * 40. If no vacant skills remain, scores novel skills relative to existing stack.'],
            ['Role Fit (25%)', '25 pts',
             'Tokenizes candidate role_title and preferred_role against open TeamRole titles. Token overlap >= 50% (or substring match) yields 25 pts; partial overlap > 0 yields 15 pts; teams without defined open roles default to 12 pts.'],
            ['Availability Factor (15%)', '15 pts',
             'Binary readiness weight: grants full 15 pts if candidate is_available == True ("Looking for Squad"), else 0 pts.'],
            ['Experience Balance (10%)', '10 pts',
             'Encourages mixed-seniority teams: awards 10 pts if candidate introduces an unrepresented experience tier or pairs an Advanced mentor with Beginner members; otherwise 6 pts.'],
            ['Reputation Reliability (10%)', '10 pts',
             'Scales candidate overall Crew Score linearly: (overall_score / 100.0) * 10.0 (defaults to 8.5 pts for newly registered builders without penalty).'],
        ],
        col_widths_pct=[24, 12, 64]
    )

    b.paras(
        '**Worked Matching Example:** Suppose *ByteForce Alpha* targets Smart India Hackathon 2026 with one unfilled vacancy: '
        '`AI / Computer Vision Specialist` requiring `[Python, PyTorch, Computer Vision, YOLOv8]`, and existing members lack '
        'Computer Vision and YOLOv8. Candidate *Riya Chatterjee* holds `Computer Vision (5/5)`, `YOLOv8 (5/5)`, `PyTorch (5/5)`, '
        '`Python (5/5)`, role `AI / Computer Vision Specialist`, `is_available = True`, experience `Advanced`, and Crew Score `92.0`. '
        'Her computation yields: `S_skill = 40.0` + `S_role = 25.0` + `S_avail = 15.0` + `S_exp = 10.0` + `S_rep = 9.2` = **99 / 100 '
        '(HIGH COMPLEMENT)**, accompanied by human-readable explanation strings listing the matched role and covered skills.'
    )

    b.fig('fig_4_3_admin_workflow.png',
          'Figure 4.3: Administrative Governance, Competition Management & Moderation Workflow',
          width_in=5.8)

    screenshot_figures = [
        ('fig_4_4_register.png',
         'Figure 4.4: Real-Time Screenshot — Developer Registration Form with 5-Skill Cap Validation (/register)'),
        ('fig_4_5_login.png',
         'Figure 4.5: Real-Time Screenshot — JWT Authentication, GitHub OAuth & Guest Login Portal (/login)'),
        ('fig_4_6_dashboard.png',
         'Figure 4.6: Real-Time Screenshot — Authenticated Mission Control Dashboard & Sprint Overview (/dashboard)'),
        ('fig_4_7_profile.png',
         'Figure 4.7: Real-Time Screenshot — User Profile, Verified Skill Proficiencies & Availability Status (/profile)'),
        ('fig_4_8_competitions.png',
         'Figure 4.8: Real-Time Screenshot — Browse Competitions Directory with Live Status Filters (/competitions)'),
        ('fig_4_9_competition_detail.png',
         'Figure 4.9: Real-Time Screenshot — Competition Dossier, Quota Guidelines & Active Squads (/competitions/sih-2026)'),
        ('fig_4_10_find_teammates.png',
         'Figure 4.10: Real-Time Screenshot — Teammate Discovery Directory & Skill Filtering (/teammates)'),
        ('fig_4_11_recommended.png',
         'Figure 4.11: Real-Time Screenshot — Algorithmic Synergy Matching & Candidate Explanations (/recommended)'),
        ('fig_4_12_create_team.png',
         'Figure 4.12: Real-Time Screenshot — Squad Creation & Vacant Role Specification Form (/teams/create)'),
        ('fig_4_13_my_teams.png',
         'Figure 4.13: Real-Time Screenshot — My Teams Roster Management & SIH Female Quota Tracker (/teams)'),
        ('fig_4_14_team_chat.png',
         'Figure 4.14: Real-Time Screenshot — Live Two-User WebSocket Team Chat Messenger (/teams/chat)'),
        ('fig_4_15_kanban_tasks.png',
         'Figure 4.15: Real-Time Screenshot — Sprint Kanban Task Board (To Do, In Progress, Completed) (/teams/tasks)'),
        ('fig_4_16_notifications.png',
         'Figure 4.16: Real-Time Screenshot — Event-Driven Notifications & Inline Request Actions (/notifications)'),
        ('fig_4_17_reputation.png',
         'Figure 4.17: Real-Time Screenshot — Peer Ratings, 4-Trait Reputation Bars & Crew Score (/reputation)'),
        ('fig_4_18_history.png',
         'Figure 4.18: Real-Time Screenshot — Competition Participation History & Portfolio PDF Export (/history)'),
        ('fig_4_19_contact.png',
         'Figure 4.19: Real-Time Screenshot — Contact Dispatch Portal (/contact)'),
        ('fig_4_20_swagger_docs.png',
         'Figure 4.20: Real-Time Screenshot — Interactive OpenAPI / Swagger Documentation (127.0.0.1:8000/api/docs/)'),
    ]
    for fname, cap in screenshot_figures:
        b.fig(fname, cap, width_in=5.8)

    # =========================================================================
    # 4.3 TESTING
    # =========================================================================
    b.sec2('4.3', 'Testing')
    b.paras(
        'Software testing verifies that every implemented module satisfies its specification, enforces security boundaries, '
        'and behaves predictably under both normal and boundary inputs. Testing in CrewX follows a layered strategy spanning '
        'isolated backend service unit tests, multi-model API integration tests, WebSocket async consumer tests, end-to-end '
        'system validation, and usability/security verification.'
    )

    b.sec3('4.3.1', 'Types of Testing')
    b.bullets([
        '**Unit Testing:** Validates individual business-logic functions cleanly—such as max-5 skill registration limits, '
        'Synergy Score weights (`synergy()`), team quota validator rules (`validate_team_quota()`), and Crew Score recalculation.',
        '**Integration Testing:** Verifies interaction across multiple subsystems—such as accepting a join request updating '
        '`TeamMember`, filling an open `TeamRole`, updating `Team.status` to `full`, and dispatching a `Notification` atomically.',
        '**System Testing:** Exercises full request/response chains across React client/HTTP JSON, JWT authentication, Daphne '
        'ASGI WebSockets, and MySQL relational persistence.',
        '**Functional Testing:** Confirms every documented user journey behaves per specification across Guest browsing, '
        'Registered User collaboration, and Admin moderation workflows.',
        '**Usability Testing:** Evaluates responsive desktop/mobile layout legibility, clear field-level validation messages, '
        'keyboard focus states, and unambiguous status feedback banners.',
        '**Security Testing:** Probes access boundaries—ensuring guests cannot invite/join (401), non-leaders cannot accept '
        'join requests (403), non-members cannot read team rosters/chat/tasks (403), self-ratings fail (400), and rate throttles apply.',
        '**Validation Testing:** Exercises boundary inputs including 6th skill rejection on signup, empty chat messages, '
        'invalid task priorities, duplicate same-team ratings, and minimum-character contact messages.'
    ])

    b.callout(
        'Important Verification Scope Note',
        'In Tables 4.3 and 4.4 below, test cases labeled PASSED reflect automated tests executed via `pytest` (13 passing '
        'backend tests) and live HTTP/WebSocket verification against Daphne + MySQL. Cases targeting Admin UI moderation flows '
        'or interactive multi-browser usability checks not executed directly in this environment are clearly marked as '
        '`[Designed Sample Test Case — Verification Pending]` in full compliance with academic reporting honesty.'
    )

    b.table(
        'Table 4.3: Unit, Integration, Functional & Validation Test Cases (Backend & Live API)',
        ['Test ID', 'Module', 'Test Scenario', 'Test Input', 'Expected Result', 'Actual Result', 'Status'],
        [
            ['TC-01', 'Accounts / Auth', 'Enforce max 5 skills cap on signup',
             'POST `/auth/register/` with 6 skill items', 'Reject request (HTTP 400) with `skills` field error',
             'Returned HTTP 400 validation error', 'PASSED (pytest)'],
            ['TC-02', 'Accounts / Auth', 'JWT login & token refresh rotation',
             'POST `/auth/login/` (`tejal@crewx.app`) then `/auth/refresh/`', 'Issue access + refresh JWTs & rotate refresh cleanly',
             'HTTP 200 with rotated refresh & new access', 'PASSED (Live API)'],
            ['TC-03', 'Competitions', 'Dynamic deadline status & slug lookup',
             'GET `/competitions/` & `/competitions/sih-2026/`', 'Compute `Open`/`Closing Soon`/`Closed` status accurately',
             'HTTP 200; 10 events & computed badges verified', 'PASSED (Live API)'],
            ['TC-04', 'Teams & Quota', 'Accept join request fills role atomically',
             'Leader accepts pending `join_request` for open role', 'Create `TeamMember`, fill `TeamRole`, update status `full`',
             'All DB updates committed atomically', 'PASSED (pytest)'],
            ['TC-05', 'Teams & Quota', 'Block non-female on final SIH slot needing female',
             'Apply/accept male user when 5/6 filled & 0 female', 'Reject action (HTTP 400) preserving SIH female mandate',
             'Returned HTTP 400 quota violation block', 'PASSED (pytest)'],
            ['TC-06', 'Matching Engine', 'Rank candidates by weighted Synergy Score',
             'Call `recommend_teammates(team)` with varied stacks', 'Candidates filling missing required skills & role rank highest',
             'Exact expected descending rank order', 'PASSED (pytest)'],
            ['TC-07', 'Kanban Tasks', 'Move task to Done triggers reputation update',
             'PATCH `/tasks/{id}/move/` with `status: done`', 'Set `completed_at` & update assignee reliability score',
             'HTTP 200; `completed_at` populated', 'PASSED (Live API)'],
            ['TC-08', 'Real-Time Chat', 'WebSocket JWT auth & room broadcast',
             'Connect `/ws/chat/{id}/?token=JWT` and send message', 'Emit presence + broadcast & persist `tbl_Message`',
             'Received presence & broadcast; persisted=1', 'PASSED (Live WS)'],
            ['TC-09', 'Reputation', 'Reject self-rating and non-teammate rating',
             'POST `/ratings/` with `ratee == rater` or outsider ID', 'Reject with HTTP 400 error message',
             'Returned HTTP 400 on both cases & duplicate', 'PASSED (pytest)'],
            ['TC-10', 'Portfolio PDF', 'Generate downloadable ReportLab portfolio',
             'GET `/users/me/portfolio.pdf` with Bearer JWT', 'Return HTTP 200 `application/pdf` starting `%PDF-`',
             'HTTP 200, 3409 bytes, `%PDF-1.4` header', 'PASSED (Live API)'],
        ],
        col_widths_pct=[8, 12, 20, 20, 18, 13, 9]
    )

    b.table(
        'Table 4.4: Security, Usability & Administrative Sample Test Cases',
        ['Test ID', 'Module / Type', 'Test Scenario', 'Test Input', 'Expected Result', 'Actual Result', 'Status'],
        [
            ['TC-11', 'Security (Teams)', 'Non-member attempts to read private roster',
             'Non-member GET `/teams/{id}/roster/`', 'Deny access with HTTP 403 Forbidden',
             'Returned HTTP 403 Forbidden', 'PASSED (pytest)'],
            ['TC-12', 'Security (Tasks)', 'Outsider attempts to create/read team task',
             'Non-member POST `/teams/{id}/tasks/`', 'Deny access with HTTP 403 Forbidden',
             'Returned HTTP 403 Forbidden', 'PASSED (pytest)'],
            ['TC-13', 'Security (Chat WS)', 'Unauthenticated WebSocket handshake',
             'Connect `/ws/chat/{id}/` with missing/invalid token', 'Close WebSocket immediately (code 4001)',
             'Verified rejection in async consumer test', 'PASSED (pytest)'],
            ['TC-14', 'Admin Ops [Sample]', 'Admin blocks violating user account',
             'Admin selects user -> clicks Block Account', 'Set `is_active=False`, record audit log, prevent login',
             'Pending interactive Admin UI verification', '[Sample / Pending]'],
            ['TC-15', 'Moderation [Sample]', 'Admin resolves abuse report in `tbl_Report`',
             'Admin sets `status="resolved"` with action notes', 'Update report record & notify reporter if configured',
             'Pending interactive Admin UI verification', '[Sample / Pending]'],
            ['TC-16', 'Usability [Sample]', 'Mobile Kanban & Room desk stacked navigation',
             'Open application at 390px viewport width', 'Zero horizontal overflow; stacked touch cards',
             'Manual mobile visual check pending on current build', '[Sample / Pending]'],
        ],
        col_widths_pct=[9, 13, 19, 19, 17, 13, 10]
    )
    b.fig('fig_4_21_pytest_output.png',
          'Figure 4.21: Verified Terminal Output — Full Backend pytest Automated Test Suite Execution (15 Passing Tests)',
          width_in=5.8)
    b.fig('fig_4_22_daphne_startup.png',
          'Figure 4.22: Verified Terminal Output — Daphne ASGI WebSocket Server Startup & Live Health Check',
          width_in=5.8)
    b.fig('fig_4_23_mysql_tables.png',
          'Figure 4.23: Verified Terminal Output — MySQL Relational Schema Tables & Record Counts (crewx)',
          width_in=5.8)

    b.sec2('4.4', 'Functional Requirement')
    b.paras(
        'Based on System Analysis, Tables 4.5 and 4.6 codify the complete Functional Requirements (`FR`) and '
        'Non-Functional Requirements (`NFR`) governing the CrewX platform.'
    )
    b.table(
        'Table 4.5: Functional Requirements Specification (FR-01 to FR-24)',
        ['Req ID', 'Category', 'Requirement Statement', 'Actor(s)', 'Priority'],
        [
            ['FR-01', 'Public Portal', 'System shall display Home, About, and Contact Us pages to all visitors without login.', 'Guest, User', 'High'],
            ['FR-02', 'Competitions', 'Users and guests shall browse, search, and filter competitions by category, team size, mode, and status.', 'Guest, User', 'High'],
            ['FR-03', 'Competitions', 'System shall dynamically compute competition status as Open, Closing Soon (<=7 days), or Closed.', 'System', 'High'],
            ['FR-04', 'Auth', 'Guests shall register with email, password, role, university, and up to 5 initial technical skills.', 'Guest', 'High'],
            ['FR-05', 'Auth', 'System shall authenticate users via email/password or GitHub OAuth flow using JWT access/refresh tokens.', 'Guest, User', 'High'],
            ['FR-06', 'Auth', 'Authenticated users shall refresh expired access tokens transparently and blacklist refresh tokens on logout.', 'User, Admin', 'High'],
            ['FR-07', 'Profile', 'Registered users shall update bio, role, university, GitHub link, skills (max 5), and availability toggle.', 'Registered User', 'High'],
            ['FR-08', 'Discovery', 'Registered users shall search/filter teammates by skill, role, experience, availability, and reliability.', 'Registered User', 'High'],
            ['FR-09', 'Matching', 'System shall compute a 0–100 Synergy Score and explain matched roles and covered missing skills.', 'Registered User', 'High'],
            ['FR-10', 'Teams', 'Authenticated users shall create squads linked to a competition with configurable join policy and vacant roles.', 'Registered User', 'High'],
            ['FR-11', 'Quota Rules', 'System shall check team size limits and diversity rules (e.g. SIH >=1 female) before accepting/inviting members.', 'System, Leader', 'High'],
            ['FR-12', 'Requests', 'Leaders shall invite candidates and accept/decline join requests; invitees shall accept/decline invites.', 'Leader, User', 'High'],
            ['FR-13', 'Members', 'Leaders shall remove non-leader members and members shall leave teams, freeing any filled TeamRole slot.', 'Leader, User', 'Medium'],
            ['FR-14', 'Security', 'Non-members shall be prohibited from reading team rosters, team tasks, and team chat histories.', 'System', 'High'],
            ['FR-15', 'Chat', 'Team members shall exchange real-time messages, typing signals, and nudges via WebSockets with REST persistence.', 'Team Member', 'High'],
            ['FR-16', 'Tasks', 'Team members shall create, assign, filter, move across columns (`todo`, `in_progress`, `done`), and delete tasks.', 'Team Member', 'High'],
            ['FR-17', 'Notifications', 'System shall dispatch notifications on invites, join requests, approvals, task assignments, deadlines, and ratings.', 'System', 'High'],
            ['FR-18', 'Reputation', 'Teammates on the same squad shall rate each other across 5 traits (1–5) once per `(rater, ratee, team)`.', 'Team Member', 'Medium'],
            ['FR-19', 'Portfolio', 'System shall aggregate competition participation history and generate a downloadable one-page PDF portfolio.', 'Registered User', 'Medium'],
            ['FR-20', 'Contact', 'Visitors shall submit validated inquiries via Contact form persisted cleanly in the backend.', 'Guest, User', 'Low'],
            ['FR-21', 'Admin', 'Administrators shall securely authenticate, change passwords, search users, and block/unblock accounts.', 'Admin', 'High'],
            ['FR-22', 'Admin', 'Administrators shall add, edit, and delete competition records and oversee active teams.', 'Admin', 'High'],
            ['FR-23', 'Moderation', 'Users shall report abusive behavior (`tbl_Report`); admins shall review, resolve, and log actions.', 'User, Admin', 'Medium'],
            ['FR-24', 'Analytics', 'Administrators shall inspect user growth stats, category participation metrics, skill trends, and audit logs.', 'Admin', 'Medium'],
        ],
        col_widths_pct=[10, 14, 48, 16, 12]
    )

    b.table(
        'Table 4.6: Non-Functional Requirements Specification (NFR-01 to NFR-07)',
        ['NFR ID', 'Quality Attribute', 'Target Operational Requirement'],
        [
            ['NFR-01', 'Security & Privacy', 'Passwords hashed via PBKDF2-SHA256; JWT signing verified on REST and WS handshakes; throttling (20/min auth, 10/hr contact).'],
            ['NFR-02', 'Transactional Integrity', 'Critical multi-table updates (request acceptance, role filling, task moving) wrapped inside MySQL ACID transactions.'],
            ['NFR-03', 'Real-Time Latency', 'WebSocket chat message fan-out and delivery latency under 150ms on local/LAN connections.'],
            ['NFR-04', 'API Usability', 'Standardized JSON error responses with field-level keys; OpenAPI 3 documentation at `/api/docs/`.'],
            ['NFR-05', 'Responsiveness', 'UI adapts seamlessly across desktop (>=1024px), tablet, and mobile viewports (<=430px) without horizontal overflow.'],
            ['NFR-06', 'Maintainability', 'Modular separation across Django apps (`services.py`, `serializers.py`, `views.py`) and React service adapters.'],
            ['NFR-07', 'Portability', 'Runs identically across Windows, macOS, and Linux via PyMySQL pure-Python driver and Vite static assets.'],
        ],
        col_widths_pct=[12, 22, 66]
    )
    expand_ch4_api_and_tests(b)
    expand_ch4_deep(b)

    # =========================================================================
    # CHAPTER 5: SYSTEM DEVELOPMENT CYCLE
    # =========================================================================
    b.chapter(5, 'System Development Cycle')
    b.paras(
        'The **System Development Life Cycle (SDLC)** provides the engineering discipline governing how CrewX progressed '
        'from initial problem discovery to a verified multi-tier application. Rather than a rigid waterfall model where '
        'interface assumptions cannot be validated until late stages, CrewX adopted an **Iterative Incremental SDLC Model** '
        'structured in six tightly coupled phases: (1) Requirement Elicitation & Proposal Formulation, (2) Architectural & '
        'Database Modeling, (3) Backend Service & API Construction, (4) Interactive Frontend Development & State Wiring, '
        '(5) Live End-to-End Integration Testing, and (6) Documentation & Release Packaging.'
    )

    b.fig('fig_5_4_reg_login_flowchart.png',
          'Figure 5.4: User Registration Validation & JWT Login / Auto-Refresh Flowchart',
          width_in=6.0)

    b.fig('fig_5_5_sequence_diagram.png',
          'Figure 5.5: End-to-End Sequence Diagram — Recommendations, Invite, Accept, WebSocket Chat & Task Completion',
          width_in=6.0)

    b.sec2('5.1', 'Context Level DFD')
    b.paras(
        'The **Context-Level Data Flow Diagram (Level-0 DFD)** abstracts the entire CrewX system as a single central '
        'process (`0.0 CREWX PLATFORM`) interacting with its three external human entities: **Guest User**, **Registered User**, '
        'and **Admin**. No internal data stores appear at Level 0; instead, the diagram establishes the exact external data '
        'boundaries entering and leaving the platform.'
    )
    b.fig('fig_5_1_context_dfd.png',
          'Figure 5.1: Context-Level (Level-0) Data Flow Diagram of CrewX',
          width_in=6.0)

    b.table(
        'Table 5.1: Level-0 Context DFD External Entities and Data Flow Dictionary',
        ['External Entity', 'Inbound Flows (To CrewX System)', 'Outbound Flows (From CrewX System)'],
        [
            ['Guest User', 'Competition search queries, category/size filters, contact message payload, registration & login credentials.',
             'Public competition listings, event rule dossiers, validation errors, JWT tokens upon successful auth.'],
            ['Registered User', 'Profile edits, skill updates, teammate filter criteria, team creation forms, invites/join requests, WebSocket chat frames, Kanban task updates, peer ratings.',
             'Personal dashboard metrics, Synergy Match lists, squad quota progress, real-time chat broadcasts, notifications, Crew Score, Portfolio PDF.'],
            ['Admin', 'Competition CRUD forms, user search/block/unblock actions, moderation decisions on `tbl_Report`, audit/analytics queries.',
             'Growth & skill trend analytics, user/team tables, abuse report queues, administrative audit log views.'],
        ],
        col_widths_pct=[18, 41, 41]
    )

    b.sec2('5.2', 'DFD for Opening a User Profile')
    b.paras(
        'Figure 5.2 decomposes profile resolution and skill updates into a **Level-1 Data Flow Diagram**. Whenever an '
        'authenticated builder opens *My Profile* or inspects a candidate profile card, **Process 2.1 (Authenticate & Resolve Session)** '
        'verifies identity against `D1: tbl_User`. **Process 2.2 (Load User Profile & Links)** retrieves bio, role, university, '
        'and GitHub links alongside skills joined from `D3: tbl_UserSkill` and `D2: tbl_Skill`, peer ratings from `D10: tbl_Rating`, '
        'and competition history from `D4: tbl_Competition`. When the profile owner modifies skills or availability, **Process 2.3 '
        '(Update Skills & Availability)** validates entries against the catalog (`tbl_Skill`) and enforces the maximum five-skill cap.'
    )
    b.fig('fig_5_2_profile_dfd.png',
          'Figure 5.2: Level-1 Data Flow Diagram for Opening and Updating a User Profile',
          width_in=6.0)

    b.table(
        'Table 5.2: Process Decomposition for Opening & Updating a User Profile (Section 5.2)',
        ['Process ID & Name', 'Input Data Flows', 'Core Transformation Logic', 'Referenced Data Stores'],
        [
            ['2.1 Authenticate & Resolve Session', 'Bearer JWT or Public Target User ID',
             'Verifies token signature & active account status; resolves viewer permissions (self-edit vs public read).',
             'D1 (`tbl_User`)'],
            ['2.2 Load User Profile & Links', 'Validated User ID',
             'Joins user fields, skills with proficiency labels, aggregated peer ratings (`Crew Score`), and past competition summary.',
             'D1, D3 (`tbl_UserSkill`), D10 (`tbl_Rating`), D4 (`tbl_Competition`)'],
            ['2.3 Update Skills & Availability', 'Profile Patch JSON, Skill Name/Proficiency, Availability Bool',
             'Validates <=5 skills per user, creates normalized skill tags if absent, updates `is_available` flag atomically.',
             'D1 (`tbl_User`), D2 (`tbl_Skill`), D3 (`tbl_UserSkill`)'],
        ],
        col_widths_pct=[22, 22, 34, 22]
    )

    b.sec2('5.3', 'DFD for Team Formation and Competition Participation')
    b.paras(
        'Figure 5.3 models the core collaborative pipeline of CrewX: moving from competition selection to team formation, '
        'algorithmic matching, quota-compliant onboarding, and live sprint execution.'
    )
    b.fig('fig_5_3_team_comp_dfd.png',
          'Figure 5.3: Level-1 Data Flow Diagram for Team Formation and Competition Participation',
          width_in=6.0)

    b.table(
        'Table 5.3: Process Decomposition for Team Formation & Competition Participation (Section 5.3)',
        ['Process ID & Name', 'Inbound Flows', 'Core System Operations', 'Target Data Stores & Alerts'],
        [
            ['3.1 Browse Events & Create Team', 'Competition selection, squad name, join policy, vacant roles',
             'Verifies target competition deadline & team size rules; persists `tbl_Team`, initial captain `tbl_TeamMember`, and open `TeamRole` rows.',
             'D4 (`tbl_Competition`), D5 (`tbl_Team`, `tbl_TeamMember`)'],
            ['3.2 Skill-Based Matching', 'Team ID + candidate pool request',
             'Extracts unfilled role skill gaps and member levels; scores active non-members via Synergy weights and sorts descending.',
             'D5 (`tbl_Team`), D1–D3 (`User`/`Skill`), D10 (`tbl_Rating`)'],
            ['3.3 Invites, Join & Quota Check', 'Invite payload or Join Application + Accept/Decline action',
             'Creates pending `tbl_JoinRequest`; on accept, executes `validate_team_quota()` (capacity + SIH female quota) atomically, inserts `tbl_TeamMember`, fills role.',
             'D7 (`tbl_JoinRequest`), D5 (`tbl_TeamMember`), D11 (`tbl_Notification`)'],
            ['3.4 Workspace: Chat & Tasks', 'Chat frames (WebSocket/REST) & Kanban task actions',
             'Persists messages and broadcasts to room group; tracks task status/order transitions and triggers reliability updates.',
             'D8 (`tbl_Task`), D9 (`tbl_Message`), D11 (`tbl_Notification`)'],
        ],
        col_widths_pct=[22, 22, 34, 22]
    )
    expand_ch5_sdlc_states(b)
    expand_ch5_deep(b)
