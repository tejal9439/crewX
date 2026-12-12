"""Generate Diagrams 1-7 for Chapters 1, 3, and 4 of CrewX Major Project Report."""
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle
from diagram_utils import (
    NAVY, BLUE, LIGHT_BLUE, TEAL, LIGHT_TEAL, AMBER, LIGHT_AMBER,
    PURPLE, LIGHT_PURPLE, SLATE, BORDER, BG_GRAY,
    new_canvas, draw_box, draw_diamond, draw_arrow, save_fig,
)


def fig_1_1_problem_ecosystem():
    fig, ax = new_canvas((11, 6.2), (0, 100), (0, 58),
                         'Figure 1.1: Fragmented Manual Workflow vs. Centralized CrewX Ecosystem')
    # Left panel: Current fragmented challenges
    ax.add_patch(FancyBboxPatch((3, 5), 42, 46, boxstyle='round,pad=0.4',
                                facecolor='#fef2f2', edgecolor='#b91c1c', lw=1.3, zorder=1))
    ax.text(24, 48.5, 'EXISTING FRAGMENTED WORKFLOW', ha='center', va='center',
            fontsize=10, fontweight='bold', color='#991b1b', family='serif')

    problems = [
        (7, 38, 'Informal Chat Groups', 'Unstructured WhatsApp / Discord\nposts lost in noise'),
        (7, 27, 'Dispersed Event Portals', 'Competition deadlines & quota\nrules scattered across sites'),
        (7, 16, 'Blind Skill Mismatches', 'No proficiency verification or\nrole-complementarity check'),
        (7, 6.5, 'Siloed Collaboration', 'Tasks, chat & peer trust\nuntracked across tools'),
    ]
    for px, py, pt, ps in problems:
        draw_box(ax, px, py, 34, 7.5, pt, ps, facecolor='white', edgecolor='#dc2626', fontsize=8.5, sub_fontsize=7)

    # Right panel: CrewX centralized platform
    ax.add_patch(FancyBboxPatch((55, 5), 42, 46, boxstyle='round,pad=0.4',
                                facecolor=LIGHT_TEAL, edgecolor=TEAL, lw=1.3, zorder=1))
    ax.text(76, 48.5, 'CREWX CENTRALIZED PLATFORM', ha='center', va='center',
            fontsize=10, fontweight='bold', color=TEAL, family='serif')

    solutions = [
        (59, 38, 'Verified Talent & Skill Profiles', 'Structured roles, proficiency levels,\navailability & GitHub links'),
        (59, 27, 'Competition Hub & Quota Engine', 'Deadlines, team-size constraints &\ndiversity quota tracking'),
        (59, 16, 'Weighted Synergy Matcher', 'Scores technical skills, role gaps,\navailability & reliability'),
        (59, 6.5, 'Unified Team Workspace', 'Real-time Channels Chat, Kanban\nTasks, Alerts & Crew Score'),
    ]
    for sx, sy, st, ss in solutions:
        draw_box(ax, sx, sy, 34, 7.5, st, ss, facecolor='white', edgecolor=TEAL, fontsize=8.5, sub_fontsize=7)

    for y in [41.5, 30.5, 19.5, 10.2]:
        draw_arrow(ax, 45.5, y, 54.5, y, label='Solved by', label_offset=(0, 1.5), color=BLUE, lw=1.6, fontsize=6.8)

    save_fig(fig, 'fig_1_1_problem_ecosystem.png')


