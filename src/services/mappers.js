/**
 * Service-layer response mappers that normalize Django REST Framework payloads
 * into the shapes expected by existing CrewX UI components.
 */

export function unwrapPaginated(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

export function mapSkillFromApi(s) {
  if (!s) return null;
  if (typeof s === 'string') {
    return { name: s, proficiency: 'Intermediate', years: 1 };
  }
  return {
    id: s.id,
    userSkillId: s.user_skill_id ?? s.id,
    name: s.name,
    category: s.category || 'General',
    proficiency: s.proficiency || s.proficiency_label || 'Intermediate',
    proficiencyNumeric: s.proficiencyNumeric ?? 3,
    years: s.years ?? 1,
  };
}

export function mapUserFromApi(u) {
  if (!u) return null;
  const rawSkills = Array.isArray(u.skills) ? u.skills.map(mapSkillFromApi).filter(Boolean) : [];
  return {
    id: u.id,
    email: u.email,
    name: u.name || u.full_name || 'Developer',
    full_name: u.full_name || u.name || 'Developer',
    handle: u.handle || '',
    gender: u.gender || '',
    role: u.role || u.role_title || 'Engineer',
    role_title: u.role_title || u.role || 'Engineer',
    preferredRole: u.preferredRole || u.role || u.role_title || '',
    university: u.university || '',
    university_id: u.university_id || '',
    location: u.location || 'India',
    bio: u.bio || '',
    github: u.github || (u.github_username ? `https://github.com/${u.github_username}` : ''),
    github_username: u.github_username || '',
    linkedin: u.linkedin || '',
    experience_level: u.experience_level || 'intermediate',
    experienceYears: u.experienceYears ?? 2,
    is_available: u.is_available ?? u.availability === 'Looking for Squad',
    availability: u.availability || (u.is_available ? 'Looking for Squad' : 'In Active Squad'),
    skills: rawSkills,
    reliabilityScore: u.reliabilityScore ?? 95,
    hackathonsJoined: u.hackathonsJoined ?? 0,
    winsCount: u.winsCount ?? 0,
    traits: u.traits || { technical: 90, collaboration: 90, delivery: 95, communication: 90 },
    avatarSeed: u.avatarSeed || u.name || u.full_name || 'CrewX',
    avatarSkin: u.avatarSkin || '#f1c27d',
    avatarHair: u.avatarHair || '#1a1a1a',
    accentColor: u.accentColor || '#f59e0b',
    synergy: u.synergy || undefined,
    created_at: u.created_at,
  };
}

export function mapCompetitionFromApi(c) {
  if (!c) return null;
  return {
    id: c.id || c.slug,
    numericId: c.numeric_id,
    slug: c.slug || c.id,
    title: c.title,
    organizer: c.organizer,
    category: c.category,
    teamSize: c.teamSize || `${c.team_size_min}-${c.team_size_max} Members`,
    quotaRule: c.quotaRule || '',
    quotaFemaleRequired: Boolean(c.quotaFemaleRequired),
    minMembers: c.minMembers ?? c.team_size_min ?? 2,
    maxMembers: c.maxMembers ?? c.team_size_max ?? 4,
    deadline: c.deadline || c.registration_deadline,
    startDate: c.start_date,
    endDate: c.end_date,
    prizePool: c.prizePool || c.prize || '',
    websiteUrl: c.website_url || '',
    status: c.status || 'Open',
    mode: c.mode || 'hybrid',
    location: c.location || '',
    description: c.description || '',
    tags: Array.isArray(c.tags) ? c.tags : [],
    accent: c.accent || '#2563eb',
    featured: Boolean(c.featured),
    activeTeamsCount: c.activeTeamsCount ?? 0,
    openPositionsCount: c.openPositionsCount ?? 0,
  };
}

export function mapTeamMemberFromApi(m) {
  if (!m) return null;
  const userId = m.user_id ?? m.id;
  return {
    id: userId,
    memberId: m.id,
    user_id: userId,
    name: m.name || 'Teammate',
    email: m.email || '',
    role: m.role || 'Member',
    gender: m.gender || '',
    isCaptain: Boolean(m.isCaptain),
    joined_at: m.joined_at,
  };
}

export function mapTeamFromApi(t) {
  if (!t) return null;
  return {
    id: t.id,
    name: t.name,
    description: t.description || t.tagline || '',
    tagline: t.tagline || t.description || '',
    competition: t.competition,
    competitionId: t.competitionId || t.competition_slug || '',
    competitionTitle: t.competitionTitle || '',
    leader: t.leader,
    captainId: t.captainId ?? t.leader,
    captainName: t.captainName || '',
    avatarSeed: t.avatarSeed || t.name,
    accent: t.accent || '#2563eb',
    joinPolicy: t.joinPolicy || t.join_policy || 'Request to Join',
    join_policy: t.join_policy || 'request',
    status: t.status || 'forming',
    tags: Array.isArray(t.tags) ? t.tags : [],
    membersCount: t.membersCount ?? 0,
    maxMembers: t.maxMembers ?? 4,
    femaleQuotaMet: Boolean(t.femaleQuotaMet),
    quotaRule: t.quotaRule || '',
    quotaProgress: t.quotaProgress || null,
    sprintProgress: t.sprintProgress ?? 10,
    vacantRoles: Array.isArray(t.vacantRoles) ? t.vacantRoles : [],
    requiredSkills: Array.isArray(t.requiredSkills) ? t.requiredSkills : [],
    roles: Array.isArray(t.roles) ? t.roles : [],
    members: Array.isArray(t.members) ? t.members.map(mapTeamMemberFromApi) : [],
    created_at: t.created_at,
  };
}

export function mapTaskFromApi(t) {
  if (!t) return null;
  const normalizedStatus =
    t.frontendStatus || (t.status === 'in_progress' ? 'in-progress' : t.status || 'todo');
  return {
    id: t.id,
    team: t.team ?? t.teamId,
    teamId: t.teamId ?? t.team,
    squadName: t.squadName || '',
    title: t.title,
    description: t.description || '',
    status: normalizedStatus,
    backendStatus: t.status,
    priority: t.priorityDisplay || t.priority || 'Medium',
    rawPriority: t.priority || 'medium',
    assignee: t.assigneeName || t.assignee || 'Unassigned',
    assigneeId: t.assigneeId ?? t.assignee ?? null,
    assigneeName: t.assigneeName || '',
    deadline: t.deadline || '',
    completed_at: t.completed_at,
    order: t.order ?? 0,
    tags: Array.isArray(t.tags) ? t.tags : [],
  };
}

export function mapNotificationFromApi(n) {
  if (!n) return null;
  return {
    id: n.id,
    type: n.type || 'system',
    title: n.title,
    body: n.body || n.message || '',
    message: n.message || n.body || '',
    data: n.data || {},
    teamId: n.data?.team_id,
    teamName: n.data?.team_name,
    requestId: n.data?.request_id,
    taskId: n.data?.task_id,
    read: Boolean(n.read ?? n.is_read),
    is_read: Boolean(n.is_read ?? n.read),
    actionable: Boolean(n.actionable),
    accent: n.accent || '#ff4500',
    timestamp: n.timestamp || 'Just now',
    created_at: n.created_at,
  };
}

export function mapMessageFromApi(m) {
  if (!m) return null;
  return {
    id: m.id,
    teamId: m.teamId ?? m.team,
    senderId: m.senderId ?? m.sender,
    senderName: m.senderName || 'Teammate',
    text: m.text || m.content || '',
    content: m.content || m.text || '',
    isNudge: Boolean(m.isNudge ?? m.is_nudge),
    timestamp: m.timestamp || '',
    created_at: m.created_at,
  };
}

export function mapTeamRequestFromApi(r) {
  if (!r) return null;
  return {
    id: r.id,
    requestType: r.request_type,
    teamId: r.team,
    teamName: r.team_name,
    fromUserId: r.from_user,
    fromUserName: r.from_user_name,
    toUserId: r.to_user,
    toUserName: r.to_user_name,
    roleId: r.role,
    appliedRole: r.role_title || 'Member',
    note: r.message || '',
    status: r.status,
    createdAt: r.created_at,
  };
}

