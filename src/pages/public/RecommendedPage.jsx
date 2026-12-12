import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  MemberCard,
  Avatar,
  LoadingBar,
} from '../../components/retro';
import { Button, Modal, EmptyState } from '../../components/common';
import { matchingService } from '../../services/matchingService';
import { useAuthStore } from '../../store/authStore';
import { useTeamStore } from '../../store/teamStore';
import { useNotificationStore } from '../../store/notificationStore';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Users,
  Award,
  Search,
  Filter,
  ArrowRight,
  Send,
  LogIn,
  Layers,
  HelpCircle,
  TrendingUp,
  Cpu,
  ChevronRight,
} from 'lucide-react';

/**
 * RecommendedPage Component
 * Palette: Gold (#eab308) and Fuchsia (#c026d3)
 * Algorithmic Synergy Engine, "Why this match" breakdown, squad selector,
 * synergy % rings, and recruitment flow.
 */
export default function RecommendedPage() {
  const { user, isAuthenticated, isGuest } = useAuthStore();
  const { squads, allTeams, fetchSquads, fetchAllTeams, competitions, fetchCompetitions, inviteMember } = useTeamStore();
  const { addNotification } = useNotificationStore();

  const selectableSquads = squads.length > 0 ? squads : allTeams;

  // Selected Target Squad
  const [selectedSquadId, setSelectedSquadId] = useState('');
  const [evaluatedCandidates, setEvaluatedCandidates] = useState([]);

  useEffect(() => {
    fetchAllTeams();
    if (competitions.length === 0) {
      fetchCompetitions();
    }
    if (isAuthenticated && squads.length === 0) {
      fetchSquads();
    }
  }, [fetchAllTeams, fetchCompetitions, fetchSquads, competitions.length, squads.length, isAuthenticated]);

  useEffect(() => {
    if (!selectedSquadId && selectableSquads.length > 0) {
      setSelectedSquadId(String(selectableSquads[0].id));
    }
  }, [selectableSquads, selectedSquadId]);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [minSynergy, setMinSynergy] = useState(0); // 0, 70, 80, 90
  const [vacantRoleOnly, setVacantRoleOnly] = useState(false);
  const [femaleQuotaOnly, setFemaleQuotaOnly] = useState(false);

  // Invite Modal State
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedSynergy, setSelectedSynergy] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [invitedUserIds, setInvitedUserIds] = useState(new Set());
  const [inviteSuccessToast, setInviteSuccessToast] = useState(null);

  // Profile Detail Modal State
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [detailCandidate, setDetailCandidate] = useState(null);

  // Active Squad
  const activeSquad = useMemo(() => {
    return (
      selectableSquads.find((t) => String(t.id) === String(selectedSquadId)) ||
      selectableSquads[0] || {
        id: null,
        name: 'Loading Squad...',
        competitionId: '',
        competitionTitle: '',
        membersCount: 0,
        maxMembers: 6,
        femaleQuotaMet: false,
        vacantRoles: [],
        requiredSkills: [],
        members: [],
      }
    );
  }, [selectableSquads, selectedSquadId]);

  // Target competition for squad quota checks
  const targetCompetition = useMemo(() => {
    return (
      competitions.find((c) => c.id === activeSquad.competitionId) ||
      competitions[0] || { quotaFemaleRequired: false }
    );
  }, [competitions, activeSquad.competitionId]);

  // Check if target squad requires female member quota (SIH requirement)
  const squadNeedsFemaleQuota = useMemo(() => {
    const isSIH = activeSquad.competitionId === 'sih-2026' || targetCompetition.quotaFemaleRequired;
    if (!isSIH) return false;
    return !activeSquad.femaleQuotaMet;
  }, [activeSquad, targetCompetition]);

  // Load real algorithmic recommendations from backend matching engine
  useEffect(() => {
    if (!activeSquad?.id) return;
    let active = true;
    matchingService
      .getTeamRecommendations(activeSquad.id)
      .then((items) => {
        if (!active) return;
        setEvaluatedCandidates(
          items.map((candidate) => ({
            user: candidate,
            synergy: candidate.synergy || {
              score: 75,
              label: 'SYNERGY FIT',
              complementarySkills: [],
              reasons: [],
              breakdown: { roleFit: 0, complementarity: 0 },
            },
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [activeSquad?.id]);

  // Filtered Candidates
  const filteredCandidates = useMemo(() => {
    let list = [...evaluatedCandidates];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(({ user: u }) => {
        const skillsStr = u.skills
          ? u.skills.map((s) => (typeof s === 'string' ? s : s.name)).join(' ').toLowerCase()
          : '';
        return (
          u.name.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q) ||
          skillsStr.includes(q)
        );
      });
    }

    // Min Synergy Threshold filter
    if (minSynergy > 0) {
      list = list.filter(({ synergy }) => synergy.score >= minSynergy);
    }

    // Vacant role fit only
    if (vacantRoleOnly) {
      list = list.filter(({ synergy }) => synergy.breakdown.roleFit > 0);
    }

    // SIH female quota only
    if (femaleQuotaOnly) {
      list = list.filter(({ user: u }) => u.gender === 'female');
    }

    return list;
  }, [evaluatedCandidates, searchQuery, minSynergy, vacantRoleOnly, femaleQuotaOnly]);

  // Top #1 Spotlight Match
  const topMatch = evaluatedCandidates[0];

  // Initiate Invite
  const handleInviteInitiate = (candidate) => {
    if (isGuest || !isAuthenticated) return;
    const match = evaluatedCandidates.find((c) => c.user.id === candidate.id);
    setSelectedCandidate(candidate);
    setSelectedSynergy(match?.synergy);
    setTargetRole(activeSquad.vacantRoles?.[0] || candidate.preferredRole || candidate.role);
    setInviteMessage(
      `Hey ${candidate.name}, CrewX Synergy Engine calculated a ${match?.synergy?.score || 95}% match between your stack and ${activeSquad.name} for ${activeSquad.competitionTitle}. Would love to have you on our roster!`
    );
    setInviteModalOpen(true);
  };

  // Submit Squad Invitation
  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!selectedCandidate || !activeSquad?.id) return;

    try {
      await inviteMember(activeSquad.id, selectedCandidate, targetRole, inviteMessage);
      setInvitedUserIds((prev) => new Set([...prev, selectedCandidate.id]));

      addNotification({
        type: 'invite_sent',
        title: 'Synergy Squad Invitation Sent',
        message: `Dispatched invitation to ${selectedCandidate.name} (${selectedSynergy?.score || 95}% Match) for ${activeSquad.name}.`,
        priority: 'high',
      });

      setInviteSuccessToast(`Invitation sent to ${selectedCandidate.name}!`);
      setTimeout(() => setInviteSuccessToast(null), 4000);
      setInviteModalOpen(false);
    } catch (err) {
      setInviteSuccessToast(err.message || 'Could not send invitation.');
      setTimeout(() => setInviteSuccessToast(null), 4000);
    }
  };

  return (
    <div
      data-theme="recommended"
      className="min-h-screen bg-surface-dark text-neutral-100 px-2 py-4 sm:p-4 md:p-8 font-sans transition-colors duration-200 overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto space-y-6 min-w-0">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <Link to="/teammates" className="text-slate-300 hover:text-white">
              Teammates
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Synergy Recommendations
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#eab308] text-black font-bold">
            THEME: GOLD & FUCHSIA
          </Badge>
        </div>

        {/* Success Toast */}
        {inviteSuccessToast && (
          <div
            role="status"
            className="p-3 bg-emerald-950 border-3 border-emerald-500 text-emerald-200 font-pixel text-xs shadow-retro flex items-center justify-between animate-fade-in"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{inviteSuccessToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setInviteSuccessToast(null)}
              className="text-emerald-400 font-mono text-xs px-2 hover:bg-emerald-900"
            >
              ✕
            </button>
          </div>
        )}

        {/* Guest Banner */}
        {isGuest && (
          <div className="p-4 bg-surface-card border-3 border-black shadow-retro flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-300 flex-shrink-0">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h4 className="font-pixel text-sm text-white">
                  Synergy Recommendation Engine • Guest Observer Mode
                </h4>
                <p className="text-base text-slate-300 font-sans prose-measure mt-0.5">
                  Exploring algorithmic cross-stack compatibility. Sign in to send invitations with guaranteed roster synergy.
                </p>
              </div>
            </div>

            <Link to="/login" className="flex-shrink-0">
              <Button variant="retro" size="sm" icon={<LogIn className="w-3.5 h-3.5" />}>
                Sign In to Invite
              </Button>
            </Link>
          </div>
        )}

        {/* ==============================================================
            1. RECRUITING SQUAD CONTEXT SELECTOR & SQUAD STATUS CARD
           ============================================================== */}
        <div className="bg-surface-card border-3 border-black p-4 md:p-6 shadow-retro space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b-2 border-black">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Sticker size="sm" color="#eab308" textColor="#000000" tilt={-2} sparkle>
                  SYNERGY MATRIX
                </Sticker>
                <h2 className="font-pixel text-lg md:text-xl text-white">
                  Recruiting for Squad:
                </h2>
              </div>
              <p className="text-base text-slate-300 font-sans prose-measure mt-1.5">
                Recommendations algorithmically scored by role gaps, skill complementarity, and quota requirements.
              </p>
            </div>

            {/* Target Squad Selector Dropdown */}
            <div className="w-full md:w-auto min-w-0">
              <label className="font-sans font-bold text-xs text-slate-300 block mb-1">
                ACTIVE SQUAD SELECTOR:
              </label>
              <select
                value={selectedSquadId}
                onChange={(e) => setSelectedSquadId(e.target.value)}
                className="w-full max-w-full md:max-w-md bg-surface-sunken border-2 border-black px-3 py-2 text-sm font-sans text-white focus:outline-none focus:border-amber-400 cursor-pointer font-semibold truncate"
              >
                {selectableSquads.map((squad) => (
                  <option key={squad.id} value={squad.id}>
                    {squad.name} ({squad.competitionTitle} • {squad.membersCount}/{squad.maxMembers})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Target Squad Dossier Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-surface-sunken p-4 border-2 border-black font-sans text-sm">
            {/* Squad Roster Status */}
            <div className="space-y-1">
              <span className="font-sans font-bold text-xs text-slate-300 block">SQUAD ROSTER</span>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-xl text-white">
                  {activeSquad.membersCount}/{activeSquad.maxMembers}
                </span>
                <Badge variant={activeSquad.membersCount >= activeSquad.maxMembers ? 'neutral' : 'success'} size="sm">
                  {activeSquad.membersCount >= activeSquad.maxMembers ? 'Full' : `${activeSquad.maxMembers - activeSquad.membersCount} Open`}
                </Badge>
              </div>
              <p className="text-xs text-slate-300">{activeSquad.competitionTitle}</p>
            </div>

            {/* Vacant Roles Needed */}
            <div className="space-y-1">
              <span className="font-sans font-bold text-xs text-amber-300 block">PRIORITY VACANCIES (+25%)</span>
              <div className="flex flex-wrap gap-1.5">
                {activeSquad.vacantRoles?.length > 0 ? (
                  activeSquad.vacantRoles.map((role) => (
                    <span
                      key={role}
                      className="text-xs bg-amber-950/80 border border-amber-400 text-amber-200 px-2 py-0.5 font-semibold"
                    >
                      {role}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-300 text-xs">No vacant roles listed</span>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="space-y-1">
              <span className="font-sans font-bold text-xs text-sky-300 block">TARGET SKILL GAPS (+20%)</span>
              <div className="flex flex-wrap gap-1.5">
                {activeSquad.requiredSkills?.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs bg-sky-950/80 border border-sky-400 text-sky-200 px-2 py-0.5"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Regulatory Quota */}
            <div className="space-y-1">
              <span className="font-sans font-bold text-xs text-pink-300 block">REGULATORY QUOTA</span>
              <div className="flex items-center gap-1.5">
                {activeSquad.femaleQuotaMet ? (
                  <span className="text-emerald-300 flex items-center gap-1 text-sm font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    SIH ♀ Quota Met
                  </span>
                ) : (
                  <span className="text-pink-300 flex items-center gap-1 text-sm font-bold animate-pulse">
                    ⚠️ Female Teammate Needed
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-300 block">{activeSquad.quotaRule}</span>
            </div>
          </div>
        </div>

        {/* ==============================================================
            2. TOP RECOMMENDED SPOTLIGHT BANNER ("WHY THIS MATCH")
           ============================================================== */}
        {topMatch && (
          <div className="relative p-5 bg-gradient-to-r from-amber-950/60 via-surface-card to-purple-950/60 backdrop-blur-sm border-3 border-amber-400 shadow-retro-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-amber-400 border border-black inline-block animate-ping" />
                <h3 className="font-pixel text-sm text-amber-300 font-bold tracking-wide">
                  ★ TOP ALGORITHMIC MATCH SPOTLIGHT
                </h3>
              </div>
              <Badge variant="accent" size="sm" className="bg-amber-400 text-black font-bold">
                SYNERGY SCORE: {topMatch.synergy.score}% [OPTIMAL]
              </Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              {/* Left Column: Candidate Dossier */}
              <div className="flex items-center gap-4">
                <div className="relative p-1 bg-surface-sunken border-3 border-amber-400 shadow-retro-sm">
                  <Avatar name={topMatch.user.name} size={68} sparkles />
                  <span className="absolute -top-2 -right-2 text-sm">👑</span>
                </div>
                <div>
                  <h4 className="font-pixel text-base text-white">{topMatch.user.name}</h4>
                  <p className="font-sans text-sm text-sky-300 font-semibold">{topMatch.user.role}</p>
                  <p className="font-sans text-xs text-slate-300">{topMatch.user.university}</p>
                  <div className="flex items-center gap-2.5 mt-1.5">
                    <span className="text-xs text-emerald-300 font-sans font-bold">
                      {topMatch.user.reliabilityScore}% Reliability
                    </span>
                    <span className="text-xs text-amber-300 font-sans font-semibold">
                      {topMatch.user.winsCount} Wins 🏆
                    </span>
                  </div>
                </div>
              </div>

              {/* Center Column: Detailed "Why this match" Section */}
              <div className="p-3.5 bg-surface-sunken border-2 border-black space-y-2.5 font-sans text-sm select-text">
                <div className="flex items-center justify-between font-bold text-xs text-amber-300">
                  <span>WHY THIS MATCH: COMPATIBILITY ENGINE</span>
                  <span>{topMatch.synergy.label}</span>
                </div>

                <ul className="space-y-1.5 text-slate-100 text-sm leading-relaxed">
                  {topMatch.synergy.reasons.map((reason, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 flex-shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>

                {topMatch.synergy.complementarySkills.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-neutral-800">
                    <span className="font-sans font-bold text-xs text-slate-300">NOVEL SKILLS:</span>
                    {topMatch.synergy.complementarySkills.map((s) => (
                      <span
                        key={s}
                        className="text-xs bg-emerald-950/90 border border-emerald-400 text-emerald-200 px-2 py-0.5 font-semibold"
                      >
                        +{s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Breakdown Factors & Fast Action */}
              <div className="space-y-3 flex flex-col justify-between h-full">
                <div className="grid grid-cols-2 gap-2 text-center font-sans text-sm">
                  <div className="p-2.5 bg-surface-sunken border border-neutral-800">
                    <span className="font-sans font-bold text-xs text-slate-300 block">ROLE FIT</span>
                    <span className="text-emerald-300 font-bold text-base">+{topMatch.synergy.breakdown.roleFit}%</span>
                  </div>
                  <div className="p-2.5 bg-surface-sunken border border-neutral-800">
                    <span className="font-sans font-bold text-xs text-slate-300 block">COMPLEMENT</span>
                    <span className="text-sky-300 font-bold text-base">+{topMatch.synergy.breakdown.complementarity}%</span>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  icon={<Send className="w-4 h-4" />}
                  className="w-full bg-amber-400 text-black hover:bg-amber-300"
                  onClick={() => handleInviteInitiate(topMatch.user)}
                  disabled={isGuest || invitedUserIds.has(topMatch.user.id)}
                >
                  {isGuest
                    ? 'Sign In to Invite Teammate'
                    : invitedUserIds.has(topMatch.user.id)
                    ? 'Invitation Sent ✓'
                    : `Invite ${topMatch.user.name} to ${activeSquad.name}`}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ==============================================================
            3. MAIN RETRO WINDOW WITH CANDIDATE MATRIX
           ============================================================== */}
        <RetroWindow
          title={`Recommended Teammates for ${activeSquad.name}`}
          tabLabel="SYNERGY.EXE"
          address="crewx.app/recommended"
          accent="#eab308"
          status={`Ranked by Complementary Stack Algorithm • ${filteredCandidates.length} Matched Candidates`}
          className="shadow-retro-xl"
        >
          <div className="space-y-6">
            {/* Filter and Threshold Controls */}
            <div className="p-4 bg-surface-card border-2 border-black space-y-4 shadow-retro-sm">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter recommended candidates by name, role, tech stack..."
                    className="w-full bg-surface-sunken border-2 border-black pl-9 pr-3 py-2 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white font-sans text-sm"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Minimum Synergy Score Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-sans font-bold text-xs text-slate-300 whitespace-nowrap">
                    MIN SCORE:
                  </span>
                  {[
                    { label: 'All', val: 0 },
                    { label: '>75%', val: 75 },
                    { label: '>85%', val: 85 },
                    { label: '>90%', val: 90 },
                  ].map((lvl) => (
                    <button
                      key={lvl.val}
                      type="button"
                      onClick={() => setMinSynergy(lvl.val)}
                      className={`font-sans font-semibold text-xs px-2.5 py-1.5 border-2 border-black transition-all ${
                        minSynergy === lvl.val
                          ? 'bg-amber-400 text-black font-bold shadow-retro-sm -translate-y-0.5'
                          : 'bg-surface-sunken text-slate-200 hover:text-white'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-800">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer select-none bg-surface-sunken px-2.5 py-1.5 border border-neutral-700 hover:border-amber-400">
                    <input
                      type="checkbox"
                      checked={vacantRoleOnly}
                      onChange={(e) => setVacantRoleOnly(e.target.checked)}
                      className="accent-amber-400"
                    />
                    <span className="font-sans font-semibold text-xs text-amber-200">
                      Fulfills Vacant Role Only
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer select-none bg-surface-sunken px-2.5 py-1.5 border border-neutral-700 hover:border-pink-400">
                    <input
                      type="checkbox"
                      checked={femaleQuotaOnly}
                      onChange={(e) => setFemaleQuotaOnly(e.target.checked)}
                      className="accent-pink-500"
                    />
                    <span className="font-sans font-semibold text-xs text-pink-200">
                      SIH ♀ Quota Eligible
                    </span>
                  </label>
                </div>

                <span className="font-sans text-xs text-slate-300">
                  Showing {filteredCandidates.length} of {evaluatedCandidates.length} potential teammates
                </span>
              </div>
            </div>

            {/* Candidate Grid with MemberCards */}
            {filteredCandidates.length === 0 ? (
              <EmptyState
                title="NO HIGH-SYNERGY MATCHES WITH ACTIVE CRITERIA"
                description="Try lowering the minimum synergy threshold or disabling the vacant role filter."
                actionLabel="Reset Synergy Filters"
                onAction={() => {
                  setSearchQuery('');
                  setMinSynergy(0);
                  setVacantRoleOnly(false);
                  setFemaleQuotaOnly(false);
                }}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCandidates.map(({ user: candidate, synergy }, idx) => (
                  <MemberCard
                    key={candidate.id}
                    user={candidate}
                    accentIndex={idx}
                    synergyScore={synergy.score}
                    synergyData={synergy}
                    showWhyMatch={idx === 0} // Expand "Why this match" for top items
                    isGuest={isGuest}
                    isInvited={invitedUserIds.has(candidate.id)}
                    isTeamFull={candidate.availability === 'Squad Full'}
                    onInvite={handleInviteInitiate}
                    onViewProfile={(cand) => {
                      setDetailCandidate(cand);
                      setProfileModalOpen(true);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </RetroWindow>

        {/* ==============================================================
            4. SQUAD INVITATION MODAL
           ============================================================== */}
        {inviteModalOpen && selectedCandidate && (
          <Modal
            isOpen={inviteModalOpen}
            onClose={() => setInviteModalOpen(false)}
            title={`Invite ${selectedCandidate.name} to ${activeSquad.name}`}
            accent="#eab308"
            size="md"
          >
            <form onSubmit={handleSendInvite} className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 bg-surface-sunken border-2 border-black">
                <Avatar name={selectedCandidate.name} size={46} sparkles />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-pixel text-sm text-white">
                      {selectedCandidate.name}
                    </h4>
                    <span className="font-sans text-xs bg-amber-400 text-black px-1.5 py-0.5 font-bold">
                      {selectedSynergy?.score || 95}% Match
                    </span>
                  </div>
                  <p className="font-sans text-sm text-sky-300">
                    {selectedCandidate.role} • {selectedCandidate.university}
                  </p>
                </div>
              </div>

              {/* Target Squad & Assigned Role */}
              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  ASSIGNED SQUAD ROLE:
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-surface-sunken border-2 border-black px-3 py-2 text-base font-sans text-white focus:outline-none focus:border-accent"
                  required
                />
              </div>

              {/* Personal Invite Note */}
              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  PERSONAL INVITATION NOTE:
                </label>
                <textarea
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  rows={3}
                  className="w-full bg-surface-sunken border-2 border-black px-3 py-2 text-base font-sans text-white focus:outline-none focus:border-accent"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
                <Button
                  type="button"
                  variant="retro"
                  size="sm"
                  onClick={() => setInviteModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Send className="w-3.5 h-3.5" />}
                  className="bg-amber-400 text-black hover:bg-amber-300"
                >
                  Dispatch Squad Invitation
                </Button>
              </div>
            </form>
          </Modal>
        )}

        {/* ==============================================================
            5. PROFILE DOSSIER MODAL
           ============================================================== */}
        {profileModalOpen && detailCandidate && (
          <Modal
            isOpen={profileModalOpen}
            onClose={() => setProfileModalOpen(false)}
            title={`Developer Dossier: ${detailCandidate.name}`}
            accent="#eab308"
            size="lg"
          >
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-surface-sunken border-2 border-black">
                <Avatar name={detailCandidate.name} size={64} sparkles />
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-pixel text-base text-white">
                      {detailCandidate.name}
                    </h3>
                    <Badge variant="success" size="sm">
                      {detailCandidate.availability || 'Available'}
                    </Badge>
                  </div>
                  <p className="font-sans text-sm text-sky-300 font-medium">
                    {detailCandidate.role} • {detailCandidate.handle}
                  </p>
                  <p className="font-sans text-sm text-slate-300">
                    {detailCandidate.university} ({detailCandidate.location || 'India'})
                  </p>
                </div>
              </div>

              {detailCandidate.bio && (
                <div className="p-3.5 bg-surface-card border border-neutral-800 text-base font-sans text-slate-200 leading-relaxed prose-measure">
                  "{detailCandidate.bio}"
                </div>
              )}

              {/* Skills Breakdown */}
              <div className="space-y-2">
                <span className="font-sans font-bold text-xs text-white block uppercase tracking-wide">
                  CORE TECHNICAL SKILLS
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {detailCandidate.skills?.map((skill) => {
                    const name = typeof skill === 'string' ? skill : skill.name;
                    const prof = typeof skill === 'object' ? skill.proficiency : 'Advanced';
                    return (
                      <div
                        key={name}
                        className="p-2.5 bg-surface-sunken border border-neutral-800 flex items-center justify-between font-sans text-sm"
                      >
                        <span className="text-white font-semibold">{name}</span>
                        <span className="text-amber-300 text-xs font-medium">{prof}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center pt-3 border-t-2 border-black">
                <Button
                  variant="retro"
                  size="sm"
                  onClick={() => setProfileModalOpen(false)}
                >
                  Close Dossier
                </Button>
                {!isGuest && (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Send className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setProfileModalOpen(false);
                      handleInviteInitiate(detailCandidate);
                    }}
                  >
                    Invite to Squad
                  </Button>
                )}
              </div>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