def fig_3_1_gantt_schedule():
    fig, ax = plt.subplots(figsize=(11, 5.6), dpi=300)
    fig.patch.set_facecolor('white')
    ax.set_facecolor('white')

    tasks = [
        ('Phase 1: Problem Study & Requirements', 1, 3, '#1d4ed8'),
        ('Phase 2: Feasibility & Fact Finding', 3, 2, '#0284c7'),
        ('Phase 3: MySQL Schema & UI Wireframes (Figma)', 5, 3, '#0f766e'),
        ('Phase 4: Django Backend, JWT & REST APIs', 8, 4, '#6d28d9'),
        ('Phase 5: Skill Matching & Team Quota Engine', 11, 3, '#b45309'),
        ('Phase 6: React.js Frontend & Channels Chat', 13, 4, '#059669'),
        ('Phase 7: Unit, Integration & Security Testing', 16, 2, '#dc2626'),
        ('Phase 8: Final Report, Review & Deployment', 18, 3, '#334155'),
    ]
    tasks = list(reversed(tasks))

    y_pos = list(range(len(tasks)))
    for idx, (label, start, dur, col) in enumerate(tasks):
        ax.barh(idx, dur, left=start, height=0.55, color=col, edgecolor=NAVY, linewidth=0.9, zorder=3)
        ax.text(start + dur / 2, idx, f'W{start}–W{start + dur - 1}', ha='center', va='center',
                color='white', fontsize=7.5, fontweight='bold', family='serif', zorder=4)

    ax.set_yticks(y_pos)
    ax.set_yticklabels([t[0] for t in tasks], fontsize=8.5, family='serif', color=NAVY)
    ax.set_xticks(range(1, 22))
    ax.set_xticklabels([f'W{i}' for i in range(1, 22)], fontsize=7.5, family='serif')
    ax.set_xlim(0.5, 21.5)
    ax.grid(axis='x', linestyle='--', alpha=0.45, zorder=0)
    ax.set_xlabel('Development Timeline (20-Week Academic Project Cycle)', fontsize=9.5, fontweight='bold', family='serif', color=NAVY)
    ax.set_title('Figure 3.1: CrewX Project Development Schedule (Gantt Chart)', fontsize=12, fontweight='bold', family='serif', color=NAVY, pad=12)
    for spine in ['top', 'right']:
        ax.spines[spine].set_visible(False)

    out = save_fig(fig, 'fig_3_1_gantt_schedule.png')
    return out


