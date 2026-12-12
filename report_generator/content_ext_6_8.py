"""Genuine deep-dive technical sections expanding Chapters 6–8."""
from document_schema import DocBuilder


def expand_ch6_normalization_and_api(b: DocBuilder):
    b.sec4('Relational Normalization Verification (1NF to 3NF) & Indexing Strategy')
    b.paras(
        'Prior to generating Django migrations for MySQL 8, every table in the Data Dictionary underwent formal '
        'normalization verification to eliminate insertion, update, and deletion anomalies:'
    )
    b.table(
        'Table 6.16: Database Normalization Verification Proof (1NF -> 2NF -> 3NF)',
        ['Normal Form', 'Formal Integrity Criterion', 'How CrewX Database Satisfies Criterion'],
        [
            ['First Normal Form (1NF)', 'Every column contains atomic values with no repeating attribute groups.',
             'User skills are never stored as comma-separated strings in `tbl_User`; instead, `tbl_UserSkill` records one atomic row per `(user_id, skill_id)`. Team members & vacant roles use dedicated rows.'],
            ['Second Normal Form (2NF)', 'In 1NF and every non-key attribute is fully functionally dependent on the entire primary key.',
             'Junction tables (`tbl_UserSkill`, `tbl_TeamMember`, `tbl_Rating`) depend on single surrogate PKs plus composite unique constraints; attributes like `proficiency` depend strictly on both `user` and `skill`.'],
            ['Third Normal Form (3NF)', 'In 2NF with zero transitive dependencies between non-key attributes.',
             'Skill `category` resides cleanly inside `tbl_Skill` (not duplicated inside `tbl_UserSkill`); competition `organizer` and `quota_rules` live cleanly inside `tbl_Competition` (referenced via `competition_id` in `tbl_Team`).'],
        ],
        col_widths_pct=[20, 32, 48]
    )

    b.table(
        'Table 6.17: MySQL 8 Indexing Strategy for High-Frequency Queries',
        ['Target Table', 'Indexed Column(s)', 'Query Workload Accelerated'],
        [
            ['`tbl_User`', '`email` (Unique), `(is_available, experience_level)`, `(role_title, gender)`', 'Fast JWT email lookup & filtered Teammate Discovery queries.'],
            ['`tbl_Competition`', '`slug` (Unique), `(category, registration_deadline)`, `(team_size_min, max)`', 'Browse Competitions search, deadline sorting & team-size filtering.'],
            ['`tbl_Team`', '`(competition_id, status)`, `(join_policy, status)`', 'Competition-scoped squad listing & open-squad filtering.'],
            ['`tbl_JoinRequest`', '`(team_id, status)`, `(to_user_id, status)`', 'Leader incoming request inbox & candidate invite queue.'],
            ['`tbl_Task`', '`(team_id, status, order)`, `(assignee_id, status)`, `deadline`', 'Kanban board column rendering, drag-drop reordering & 24h alerts.'],
            ['`tbl_Message`', '`(team_id, created_at)`', 'Paginated chat history hydration upon WebSocket connect.'],
            ['`tbl_Notification`', '`(user_id, is_read, created_at)`, `(user_id, type)`', 'Unread badge counting and categorized notification inbox tabs.'],
        ],
        col_widths_pct=[18, 34, 48]
    )

    b.sec4('Complete RESTful API & WebSocket Endpoint Reference')
    b.table(
        'Table 6.18: CrewX Versioned REST API (`/api/v1/`) & WebSocket (`/ws/`) Reference',
        ['Domain Group', 'HTTP / Protocol', 'Endpoint Path', 'Permission', 'Operation Purpose'],
        [
            ['Auth', 'POST', '`/api/v1/auth/register/`', 'AllowAny', 'Create user + up to 5 skills; return JWT pair'],
            ['Auth', 'POST', '`/api/v1/auth/login/`', 'AllowAny', 'Authenticate email/password; return JWT + user'],
            ['Auth', 'POST', '`/api/v1/auth/refresh/`', 'AllowAny', 'Rotate refresh token & issue fresh access JWT'],
            ['Auth', 'POST', '`/api/v1/auth/logout/`', 'Authenticated', 'Blacklist active refresh token'],
            ['Auth', 'GET / PATCH', '`/api/v1/auth/me/`', 'Authenticated', 'Fetch or update authenticated user profile'],
            ['Skills', 'GET / POST / DEL', '`/api/v1/users/me/skills/`', 'Authenticated', 'Manage personal skill tags (max 5 enforced)'],
            ['Availability', 'PATCH', '`/api/v1/users/me/availability/`', 'Authenticated', 'Toggle `is_available` status cleanly'],
            ['Users', 'GET', '`/api/v1/users/`, `/users/{id}/`', 'AllowAny', 'Search/filter active builders & inspect profiles'],
            ['Competitions', 'GET', '`/api/v1/competitions/`, `/{id}/teams/`', 'AllowAny', 'List, filter, search & fetch squads for event'],
            ['Teams', 'CRUD / GET', '`/api/v1/teams/`, `/teams/mine/`', 'Mixed / Auth', 'Create/manage squads & list user memberships'],
            ['Teams', 'POST / DELETE', '`/teams/{id}/invite/`, `/join/`, `/members/{m}/`', 'Auth / Leader', 'Send invites, apply to join, leave or remove'],
            ['Requests', 'GET / POST', '`/api/v1/requests/{id}/accept/`, `/decline/`', 'Auth / Leader', 'Accept/decline atomically with quota verification'],
            ['Matching', 'GET', '`/api/v1/teams/{id}/recommendations/`', 'AllowAny', 'Return candidates sorted by Synergy Score'],
            ['Dashboard', 'GET', '`/api/v1/dashboard/`', 'Authenticated', 'Return KPI summary, squads, sprint tasks & matches'],
            ['Tasks', 'CRUD / PATCH', '`/teams/{id}/tasks/`, `/tasks/{id}/move/`', 'Team Member', 'Kanban task management & status/order moves'],
            ['Chat', 'GET / POST / WS', '`/teams/{id}/messages/` & `ws/chat/{id}/`', 'Team Member', 'Paginated history & live WebSocket room'],
            ['Notifications', 'GET / POST', '`/notifications/`, `/{id}/accept/`, `/mark-all-read/`', 'Authenticated', 'Categorized alert feed & inline invite actions'],
            ['Reputation', 'GET / POST', '`/users/{id}/reputation/`, `/ratings/`', 'AllowAny / Member', 'Fetch Crew Score & submit 5-trait peer evaluation'],
            ['Portfolio', 'GET', '`/users/me/history/`, `/portfolio.pdf`', 'Authenticated', 'Participation stats + ReportLab one-page PDF'],
            ['Contact & Docs', 'POST / GET', '`/contact/`, `/health/`, `/api/docs/`', 'AllowAny', 'Submit contact dispatch & browse Swagger UI'],
        ],
        col_widths_pct=[13, 14, 30, 14, 29]
    )


