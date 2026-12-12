"""Generate Diagrams 7-14 for Chapters 5 and 6 of CrewX Major Project Report."""
from matplotlib.patches import Circle
from diagram_utils import (
    NAVY, BLUE, LIGHT_BLUE, TEAL, LIGHT_TEAL, AMBER, LIGHT_AMBER,
    PURPLE, LIGHT_PURPLE, SLATE, BORDER, BG_GRAY,
    new_canvas, draw_box, draw_diamond, draw_circle_node, draw_datastore, draw_arrow, save_fig,
)


def fig_5_1_context_dfd():
    fig, ax = new_canvas((11, 6.4), (0, 100), (0, 60),
                         'Figure 5.1: Context Level (Level-0) Data Flow Diagram of CrewX')

    draw_box(ax, 5, 39, 21, 9, 'GUEST USER', 'External Entity', facecolor=LIGHT_AMBER, edgecolor=AMBER, rounded=False)
    draw_box(ax, 5, 11, 23, 9.5, 'REGISTERED USER', 'External Entity', facecolor=LIGHT_TEAL, edgecolor=TEAL, rounded=False)
    draw_box(ax, 73, 25, 22, 9.5, 'ADMIN', 'External Entity', facecolor=LIGHT_PURPLE, edgecolor=PURPLE, rounded=False)

    draw_circle_node(ax, 49, 29.5, 11.5, '0.0\nCREWX\nPLATFORM\n(System)', facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=9.5)

    # Flows Guest <-> System
    draw_arrow(ax, 26, 45.5, 39, 36.5, 'Browse / Search / Register', label_offset=(-2, 2.2), fontsize=7)
    draw_arrow(ax, 38, 34, 24, 39, 'Public Events & Details', label_offset=(-1, -2.5), fontsize=7)

    # Flows User <-> System
    draw_arrow(ax, 28, 17.5, 39, 24.5, 'Profile, Skills, Requests, Chat, Tasks', label_offset=(-3, 2.2), fontsize=7)
    draw_arrow(ax, 40, 21.5, 26, 13.5, 'Matches, Alerts, Crew Score, PDF', label_offset=(2, -2.5), fontsize=7)

    # Flows Admin <-> System
    draw_arrow(ax, 73, 32, 60.5, 32, 'Event CRUD, Block/Unblock, Reports', label_offset=(0, 2.2), fontsize=7)
    draw_arrow(ax, 60.5, 27, 73, 27, 'Statistics, Audit Logs, Queues', label_offset=(0, -2.4), fontsize=7)

    save_fig(fig, 'fig_5_1_context_dfd.png')


def fig_5_2_profile_dfd():
    fig, ax = new_canvas((11, 6.8), (0, 100), (0, 64),
                         'Figure 5.2: Level-1 DFD for Opening & Updating a User Profile')

    draw_box(ax, 4, 28, 18, 9, 'REGISTERED /\nGUEST VIEWER', 'External Entity', facecolor=LIGHT_AMBER, edgecolor=AMBER, rounded=False)

    draw_circle_node(ax, 37, 46, 7.2, '2.1\nAuthenticate &\nResolve Session', fontsize=7.8)
    draw_circle_node(ax, 37, 29, 7.2, '2.2\nLoad User\nProfile & Links', fontsize=7.8)
    draw_circle_node(ax, 37, 12, 7.2, '2.3\nUpdate Skills &\nAvailability', fontsize=7.8)

    draw_datastore(ax, 66, 48, 28, 5.8, 'D1', 'tbl_User')
    draw_datastore(ax, 66, 37, 28, 5.8, 'D2', 'tbl_Skill')
    draw_datastore(ax, 66, 26, 28, 5.8, 'D3', 'tbl_UserSkill')
    draw_datastore(ax, 66, 15, 28, 5.8, 'D10', 'tbl_Rating')
    draw_datastore(ax, 66, 4.5, 28, 5.8, 'D4', 'tbl_Competition')

    draw_arrow(ax, 22, 35, 31, 44, 'JWT / User ID', label_offset=(-2, 1.5), fontsize=6.8)
    draw_arrow(ax, 22, 32, 29.8, 30.5, 'View Request', label_offset=(0, 1.8), fontsize=6.8)
    draw_arrow(ax, 29.8, 27, 22, 29, 'Profile View', label_offset=(0, -2.0), fontsize=6.8)
    draw_arrow(ax, 14, 27.8, 30, 13.5, 'Add/Remove Skills', label_offset=(-3, -1.8), fontsize=6.8)

    draw_arrow(ax, 44.2, 47, 66, 50.8, 'Verify User & Status', label_offset=(0, 1.6), fontsize=6.8)
    draw_arrow(ax, 44.2, 31, 66, 28.8, 'Read Skills', label_offset=(0, 1.5), fontsize=6.8)
    draw_arrow(ax, 44.2, 27.5, 66, 17.8, 'Fetch Ratings & Reliability', label_offset=(1, -1.8), fontsize=6.8)
    draw_arrow(ax, 43.5, 24.5, 66, 7.5, 'History Summary', label_offset=(3, -1.6), fontsize=6.8)
    draw_arrow(ax, 44.2, 13.5, 66, 39.5, 'Validate Skill Catalog', label_pos=0.72, label_offset=(-2, 1.8), fontsize=6.6)
    draw_arrow(ax, 44.2, 11.0, 66, 27.2, 'Enforce Max 5 Cap', label_pos=0.68, label_offset=(3, -2.0), fontsize=6.6)

    save_fig(fig, 'fig_5_2_profile_dfd.png')