def fig_3_2_system_architecture():
    fig, ax = new_canvas((11, 6.8), (0, 100), (0, 64),
                         'Figure 3.2: CrewX Full-Stack Three-Tier & Real-Time Architecture')

    # Layer 1: Client Tier
    ax.add_patch(FancyBboxPatch((4, 46), 92, 12, boxstyle='round,pad=0.3', facecolor=LIGHT_BLUE, edgecolor=BLUE, lw=1.3, zorder=1))
    ax.text(8, 56, 'PRESENTATION LAYER (CLIENT TIER — React.js + HTML5 + CSS3 + JavaScript)', ha='left', va='center', fontsize=8.5, fontweight='bold', color=BLUE, family='serif')
    draw_box(ax, 7, 47.5, 20, 6.5, 'Guest Portal', 'Home, About, Events,\nRegister, Login, Contact', facecolor='white', edgecolor=BLUE, fontsize=8, sub_fontsize=6.5)
    draw_box(ax, 30, 47.5, 22, 6.5, 'Registered User App', 'Profile, Matching, Teams,\nTasks, History, Ratings', facecolor='white', edgecolor=BLUE, fontsize=8, sub_fontsize=6.5)
    draw_box(ax, 55, 47.5, 19, 6.5, 'Real-Time Chat & Alerts', 'WebSocket Client &\nNotification Tray', facecolor='white', edgecolor=BLUE, fontsize=8, sub_fontsize=6.5)
    draw_box(ax, 77, 47.5, 16, 6.5, 'Admin Console', 'Users, Events, Reports\n& Platform Analytics', facecolor='white', edgecolor=BLUE, fontsize=8, sub_fontsize=6.5)

    # Layer 2: API & ASGI Gateway
    ax.add_patch(FancyBboxPatch((4, 30), 92, 11, boxstyle='round,pad=0.3', facecolor=LIGHT_PURPLE, edgecolor=PURPLE, lw=1.3, zorder=1))
    ax.text(8, 39, 'SECURITY & TRANSPORT GATEWAY (Django + Daphne ASGI)', ha='left', va='center', fontsize=8.5, fontweight='bold', color=PURPLE, family='serif')
    draw_box(ax, 8, 31.5, 26, 5.8, 'JWT Auth & RBAC Middleware', 'Token Issue, Refresh, Role Guards', facecolor='white', edgecolor=PURPLE, fontsize=8, sub_fontsize=6.8)
    draw_box(ax, 38, 31.5, 26, 5.8, 'Django REST Framework APIs', 'HTTPS JSON Endpoints (/api/v1/)', facecolor='white', edgecolor=PURPLE, fontsize=8, sub_fontsize=6.8)
    draw_box(ax, 68, 31.5, 24, 5.8, 'Django Channels / WebSockets', 'Async Chat Rooms & Presence', facecolor='white', edgecolor=PURPLE, fontsize=8, sub_fontsize=6.8)

    # Layer 3: Application Domain Services
    ax.add_patch(FancyBboxPatch((4, 15), 92, 10.5, boxstyle='round,pad=0.3', facecolor=LIGHT_TEAL, edgecolor=TEAL, lw=1.3, zorder=1))
    ax.text(8, 23.8, 'BUSINESS LOGIC & SERVICE LAYER (Python Modules)', ha='left', va='center', fontsize=8.5, fontweight='bold', color=TEAL, family='serif')
    draw_box(ax, 7, 16.5, 19, 5.5, 'Skill Matching Engine', 'Weighted Score Formula', facecolor='white', edgecolor=TEAL, fontsize=7.8, sub_fontsize=6.5)
    draw_box(ax, 29, 16.5, 19, 5.5, 'Team & Quota Engine', 'Invites, Requests, Rules', facecolor='white', edgecolor=TEAL, fontsize=7.8, sub_fontsize=6.5)
    draw_box(ax, 51, 16.5, 20, 5.5, 'Task & Reputation Engine', 'Kanban, Ratings, Score', facecolor='white', edgecolor=TEAL, fontsize=7.8, sub_fontsize=6.5)
    draw_box(ax, 74, 16.5, 19, 5.5, 'Admin & Audit Service', 'Moderation & Stats', facecolor='white', edgecolor=TEAL, fontsize=7.8, sub_fontsize=6.5)

    # Layer 4: Persistence Layer
    ax.add_patch(FancyBboxPatch((12, 2.5), 76, 8.5, boxstyle='round,pad=0.3', facecolor=LIGHT_AMBER, edgecolor=AMBER, lw=1.4, zorder=1))
    draw_box(ax, 15, 3.7, 42, 6.0, 'MySQL 8 Relational Database (Primary RDBMS)', '12 Normalized Tables (tbl_User through tbl_Report) • PK/FK Integrity', facecolor='white', edgecolor=AMBER, fontsize=8.5, sub_fontsize=7)
    draw_box(ax, 61, 3.7, 24, 6.0, 'Channel Layer & Logs', 'Message Routing & Audits', facecolor='white', edgecolor=AMBER, fontsize=8.2, sub_fontsize=6.8)

    # Connectors routed cleanly between layer borders
    draw_arrow(ax, 20, 46.0, 20, 41.2, 'HTTPS + Bearer JWT', label_offset=(-8.5, 0), color=BLUE, fontsize=6.5)
    draw_arrow(ax, 46, 46.0, 50, 41.2, 'REST JSON', label_offset=(5.5, 0), color=BLUE, fontsize=6.5)
    draw_arrow(ax, 68, 46.0, 79, 41.2, 'WS /ws/chat/', label_offset=(6.8, 0), color=PURPLE, fontsize=6.5)
    draw_arrow(ax, 21, 30.0, 17, 25.8, '', color=BORDER)
    draw_arrow(ax, 46, 30.0, 39, 25.8, '', color=BORDER)
    draw_arrow(ax, 55, 30.0, 61, 25.8, '', color=BORDER)
    draw_arrow(ax, 80, 30.0, 82, 25.8, '', color=BORDER)
    draw_arrow(ax, 36, 15.0, 36, 11.2, 'Django ORM Queries', label_offset=(9.5, 0), color=AMBER, fontsize=6.8)
    draw_arrow(ax, 73, 15.0, 73, 11.2, 'Events', label_offset=(4.5, 0), color=AMBER, fontsize=6.8)

    save_fig(fig, 'fig_3_2_system_architecture.png')


def _draw_actor(ax, cx, cy, label):
    head = Circle((cx, cy + 3.2), 1.4, facecolor='white', edgecolor=NAVY, lw=1.5, zorder=4)
    ax.add_patch(head)
    ax.plot([cx, cx], [cy + 1.8, cy - 1.2], color=NAVY, lw=1.5, zorder=4)
    ax.plot([cx - 1.8, cx + 1.8], [cy + 0.8, cy + 0.8], color=NAVY, lw=1.5, zorder=4)
    ax.plot([cx, cx - 1.5], [cy - 1.2, cy - 3.6], color=NAVY, lw=1.5, zorder=4)
    ax.plot([cx, cx + 1.5], [cy - 1.2, cy - 3.6], color=NAVY, lw=1.5, zorder=4)
    ax.text(cx, cy - 5.2, label, ha='center', va='top', fontsize=8.5, fontweight='bold', color=NAVY, family='serif')


def _draw_usecase(ax, cx, cy, label, color=LIGHT_BLUE, edge=BLUE):
    from matplotlib.patches import Ellipse
    el = Ellipse((cx, cy), 22, 4.4, facecolor=color, edgecolor=edge, lw=1.2, zorder=3)
    ax.add_patch(el)
    ax.text(cx, cy, label, ha='center', va='center', fontsize=7.6, fontweight='bold', color=NAVY, family='serif', zorder=4)