def expand_ch7_extra_source(b: DocBuilder):
    b.sec4('7.7 Django Views, Serializers & Team Quota APIs')
    b.p(
        'The view layer delegates business rules to services while enforcing DRF permissions, queryset prefetching '
        'to eliminate N+1 database queries, and OpenAPI schema generation.'
    )
    b.code(
        'Listing 7.11: Competition Filtering & Team Roster Permission Guard (competitions/views.py & teams/views.py)',
        'python',
        '''class CompetitionViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = CompetitionSerializer
    filterset_class = CompetitionFilterSet
    search_fields = ['title', 'organizer', 'description', 'category', 'location']
    ordering = ['registration_deadline']

    def get_queryset(self):
        return Competition.objects.annotate(
            teams_count=Count('teams', distinct=True),
            open_roles_count=Count('teams__roles', filter=Q(teams__roles__filled_by__isnull=True), distinct=True),
        )


class TeamViewSet(viewsets.ModelViewSet):
    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [AllowAny()]
        if self.action in ('update', 'partial_update', 'destroy'):
            return [IsAuthenticated(), IsTeamLeaderOrReadOnly()]
        if self.action == 'roster':
            return [IsAuthenticated(), IsTeamMember()]
        return [IsAuthenticated()]

    @action(detail=True, methods=['post'], url_path='invite', permission_classes=[IsAuthenticated])
    def invite(self, request, pk=None):
        team = self.get_object()
        serializer = TeamInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        to_user = get_object_or_404(User, pk=serializer.validated_data.get('user_id') or serializer.validated_data.get('memberId'))
        req = send_team_invite(
            team=team, leader=request.user, to_user=to_user,
            role_title=serializer.validated_data.get('role', ''),
            message=serializer.validated_data.get('message', ''),
        )
        return Response(TeamRequestSerializer(req).data, status=status.HTTP_201_CREATED)'''
    )

    b.sec4('7.8 Automated Task Deadline Reminder Command & Dashboard Aggregation')
    b.code(
        'Listing 7.12: Deadline Alert Command & Mission Control Dashboard View (core/views.py)',
        'python',
        '''class Command(BaseCommand):
    help = 'Send notifications for incomplete tasks whose deadline falls within the next 24 hours.'

    def handle(self, *args, **options):
        today = timezone.localdate()
        tomorrow = today + timedelta(days=1)
        tasks = Task.objects.filter(
            deadline__gte=today, deadline__lte=tomorrow, assignee__isnull=False
        ).exclude(status=Task.Status.DONE).select_related('assignee', 'team')

        sent = 0
        for task in tasks:
            if create_deadline_notification_if_missing(task):
                sent += 1
        self.stdout.write(self.style.SUCCESS(f'Sent {sent} task deadline reminder(s).'))


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        squads = Team.objects.filter(members__user=user).select_related('competition', 'leader').distinct()
        squad_ids = [s.id for s in squads]
        task_qs = Task.objects.filter(team_id__in=squad_ids).select_related('team', 'assignee')
        counts = task_qs.aggregate(
            pending=Count('id', filter=~Q(status='done')),
            in_progress=Count('id', filter=Q(status='in_progress')),
            completed=Count('id', filter=Q(status='done')),
        )
        rep = ReputationScore.objects.filter(user=user).first()
        top_matches = recommend_teammates(squads.first())[:3] if squads.exists() else []
        return Response({
            'summary': {
                'activeSquads': squads.count(),
                'pendingTasks': counts['pending'] or 0,
                'inProgressTasks': counts['in_progress'] or 0,
                'completedTasks': counts['completed'] or 0,
                'talentPoolCount': User.objects.filter(is_active=True).count(),
                'reliabilityScore': round(rep.delivery_reliability) if rep else 95,
                'overallScore': round(rep.overall_score) if rep else 90,
            },
            'activeSquads': TeamListSerializer(squads, many=True, context={'request': request}).data,
            'topMatches': top_matches,
            'sprintTasks': TaskSerializer(task_qs[:10], many=True).data,
        })'''
    )

    b.sec4('7.9 Frontend Zustand Store & Service Mappers')
    b.code(
        'Listing 7.13: Zustand Team & Collaboration Store (src/store/teamStore.js)',
        'javascript',
        '''export const useTeamStore = create((set, get) => ({
  squads: [],
  activeSquad: null,
  competitions: [],
  teammates: [],
  tasks: [],
  requests: [],

  fetchSquads: async () => {
    const data = getAccessToken() ? await teamService.getMySquads() : await teamService.getSquads();
    const prevId = get().activeSquad?.id;
    set({ squads: data, activeSquad: data.find((s) => s.id === prevId) || data[0] || null });
    return data;
  },

  acceptRequest: async (requestId) => {
    const member = await teamService.acceptRequest(requestId);
    await Promise.all([get().fetchSquads(), get().fetchRequests()]);
    return member;
  },

  updateTaskStatus: async (taskId, newStatus, order = null) => {
    const moved = await taskService.moveTask(taskId, newStatus, order);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? moved : t)),
    }));
    return moved;
  },
}));'''
    )

    b.sec4('7.10 Representative MySQL 8 DDL Schema Script')
    b.p(
        'Listing 7.14 documents the core MySQL 8 Data Definition Language (DDL) schema matching Chapter 6’s relational '
        'specification (`utf8mb4` encoding, foreign keys, and composite uniqueness checks).'
    )
    b.code(
        'Listing 7.14: Representative MySQL 8 DDL for Key Entities (tbl_User, tbl_Team, tbl_JoinRequest, tbl_Report)',
        'sql',
        '''CREATE TABLE tbl_User (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password VARCHAR(128) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role_title VARCHAR(120) NOT NULL DEFAULT 'Full Stack Engineer',
    university VARCHAR(180) NOT NULL DEFAULT '',
    gender VARCHAR(24) NOT NULL DEFAULT '',
    experience_level VARCHAR(20) NOT NULL DEFAULT 'intermediate',
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_staff BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tbl_Team (
    team_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    competition_id BIGINT NOT NULL,
    leader_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    join_policy VARCHAR(20) NOT NULL DEFAULT 'request',
    status VARCHAR(20) NOT NULL DEFAULT 'forming',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_team_comp FOREIGN KEY (competition_id) REFERENCES tbl_Competition(competition_id) ON DELETE CASCADE,
    CONSTRAINT fk_team_leader FOREIGN KEY (leader_id) REFERENCES tbl_User(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tbl_Report (
    report_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    target_user_id BIGINT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'open',
    resolved_by_id BIGINT NULL,
    admin_notes TEXT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_rep_reporter FOREIGN KEY (reporter_id) REFERENCES tbl_User(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_rep_target FOREIGN KEY (target_user_id) REFERENCES tbl_User(user_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;'''
    )