def fig_5_3_team_comp_dfd():
    fig, ax = new_canvas((11, 7.2), (0, 100), (0, 68),
                         'Figure 5.3: Level-1 DFD for Team Formation & Competition Participation')

    draw_box(ax, 3, 43, 18, 8.5, 'TEAM LEADER\n(Captain)', 'External Entity', facecolor=LIGHT_TEAL, edgecolor=TEAL, rounded=False)
    draw_box(ax, 3, 15, 18, 8.5, 'CANDIDATE /\nMEMBER', 'External Entity', facecolor=LIGHT_AMBER, edgecolor=AMBER, rounded=False)

    draw_circle_node(ax, 39, 53, 6.4, '3.1\nBrowse Events &\nCreate Team', fontsize=7.4)
    draw_circle_node(ax, 39, 34, 6.4, '3.2\nSkill-Based\nMatching', fontsize=7.4)
    draw_circle_node(ax, 39, 15, 6.4, '3.3\nInvites, Join &\nQuota Check', fontsize=7.4)
    draw_circle_node(ax, 60, 26, 6.4, '3.4\nWorkspace:\nChat & Tasks', fontsize=7.4)

    draw_datastore(ax, 74, 56, 23, 5.2, 'D4', 'tbl_Competition')
    draw_datastore(ax, 74, 47.5, 23, 5.2, 'D5', 'tbl_Team & Member')
    draw_datastore(ax, 74, 39, 23, 5.2, 'D7', 'tbl_JoinRequest')
    draw_datastore(ax, 74, 16, 23, 5.2, 'D8', 'tbl_Task')
    draw_datastore(ax, 74, 8.5, 23, 5.2, 'D9', 'tbl_Message')
    draw_datastore(ax, 74, 1.5, 23, 5.2, 'D11', 'tbl_Notification')

    draw_arrow(ax, 21, 48.5, 32.6, 53, 'Event & Roles', label_offset=(-1, 2.0), fontsize=6.5)
    draw_arrow(ax, 21, 44.5, 32.8, 35.5, 'Request Matches', label_offset=(-2, 1.8), fontsize=6.5)
    draw_arrow(ax, 21, 18.5, 32.6, 15.5, 'Apply / Accept', label_offset=(-1, 2.0), fontsize=6.5)
    draw_arrow(ax, 12, 42.8, 33.5, 19.2, 'Approve Join', label_offset=(-3.5, -0.5), fontsize=6.5)

    draw_arrow(ax, 45.4, 54.5, 74, 58.5, 'Deadlines & Rules', label_offset=(0, 1.4), fontsize=6.5)
    draw_arrow(ax, 45.4, 51.5, 74, 50.0, 'Create Squad', label_offset=(0, -1.5), fontsize=6.5)
    draw_arrow(ax, 45.4, 34, 74, 48.5, 'Score Skills', label_offset=(-2, 1.5), fontsize=6.5)
    draw_arrow(ax, 45.2, 16.5, 74, 41.2, 'Save Status', label_offset=(1.5, 2.2), fontsize=6.5)
    draw_arrow(ax, 45.2, 13.0, 74, 4.2, 'Emit Alerts', label_offset=(0, -1.5), fontsize=6.5)
    draw_arrow(ax, 66.4, 25, 74, 18.6, 'CRUD Tasks', label_offset=(1.5, 1.4), fontsize=6.5)
    draw_arrow(ax, 66.4, 22, 74, 11.2, 'Broadcast WS', label_offset=(1.5, -1.6), fontsize=6.5)
    draw_arrow(ax, 21, 15.5, 53.6, 25, 'Chat & Updates', label_offset=(0, -2.0), fontsize=6.5)

    save_fig(fig, 'fig_5_3_team_comp_dfd.png')