def fig_4_1_use_case():
    fig, ax = new_canvas((11, 7.4), (0, 100), (0, 70),
                         'Figure 4.1: CrewX System Use Case Diagram (Guest, Registered User & Admin)')

    # System Boundary
    ax.add_patch(FancyBboxPatch((21, 4), 58, 59, boxstyle='round,pad=0.3', facecolor=BG_GRAY, edgecolor=NAVY, lw=1.5, zorder=1))
    ax.text(50, 61.3, '<<System>> CrewX Collaboration Platform', ha='center', va='center', fontsize=9.5, fontweight='bold', color=NAVY, family='serif')

    _draw_actor(ax, 10, 50, 'Guest User')
    _draw_actor(ax, 10, 24, 'Registered User')
    _draw_actor(ax, 90, 36, 'Admin')

    # Guest + Shared Auth Use Cases
    ucs_guest = [
        (36, 55, 'Browse Public Competitions'),
        (36, 48.5, 'View Competition Details'),
        (36, 42, 'Register / Sign In (JWT)'),
    ]
    for cx, cy, lbl in ucs_guest:
        _draw_usecase(ax, cx, cy, lbl, LIGHT_BLUE, BLUE)
        draw_arrow(ax, 12.5, 50, cx - 11, cy, style='-', lw=1.0, color=BLUE)

    # Registered User Use Cases
    ucs_user = [
        (36, 35, 'Manage Skill Profile'),
        (36, 28.5, 'Skill-Based Teammate Match'),
        (36, 22, 'Create / Join Team & Invites'),
        (36, 15.5, 'Team Chat & Kanban Tasks'),
        (36, 9, 'Peer Ratings & View History'),
    ]
    for cx, cy, lbl in ucs_user:
        _draw_usecase(ax, cx, cy, lbl, LIGHT_TEAL, TEAL)
        draw_arrow(ax, 12.5, 24, cx - 11, cy, style='-', lw=1.0, color=TEAL)

    draw_arrow(ax, 12.5, 26, 25, 48.5, style='-', lw=0.9, dashed=True, color=SLATE)
    draw_arrow(ax, 12.5, 26, 25, 42, style='-', lw=0.9, dashed=True, color=SLATE)

    # Admin Use Cases
    ucs_admin = [
        (64, 52, 'Manage Competitions'),
        (64, 44, 'Search / Block Users'),
        (64, 36, 'Moderate Reports & Content'),
        (64, 28, 'Oversee Active Teams'),
        (64, 20, 'View Statistics & Audit Logs'),
    ]
    for cx, cy, lbl in ucs_admin:
        _draw_usecase(ax, cx, cy, lbl, LIGHT_AMBER, AMBER)
        draw_arrow(ax, 87.5, 36, cx + 11, cy, style='-', lw=1.0, color=AMBER)

    _draw_usecase(ax, 64, 10.5, 'Submit Abuse Report', '#fef2f2', '#b91c1c')
    draw_arrow(ax, 47, 15.5, 53, 10.5, '<<extend>>', label_offset=(0, 1.3), dashed=True, style='->', fontsize=6.5)

    save_fig(fig, 'fig_4_1_use_case.png')