def expand_ch8_mitigations(b: DocBuilder):
    b.sec4('Limitation Mitigation Matrix & Production Deployment Readiness')
    b.table(
        'Table 8.1: Architectural Mitigations for Identified System Limitations',
        ['Current Limitation', 'Operational Risk', 'Planned Engineering Mitigation'],
        [
            ['Self-reported skill proficiencies', 'Inflated match scores from inaccurate claims',
             'Cross-check GitHub API repository languages & weight peer technical_skill ratings more heavily over time.'],
            ['Manual competition upkeep', 'Outdated registration deadlines',
             'Add scheduled scraper/webhook connectors with organizer verification badges and community flag buttons.'],
            ['Cold-start reputation gap', 'New users lack delivery track records',
             'Weight initial skill/role complementarity higher and display explicit "New Builder — 0 Sprints" neutral tags.'],
            ['Exact token matching limits', 'Missed synonymous stack matches (e.g., NLP vs Transformers)',
             'Adopt lightweight sentence-transformer cosine similarity alongside exact skill taxonomy aliases.'],
            ['Single-node WebSocket state', 'In-memory channel layer limits multi-worker scaling',
             'Enable `USE_REDIS_CHANNELS=True` with Redis Cluster behind Nginx + Daphne ASGI workers in production.'],
            ['Online-only sprint tools', 'Brief disconnects at crowded hackathon venues',
             'Implement React PWA service workers with IndexedDB draft queueing and optimistic sync on reconnect.'],
        ],
        col_widths_pct=[24, 26, 50]
    )