def fig_5_4_reg_login_flowchart():
    fig, ax = new_canvas((11, 6.8), (0, 100), (0, 64),
                         'Figure 5.4: User Registration & JWT Authentication Flowchart')

    # Left column: Registration
    ax.text(25, 58.5, 'REGISTRATION FLOW', ha='center', va='center', fontsize=9.5, fontweight='bold', color=TEAL, family='serif')
    draw_box(ax, 13, 50.5, 24, 4.8, 'Enter Email, Password,\nRole & <= 5 Skills', facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=8)
    draw_diamond(ax, 25, 41.5, 28, 7.2, 'Email Unique &\nSkills <= 5?')
    draw_box(ax, 12, 28.5, 26, 5.2, 'Hash Password & Create\ntbl_User + tbl_UserSkill', facecolor=LIGHT_TEAL, edgecolor=TEAL, fontsize=7.8)
    draw_box(ax, 13, 18.5, 24, 4.8, 'Issue Access & Refresh JWT', facecolor=LIGHT_PURPLE, edgecolor=PURPLE, fontsize=8)
    draw_box(ax, 14, 8.5, 22, 4.8, 'Redirect to User\nDashboard', facecolor=LIGHT_TEAL, edgecolor=TEAL, rounded=True, fontsize=8)
    draw_box(ax, 44, 38.8, 12, 5.4, 'Return 400\nField Error', facecolor='#fef2f2', edgecolor='#dc2626', fontsize=7.5)

    draw_arrow(ax, 25, 50.5, 25, 45.3)
    draw_arrow(ax, 25, 37.8, 25, 33.9, 'Valid', label_offset=(2.8, 0))
    draw_arrow(ax, 39, 41.5, 44, 41.5, 'Invalid', label_offset=(0, 1.5))
    draw_arrow(ax, 25, 28.5, 25, 23.5)
    draw_arrow(ax, 25, 18.5, 25, 13.5)

    # Divider
    ax.plot([59, 59], [6, 60], color=BORDER, ls='--', lw=1.0)

    # Right column: JWT Login & Auto Refresh
    ax.text(79, 58.5, 'JWT LOGIN & REFRESH FLOW', ha='center', va='center', fontsize=9.5, fontweight='bold', color=BLUE, family='serif')
    draw_box(ax, 67, 50.5, 24, 4.8, 'Submit Email & Password\n(/api/v1/auth/login/)', facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=8)
    draw_diamond(ax, 79, 41.5, 28, 7.2, 'Valid Credentials &\nAccount Active?')
    draw_box(ax, 66, 28.5, 26, 5.2, 'Return JWT Access + Refresh\nStore crewx_token & refresh', facecolor=LIGHT_PURPLE, edgecolor=PURPLE, fontsize=7.6)
    draw_diamond(ax, 79, 19.5, 28, 6.8, 'Access Token\nExpired (401)?')
    draw_box(ax, 67, 7.5, 24, 5.0, 'POST /auth/refresh/ Once &\nRetry Failed Request', facecolor=LIGHT_TEAL, edgecolor=TEAL, fontsize=7.6)

    draw_arrow(ax, 79, 50.5, 79, 45.3)
    draw_arrow(ax, 79, 37.8, 79, 33.9, 'Yes', label_offset=(2.8, 0))
    draw_arrow(ax, 65, 41.5, 56, 41.5, 'No', label_offset=(0, 1.5))
    draw_arrow(ax, 79, 28.5, 79, 23.1)
    draw_arrow(ax, 79, 16.0, 79, 12.7, 'Yes', label_offset=(2.8, 0))

    save_fig(fig, 'fig_5_4_reg_login_flowchart.png')