def fig_4_2_matching_flowchart():
    fig, ax = new_canvas((10, 7.6), (0, 100), (0, 74),
                         'Figure 4.2: Weighted Skill-Based Teammate Matching Flowchart')

    draw_box(ax, 34, 64.5, 32, 5.2, 'START: Request Recommendations', 'Team ID / User Profile Context', facecolor=LIGHT_TEAL, edgecolor=TEAL, rounded=True)
    draw_box(ax, 31, 55.5, 38, 5.5, 'Fetch Team Vacant Roles & Required Skills', 'Query tbl_Team, tbl_TeamMember, tbl_Skill', facecolor=LIGHT_BLUE, edgecolor=BLUE, rounded=False)
    draw_box(ax, 31, 46.5, 38, 5.5, 'Fetch Active Non-Member Candidates', 'Query tbl_User, tbl_UserSkill, tbl_Rating', facecolor=LIGHT_BLUE, edgecolor=BLUE, rounded=False)
    draw_diamond(ax, 50, 39.5, 34, 7.0, 'Candidate Available &\nQuota Eligible?')
    draw_box(ax, 30, 26.5, 40, 7.2, 'Compute Weighted Synergy Score (0–100)',
             'Skill Match (40%) + Role Fit (25%) + Availability (15%)\n+ Experience Balance (10%) + Crew Reputation (10%)',
             facecolor=LIGHT_PURPLE, edgecolor=PURPLE, rounded=False, sub_fontsize=7)
    draw_box(ax, 32, 16.5, 36, 5.8, 'Generate Human-Readable Match Reasons', 'Attach matched_skills, matched_role & score badge', facecolor=LIGHT_BLUE, edgecolor=BLUE, rounded=False)
    draw_box(ax, 34, 7.0, 32, 5.2, 'END: Return Sorted Top Matches', 'Descending by Synergy Score', facecolor=LIGHT_TEAL, edgecolor=TEAL, rounded=True)
    draw_box(ax, 76, 36.8, 20, 5.4, 'Assign Lower Weight /\nExclude Full Quota', '', facecolor='#fef2f2', edgecolor='#dc2626', fontsize=7.5)

    draw_arrow(ax, 50, 64.5, 50, 61.2)
    draw_arrow(ax, 50, 55.5, 50, 52.2)
    draw_arrow(ax, 50, 46.5, 50, 43.2)
    draw_arrow(ax, 50, 36.0, 50, 33.9, 'Yes', label_offset=(3.2, 0))
    draw_arrow(ax, 67, 39.5, 76, 39.5, 'No', label_offset=(0, 1.5))
    draw_arrow(ax, 86, 36.6, 68, 19.4, 'Optional low rank', label_offset=(4, -2), dashed=True, rad=-0.2)
    draw_arrow(ax, 50, 26.5, 50, 22.5)
    draw_arrow(ax, 50, 16.5, 50, 12.4)

    save_fig(fig, 'fig_4_2_matching_flowchart.png')


def fig_4_3_admin_workflow():
    fig, ax = new_canvas((11, 6.2), (0, 100), (0, 58),
                         'Figure 4.3: Admin Moderation, Competition Operations & Audit Workflow')

    draw_box(ax, 5, 42, 22, 8.5, 'Admin Authentication', 'Verify staff credentials\n& issue Admin JWT', facecolor=LIGHT_AMBER, edgecolor=AMBER)
    draw_box(ax, 36, 42, 26, 8.5, 'Admin Control Dashboard', 'Growth metrics, active squads\n& pending moderation queue', facecolor=LIGHT_BLUE, edgecolor=BLUE)

    draw_box(ax, 6, 21, 20, 10, 'User Management', 'Search users,\ninspect profiles,\nBlock / Unblock account', facecolor=LIGHT_TEAL, edgecolor=TEAL)
    draw_box(ax, 29, 21, 20, 10, 'Competition CRUD', 'Create, edit, update\ndeadlines & quota rules', facecolor=LIGHT_TEAL, edgecolor=TEAL)
    draw_box(ax, 52, 21, 20, 10, 'Report Handling', 'Inspect tbl_Report,\nresolve / warn / dismiss', facecolor='#fef2f2', edgecolor='#dc2626')
    draw_box(ax, 75, 21, 20, 10, 'Team & Analytics', 'Oversee active squads,\nview skill & event stats', facecolor=LIGHT_PURPLE, edgecolor=PURPLE)

    draw_box(ax, 26, 4.5, 48, 8.5, 'Immutable Audit Log & System Security Persistence', 'Record actor ID, action timestamp, target record in audit log & MySQL DB', facecolor='#f1f5f9', edgecolor=NAVY)

    draw_arrow(ax, 27.3, 46.2, 35.7, 46.2, 'Valid Role')
    draw_arrow(ax, 40, 41.8, 16, 31.3)
    draw_arrow(ax, 46, 41.8, 39, 31.3)
    draw_arrow(ax, 53, 41.8, 62, 31.3)
    draw_arrow(ax, 60, 41.8, 85, 31.3)

    for bx in [16, 39, 62, 85]:
        draw_arrow(ax, bx, 20.8, bx * 0.4 + 30, 13.3, 'Audit Entry', label_offset=(0, 0.8), fontsize=6.5)

    save_fig(fig, 'fig_4_3_admin_workflow.png')


if __name__ == '__main__':
    fig_1_1_problem_ecosystem()
    fig_3_1_gantt_schedule()
    fig_3_2_system_architecture()
    fig_4_1_use_case()
    fig_4_2_matching_flowchart()
    fig_4_3_admin_workflow()
    print('Diagrams A generated successfully.')