def fig_5_5_sequence_diagram():
    fig, ax = new_canvas((11, 7.0), (0, 100), (0, 66),
                         'Figure 5.5: Sequence Diagram — Invite, Accept, Real-Time Chat & Task Execution')

    lifelines = [
        (11, 'Leader UI\n(React)'),
        (31, 'DRF API &\nAuth Gateway'),
        (51, 'Matching &\nTeam Service'),
        (71, 'Django Channels\n(WebSocket)'),
        (90, 'MySQL 8\nDatabase'),
    ]
    for lx, title in lifelines:
        draw_box(ax, lx - 8, 55, 16, 6.0, title, facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=7.8)
        ax.plot([lx, lx], [5.5, 55], color=SLATE, linestyle='--', lw=1.1, zorder=1)

    steps = [
        (50.5, 11, 31, '1. GET /teams/{id}/recommendations/', BLUE),
        (46.0, 31, 51, '2. Compute synergy(team, candidates)', PURPLE),
        (41.5, 51, 90, '3. Query skills, roles & ratings', AMBER),
        (37.0, 11, 31, '4. POST /teams/{id}/invite/ (user_id, role)', BLUE),
        (32.5, 51, 90, '5. Insert tbl_JoinRequest + tbl_Notification', AMBER),
        (28.0, 11, 31, '6. Invited User: POST /requests/{id}/accept/', TEAL),
        (23.5, 51, 90, '7. Atomic Insert tbl_TeamMember & Quota Check', AMBER),
        (18.5, 11, 71, '8. WS Connect + Send Chat Message (?token=JWT)', PURPLE),
        (13.5, 71, 90, '9. Persist tbl_Message & Broadcast Room Group', TEAL),
        (8.5, 11, 31, '10. PATCH /tasks/{id}/move/ (done) -> Recalc Rep', BLUE),
    ]
    for sy, x1, x2, lbl, col in steps:
        draw_arrow(ax, x1, sy, x2, sy, lbl, label_offset=(0, 1.35), color=col, lw=1.35, fontsize=6.9)

    save_fig(fig, 'fig_5_5_sequence_diagram.png')


def fig_6_1_er_diagram():
    fig, ax = new_canvas((11.5, 7.8), (0, 108), (0, 74),
                         'Figure 6.1: CrewX Entity Relationship (ER) Diagram Across 12 Core Entities')

    # Row 1: Identity & Skills
    draw_box(ax, 5, 56, 20, 10, 'tbl_User', 'PK: user_id\nemail, full_name, role,\nexperience, is_available', facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=8.5, sub_fontsize=6.7)
    draw_box(ax, 42, 56, 21, 10, 'tbl_UserSkill', 'PK: user_skill_id\nFK: user_id, skill_id\nproficiency, years', facecolor=LIGHT_PURPLE, edgecolor=PURPLE, fontsize=8.5, sub_fontsize=6.7)
    draw_box(ax, 81, 56, 20, 10, 'tbl_Skill', 'PK: skill_id\nskill_name (unique),\ncategory', facecolor=LIGHT_TEAL, edgecolor=TEAL, fontsize=8.5, sub_fontsize=6.7)

    # Row 2: Teams & Competitions
    draw_box(ax, 5, 35, 20, 10, 'tbl_TeamMember', 'PK: member_id\nFK: team_id, user_id\nrole, joined_at', facecolor=LIGHT_PURPLE, edgecolor=PURPLE, fontsize=8.5, sub_fontsize=6.7)
    draw_box(ax, 42, 35, 22, 10.5, 'tbl_Team', 'PK: team_id\nFK: competition_id, leader_id\nname, join_policy, status', facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=8.5, sub_fontsize=6.7)
    draw_box(ax, 80, 35, 22, 10.5, 'tbl_Competition', 'PK: competition_id\ntitle, category, mode,\ndeadline, quota_rules', facecolor=LIGHT_AMBER, edgecolor=AMBER, fontsize=8.5, sub_fontsize=6.7)

    # Row 3: Collaboration Entities
    draw_box(ax, 4, 17, 21, 9.5, 'tbl_JoinRequest', 'PK: request_id\nFK: team_id, from_user, to_user\ntype, status', facecolor=LIGHT_TEAL, edgecolor=TEAL, fontsize=8.2, sub_fontsize=6.5)
    draw_box(ax, 29, 17, 20, 9.5, 'tbl_Task', 'PK: task_id\nFK: team_id, assignee_id\nstatus, priority, deadline', facecolor=LIGHT_TEAL, edgecolor=TEAL, fontsize=8.2, sub_fontsize=6.5)
    draw_box(ax, 54, 17, 20, 9.5, 'tbl_Message', 'PK: message_id\nFK: team_id, sender_id\ncontent, is_nudge', facecolor=LIGHT_TEAL, edgecolor=TEAL, fontsize=8.2, sub_fontsize=6.5)
    draw_box(ax, 79, 17, 22, 9.5, 'tbl_Rating', 'PK: rating_id\nFK: rater_id, ratee_id, team_id\ntrait scores (1-5)', facecolor=LIGHT_AMBER, edgecolor=AMBER, fontsize=8.2, sub_fontsize=6.5)

    # Row 4: Notifications & Moderation Reports
    draw_box(ax, 22, 2.5, 25, 9, 'tbl_Notification', 'PK: notification_id\nFK: user_id\ntype, title, body, is_read', facecolor='#f1f5f9', edgecolor=NAVY, fontsize=8.2, sub_fontsize=6.5)
    draw_box(ax, 60, 2.5, 26, 9, 'tbl_Report', 'PK: report_id\nFK: reporter_id, target_user_id\nreason, status, admin_notes', facecolor='#fef2f2', edgecolor='#b91c1c', fontsize=8.2, sub_fontsize=6.5)

    # Relationships with cardinality labels
    draw_arrow(ax, 25.2, 61, 41.8, 61, '1 : N', label_offset=(0, 1.5), fontsize=7)
    draw_arrow(ax, 80.8, 61, 63.2, 61, '1 : N', label_offset=(0, 1.5), fontsize=7)
    draw_arrow(ax, 15, 55.8, 15, 45.2, '1 : N', label_offset=(3.2, 0), fontsize=7)
    draw_arrow(ax, 25.2, 40, 41.8, 40, 'N : 1', label_offset=(0, 1.5), fontsize=7)
    draw_arrow(ax, 79.8, 40, 64.2, 40, '1 : N', label_offset=(0, 1.5), fontsize=7)
    draw_arrow(ax, 25.2, 56, 46, 45.6, 'Leads (1:N)', label_offset=(2, 1.2), fontsize=6.5)

    # Team -> collaboration tables
    draw_arrow(ax, 44, 34.8, 15, 26.8, '1 : N', label_offset=(-2, 1.2), fontsize=6.5)
    draw_arrow(ax, 48, 34.8, 39, 26.8, '1 : N', label_offset=(-2.5, 0.5), fontsize=6.5)
    draw_arrow(ax, 56, 34.8, 64, 26.8, '1 : N', label_offset=(2.5, 0.5), fontsize=6.5)
    draw_arrow(ax, 61, 34.8, 88, 26.8, '1 : N', label_offset=(2, 1.2), fontsize=6.5)

    # User -> Notification & Report routed cleanly around outer margins
    ax.plot([5, 1.8, 1.8, 21.8], [59, 59, 7, 7], color=BORDER, ls='--', lw=1.15, zorder=2)
    draw_arrow(ax, 19.5, 7, 21.8, 7, '1 : N', label_offset=(-6, 1.5), fontsize=6.5)

    ax.plot([15, 15, 2.8, 2.8, 59.8], [66.2, 69.2, 69.2, 1.2, 1.2], color=BORDER, ls='--', lw=1.15, zorder=2)
    draw_arrow(ax, 58, 1.2, 60, 4.2, '1 : N', label_offset=(-5, -1.0), fontsize=6.5)

    save_fig(fig, 'fig_6_1_er_diagram.png')


def fig_6_2_db_schema():
    fig, ax = new_canvas((11.5, 7.6), (0, 108), (0, 72),
                         'Figure 6.2: Normalized Relational Database Schema (MySQL 8)')

    tables = [
        (4, 48, 23, 18, 'tbl_User', 'PK  user_id (BIGINT)\nUQ  email (VARCHAR 254)\n    full_name, university\n    role_title, gender\n    experience_level, bio\n    is_available, is_active'),
        (31, 52, 21, 14, 'tbl_UserSkill', 'PK  user_skill_id\nFK  user_id -> tbl_User\nFK  skill_id -> tbl_Skill\n    proficiency (1..5)\nUQ  (user_id, skill_id)'),
        (56, 54, 20, 12, 'tbl_Skill', 'PK  skill_id (BIGINT)\nUQ  name (VARCHAR 80)\n    category (VARCHAR 80)'),
        (80, 48, 24, 18, 'tbl_Competition', 'PK  competition_id\nUQ  slug (VARCHAR 120)\n    title, organizer, mode\n    team_size_min, max\n    registration_deadline\n    quota_rules (JSON)'),
        (31, 30, 23, 17, 'tbl_Team', 'PK  team_id (BIGINT)\nFK  competition_id\nFK  leader_id -> tbl_User\n    name, description\n    join_policy, status'),
        (4, 26, 23, 17, 'tbl_TeamMember', 'PK  member_id (BIGINT)\nFK  team_id -> tbl_Team\nFK  user_id -> tbl_User\n    role, joined_at\nUQ  (team_id, user_id)'),
        (58, 25, 22, 16, 'tbl_JoinRequest', 'PK  request_id (BIGINT)\nFK  team_id -> tbl_Team\nFK  from_user_id\nFK  to_user_id\n    request_type, status'),
        (83, 27, 22, 17, 'tbl_Task', 'PK  task_id (BIGINT)\nFK  team_id -> tbl_Team\nFK  assignee_id\n    title, status, priority\n    deadline, order_idx'),
        (4, 4, 23, 17, 'tbl_Message', 'PK  message_id (BIGINT)\nFK  team_id -> tbl_Team\nFK  sender_id -> tbl_User\n    content, is_nudge\n    created_at'),
        (31, 4, 23, 17, 'tbl_Rating', 'PK  rating_id (BIGINT)\nFK  rater_id, ratee_id\nFK  team_id -> tbl_Team\n    5 trait scores (1..5)\nUQ  (rater, ratee, team)'),
        (58, 4, 22, 17, 'tbl_Notification', 'PK  notification_id\nFK  user_id -> tbl_User\n    type, title, body\n    data (JSON), is_read'),
        (83, 4, 22, 17, 'tbl_Report', 'PK  report_id (BIGINT)\nFK  reporter_id\nFK  target_user_id\n    reason, status\n    resolved_by_id'),
    ]
    for tx, ty, tw, th, hdr, body in tables:
        draw_box(ax, tx, ty, tw, th, body, header=hdr, facecolor='white', edgecolor=BORDER, header_color=NAVY, fontsize=7.8, sub_fontsize=6.4, rounded=False, lw=1.2)

    draw_arrow(ax, 27, 58, 31, 58, color=BLUE)
    draw_arrow(ax, 52, 58, 56, 58, color=TEAL)
    # Route Competition -> Team cleanly through inter-row channel y=48.5
    ax.plot([90, 90, 54], [48.0, 48.0, 43.0], color=AMBER, lw=1.25, zorder=4)
    draw_arrow(ax, 57, 43.8, 54.1, 43.0, color=AMBER)
    draw_arrow(ax, 27, 36, 31, 36, color=PURPLE)
    draw_arrow(ax, 54, 34, 58, 34, color=BLUE)
    # Route tbl_Team -> tbl_Task cleanly along y=22.5 channel below tbl_JoinRequest
    ax.plot([46, 46, 86, 86], [30, 22.5, 22.5, 27], color=TEAL, lw=1.25, zorder=4)
    draw_arrow(ax, 86, 24.5, 86, 27, color=TEAL)
    draw_arrow(ax, 27, 13, 31, 32, color=SLATE, dashed=True)
    draw_arrow(ax, 42, 21, 42, 30, color=AMBER)

    save_fig(fig, 'fig_6_2_db_schema.png')


def fig_6_3_activity_collab():
    fig, ax = new_canvas((10.5, 7.2), (0, 100), (0, 68),
                         'Figure 6.3: UML Activity Diagram for Team Discovery & Collaboration Workflow')

    # Start circle
    ax.add_patch(Circle((50, 62), 1.6, facecolor=NAVY, edgecolor=NAVY, zorder=4))
    draw_box(ax, 34, 53, 32, 5.2, 'Authenticate & Complete Profile', 'Add up to 5 technical skills & availability', facecolor=LIGHT_BLUE, edgecolor=BLUE)
    draw_box(ax, 34, 44, 32, 5.2, 'Browse Competitions & Filter', 'Inspect deadlines, rules & quota constraints', facecolor=LIGHT_TEAL, edgecolor=TEAL)
    draw_diamond(ax, 50, 35.5, 32, 6.8, 'Create Squad or\nJoin Existing Team?')

    draw_box(ax, 10, 24.5, 28, 6.0, 'Create Squad & Publish Roles', 'Use Synergy Engine to invite\ncomplementary builders', facecolor=LIGHT_PURPLE, edgecolor=PURPLE, fontsize=7.8, sub_fontsize=6.6)
    draw_box(ax, 62, 24.5, 28, 6.0, 'Apply / Accept Team Invite', 'Atomic quota check & roster\nslot assignment', facecolor=LIGHT_AMBER, edgecolor=AMBER, fontsize=7.8, sub_fontsize=6.6)

    # Sync bar
    ax.plot([22, 78], [19.5, 19.5], color=NAVY, lw=3.2, zorder=4)
    draw_box(ax, 22, 11.0, 56, 5.5, 'Collaborate in Squad Workspace', 'Real-time WebSocket Chat • Drag-and-Drop Kanban Tasks • Notifications', facecolor=LIGHT_TEAL, edgecolor=TEAL, fontsize=8, sub_fontsize=6.8)
    draw_box(ax, 31, 2.5, 38, 5.2, 'Submit Competition Entry & Peer Ratings', 'Update Crew Score & Export Portfolio PDF', facecolor=LIGHT_BLUE, edgecolor=BLUE, fontsize=7.8, sub_fontsize=6.6)

    draw_arrow(ax, 50, 60.4, 50, 58.4)
    draw_arrow(ax, 50, 53, 50, 49.4)
    draw_arrow(ax, 50, 44, 50, 39.1)
    draw_arrow(ax, 34, 35.5, 24, 30.8, 'Create', label_offset=(-2, 1.4))
    draw_arrow(ax, 66, 35.5, 76, 30.8, 'Join / Invited', label_offset=(2, 1.4))
    draw_arrow(ax, 24, 24.5, 35, 19.8)
    draw_arrow(ax, 76, 24.5, 65, 19.8)
    draw_arrow(ax, 50, 19.5, 50, 16.7)
    draw_arrow(ax, 50, 11.0, 50, 7.9)

    save_fig(fig, 'fig_6_3_activity_collab.png')


if __name__ == '__main__':
    fig_5_1_context_dfd()
    fig_5_2_profile_dfd()
    fig_5_3_team_comp_dfd()
    fig_5_4_reg_login_flowchart()
    fig_5_5_sequence_diagram()
    fig_6_1_er_diagram()
    fig_6_2_db_schema()
    fig_6_3_activity_collab()
    print('Diagrams B generated successfully.')
