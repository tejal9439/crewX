import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { useAuthStore } from '../../store/authStore';
import { useTeamStore } from '../../store/teamStore';
import { useNotificationStore } from '../../store/notificationStore';
import {
  Users,
  ShieldCheck,
  Sparkles,
  MessageSquare,
  CheckSquare,
  Plus,
  Trash2,
  Check,
  X,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ArrowRight,
  TrendingUp,
  UserPlus,
  Search,
} from 'lucide-react';

/**
 * MyTeamsPage Component
 * Palette: Royal Blue (#2563eb) and Orange (#ea580c)
 * Complete squad management workspace with roster grid, vacant roles,
 * join requests with Accept/Decline, and the Smart India Hackathon 6-member + 1 female quota tracker.
 */
export default function MyTeamsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    squads,
    activeSquad,
    setActiveSquad,
    competitions,
    teammates,
    requests,
    fetchSquads,
    fetchCompetitions,
    fetchTeammates,
    fetchRequests,
    acceptRequest,
    declineRequest,
    removeMember,
  } = useTeamStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    fetchSquads();
    fetchRequests();
    if (competitions.length === 0) fetchCompetitions();
    if (teammates.length === 0) fetchTeammates();
  }, [fetchSquads, fetchRequests, fetchCompetitions, fetchTeammates, competitions.length, teammates.length]);

  const [selectedSquadId, setSelectedSquadId] = useState(
    activeSquad?.id || squads[0]?.id || ''
  );

  useEffect(() => {
    if (!selectedSquadId && (activeSquad?.id || squads[0]?.id)) {
      setSelectedSquadId(activeSquad?.id || squads[0]?.id);
    }
  }, [activeSquad?.id, squads, selectedSquadId]);

  const currentSquad = useMemo(() => {
    return (
      squads.find((s) => String(s.id) === String(selectedSquadId)) ||
      squads[0] || {
        id: null,
        name: 'No Active Squad',
        competitionId: '',
        competitionTitle: '',
        joinPolicy: 'Request to Join',
        captainId: null,
        captainName: '',
        membersCount: 0,
        maxMembers: 6,
        vacantRoles: [],
        members: [],
      }
    );
  }, [squads, selectedSquadId]);

  const [squadRoster, setSquadRoster] = useState(currentSquad.members || []);
  const [vacancies, setVacancies] = useState(currentSquad.vacantRoles || []);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    setSquadRoster(currentSquad.members || []);
    setVacancies(currentSquad.vacantRoles || []);
  }, [currentSquad]);

  const joinRequests = useMemo(() => {
    if (!currentSquad?.id) return [];
    return requests
      .filter(
        (r) =>
          r.requestType === 'join_request' &&
          r.status === 'pending' &&
          String(r.teamId) === String(currentSquad.id)
      )
      .map((r) => {
        const candUser = teammates.find((u) => u.id === r.fromUserId);
        return {
          id: r.id,
          candidate: candUser || {
            id: r.fromUserId,
            name: r.fromUserName || 'Applicant',
            gender: '',
            reliabilityScore: 95,
          },
          appliedRole: r.appliedRole || 'Member',
          note: r.note || 'Applied to join squad.',
          appliedAt: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Pending',
          synergyScore: 92,
        };
      });
  }, [requests, currentSquad?.id, teammates]);

  const competition = useMemo(() => {
    return (
      competitions.find((c) => c.id === currentSquad.competitionId) ||
      competitions[0] || { id: '' }
    );
  }, [competitions, currentSquad.competitionId]);

  // Quota Tracker Calculations
  const isSIH = currentSquad.competitionId === 'sih-2026' || competition.id === 'sih-2026';
  const totalSlots = currentSquad.maxMembers || 6;
  const filledSlots = squadRoster.length;
  const femaleMembers = squadRoster.filter((m) => m.gender === 'female');
  const hasFemaleQuota = femaleMembers.length >= 1;

  // Accept Join Request
  const handleAcceptRequest = async (request) => {
    try {
      await acceptRequest(request.id);
      addNotification({
        type: 'member_joined',
        title: 'New Member Accepted',
        message: `${request.candidate.name} has joined ${currentSquad.name}!`,
        priority: 'high',
      });
      setToastMessage(`Accepted ${request.candidate.name} into ${currentSquad.name}!`);
    } catch (err) {
      setToastMessage(err.message || 'Cannot accept request.');
    }
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Decline Join Request
  const handleDeclineRequest = async (requestId) => {
    try {
      await declineRequest(requestId);
      setToastMessage('Join request declined.');
    } catch (err) {
      setToastMessage(err.message || 'Could not decline request.');
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Remove Member (Captain control)
  const handleRemoveMember = async (memberId, memberName) => {
    if (memberId === currentSquad.captainId) {
      alert('Cannot remove squad captain.');
      return;
    }
    try {
      await removeMember(currentSquad.id, memberId);
      setToastMessage(`Removed ${memberName} from squad roster.`);
    } catch (err) {
      setToastMessage(err.message || 'Could not remove member.');
    }
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div
      data-theme="my-teams"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation Breadcrumb & Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              My Squads & Rosters
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="accent" size="sm" className="bg-[#2563eb] text-white">
              THEME: ROYAL BLUE & ORANGE
            </Badge>

            <Link to="/teams/create">
              <Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
                Create New Squad
              </Button>
            </Link>
          </div>
        </div>

        {/* Success / Notification Toast */}
        {toastMessage && (
          <div
            role="status"
            className="p-3 bg-blue-950 border-3 border-blue-500 text-blue-200 font-pixel text-xs shadow-retro flex items-center justify-between animate-fade-in"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-blue-400 font-mono text-xs px-2 hover:bg-blue-900"
            >
              ✕
            </button>
          </div>
        )}

        {/* ==============================================================
            1. SQUAD SWITCHER & HEADER TOOLBAR
           ============================================================== */}
        <div className="p-4 md:p-6 bg-surface-card border-3 border-black shadow-retro flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-1 bg-surface-sunken border-3 border-black shadow-retro-sm">
              <Avatar name={currentSquad.avatarSeed || currentSquad.name} size={64} sparkles />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-pixel text-xl md:text-2xl text-white">
                  {currentSquad.name}
                </h1>
                <Badge variant="accent" size="sm" className="bg-[#2563eb] text-white">
                  {currentSquad.status || 'Active Sprint'}
                </Badge>
              </div>
              <p className="font-sans text-base text-sky-300 mt-1">
                {currentSquad.competitionTitle} • Join Policy: {currentSquad.joinPolicy}
              </p>
              <p className="font-sans text-sm text-slate-300">
                Captain: {currentSquad.captainName || 'Tejal Sharma'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
            {/* Squad Switcher Dropdown */}
            <select
              value={selectedSquadId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedSquadId(nextId);
                const found = squads.find((s) => String(s.id) === String(nextId));
                if (found) setActiveSquad(found);
              }}
              className="bg-surface-sunken border-2 border-black px-3 py-2 text-sm font-sans text-white focus:outline-none focus:border-accent cursor-pointer font-semibold"
            >
              {squads.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.membersCount}/{s.maxMembers} Members)
                </option>
              ))}
            </select>

            <Link to="/teams/chat">
              <Button variant="retro" size="sm" icon={<MessageSquare className="w-3.5 h-3.5 text-purple-400" />}>
                Team Chat
              </Button>
            </Link>
            <Link to="/teams/tasks">
              <Button variant="retro" size="sm" icon={<CheckSquare className="w-3.5 h-3.5 text-cyan-400" />}>
                Sprint Kanban
              </Button>
            </Link>
          </div>
        </div>

        {/* ==============================================================
            2. SMART INDIA HACKATHON 6-MEMBER + 1 FEMALE QUOTA TRACKER
           ============================================================== */}
        <div className="p-4 md:p-5 bg-surface-sunken border-3 border-black shadow-retro space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b-2 border-black">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-yellow-300" />
              <h3 className="font-pixel text-sm md:text-base text-white">
                SMART INDIA HACKATHON 2026: QUOTA COMPLIANCE PIPELINE
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-sans text-sm text-slate-200">
                Roster: <span className="font-bold text-white">{filledSlots}</span> / {totalSlots}
              </span>
              <Badge
                variant={filledSlots === totalSlots ? 'success' : 'accent'}
                size="sm"
              >
                {filledSlots === totalSlots ? 'Squad Complete' : `${totalSlots - filledSlots} Open Slots`}
              </Badge>
            </div>
          </div>

          {/* 6-Slot Step Tracker */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {[...Array(totalSlots)].map((_, idx) => {
              const member = squadRoster[idx];
              const isFilled = Boolean(member);

              return (
                <div
                  key={idx}
                  className={`p-3 border-2 border-black flex flex-col justify-between text-center space-y-2 shadow-retro-sm transition-all ${
                    isFilled
                      ? 'bg-surface-card border-black'
                      : 'bg-neutral-900/60 border-dashed border-neutral-600 hover:border-yellow-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-sans font-bold text-xs text-slate-300">
                      SLOT #{idx + 1}
                    </span>
                    {member?.gender === 'female' && (
                      <span
                        title="Fulfills SIH Mandatory Female Teammate Quota"
                        className="text-xs bg-pink-900/80 border border-pink-400 text-pink-200 px-1.5 py-0.5 font-sans font-bold"
                      >
                        SIH ♀
                      </span>
                    )}
                  </div>

                  {isFilled ? (
                    <div className="space-y-1">
                      <div className="mx-auto flex justify-center">
                        <Avatar name={member.name} size={40} sparkles={member.isCaptain} />
                      </div>
                      <h4 className="font-sans font-bold text-sm text-white truncate">
                        {member.name}
                      </h4>
                      <p className="text-xs font-sans text-sky-300 truncate">
                        {member.role?.split(' ')[0] || 'Dev'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1 py-2">
                      <div className="w-10 h-10 mx-auto bg-surface-sunken border border-neutral-700 flex items-center justify-center text-slate-300 font-pixel text-sm">
                        +
                      </div>
                      <span className="font-sans font-bold text-xs text-yellow-300 block">
                        VACANT
                      </span>
                      <Link
                        to="/teammates"
                        className="text-xs font-sans text-slate-300 hover:text-white underline block"
                      >
                        Find Talent
                      </Link>
                    </div>
                  )}

                  <div className="pt-1 border-t border-neutral-800 text-xs font-sans text-slate-300">
                    {isFilled ? (member.isCaptain ? '★ Captain' : 'Teammate') : 'Open Vacancy'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Female Quota Compliance Status Banner */}
          {isSIH && (
            <div
              className={`p-3.5 border-2 border-black flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                hasFemaleQuota
                  ? 'bg-emerald-950/70 border-emerald-500 text-emerald-100'
                  : 'bg-rose-950/80 border-rose-500 text-rose-100 animate-pulse'
              }`}
            >
              <div className="flex items-center gap-3">
                {hasFemaleQuota ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-300 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-300 flex-shrink-0" />
                )}
                <div>
                  <h4 className="font-pixel text-sm">
                    {hasFemaleQuota
                      ? 'SIH Mandatory Female Quota: SATISFIED ✓'
                      : '⚠️ DISQUALIFICATION WARNING: SIH FEMALE QUOTA DEFICIT'}
                  </h4>
                  <p className="text-sm font-sans mt-1 prose-measure">
                    {hasFemaleQuota
                      ? `Verified female members on roster: ${femaleMembers.map((m) => m.name).join(', ')}. Full compliance guaranteed.`
                      : 'Smart India Hackathon requires at least 1 female teammate before submission deadline. Use Synergy Recommendations to recruit.'}
                  </p>
                </div>
              </div>

              {!hasFemaleQuota && (
                <Link to="/recommended" className="flex-shrink-0">
                  <Button variant="primary" size="sm" icon={<UserPlus className="w-3.5 h-3.5" />}>
                    Find Female Teammates
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>

        {/* ==============================================================
            3. MAIN RETRO WINDOW: SQUAD ROSTER (USING MEMBERCARD)
           ============================================================== */}
        <RetroWindow
          title={`Active Squad Roster: ${currentSquad.name} (${filledSlots}/${totalSlots})`}
          tabLabel="ROSTER.EXE"
          address={`crewx.app/teams/${currentSquad.id}/roster`}
          accent="#2563eb"
          status={`Competition: ${currentSquad.competitionTitle} • All Members Active`}
          className="shadow-retro-xl"
        >
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-pixel text-sm md:text-base text-blue-300">
                  VERIFIED SQUAD DEVELOPERS
                </h3>
                <p className="font-sans text-sm text-slate-300">
                  Engineers currently locked into this competition roster.
                </p>
              </div>

              <span className="font-sans text-sm text-slate-300">
                {filledSlots} of {totalSlots} Roster Slots Filled
              </span>
            </div>

            {/* MemberCard Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {squadRoster.map((member, idx) => {
                const fullUser = teammates.find((u) => u.id === member.id) || {
                  id: member.id,
                  name: member.name,
                  role: member.role,
                  gender: member.gender,
                  university: 'University Member',
                  reliabilityScore: 95,
                  skills: ['Full Stack'],
                  availability: 'In Active Squad',
                };

                return (
                  <div key={member.id} className="relative group">
                    <MemberCard
                      user={fullUser}
                      accentIndex={idx}
                      isTeamFull={false}
                      isInvited={true}
                    />

                    {/* Captain Admin Action Overlay (Remove Member) */}
                    {member.id !== currentSquad.captainId && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.id, member.name)}
                        title={`Remove ${member.name} from squad`}
                        className="absolute top-2 right-2 z-20 p-1 bg-rose-900 border border-rose-500 text-rose-200 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-700 font-pixel text-[8px]"
                      >
                        ✕ Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <PixelDivider variant="mixed" count={9} />

            {/* ==============================================================
                4. OPEN VACANCIES & PRIORITY RECRUITMENT
               ============================================================== */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-pixel text-sm md:text-base text-orange-300">
                    PRIORITY VACANCIES & RECRUITMENT GAPS
                  </h3>
                  <p className="font-sans text-sm text-slate-300">
                    Technical roles currently unfilled in your competition squad.
                  </p>
                </div>

                <Link to="/recommended">
                  <Button variant="retro" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-yellow-300" />}>
                    Auto-Fill via Synergy
                  </Button>
                </Link>
              </div>

              {vacancies.length === 0 ? (
                <div className="p-4 bg-surface-sunken border-2 border-black text-center font-sans text-base text-slate-300">
                  ✓ All squad vacancies are currently fulfilled. Roster is ready for sprint execution!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {vacancies.map((vacancy, i) => (
                    <div
                      key={i}
                      className="p-4 bg-surface-sunken border-2 border-black space-y-2.5 shadow-retro-sm flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-sans font-bold text-xs text-yellow-300 block">
                            OPEN VACANCY #{i + 1}
                          </span>
                          <h4 className="font-pixel text-sm text-white mt-0.5">
                            {vacancy}
                          </h4>
                        </div>
                        <Badge variant="warning" size="sm">
                          +25% Synergy Match
                        </Badge>
                      </div>

                      <p className="text-sm font-sans text-slate-300">
                        Candidate should possess complementary stack skills and verified delivery reliability.
                      </p>

                      <div className="flex items-center gap-2 pt-2 border-t border-neutral-800">
                        <Link
                          to="/teammates"
                          className="flex-1 btn-retro text-xs py-1.5 text-center"
                        >
                          Search Candidates
                        </Link>
                        <Link
                          to="/recommended"
                          className="flex-1 btn-retro btn-retro-accent text-xs py-1.5 text-center"
                        >
                          Recommend Match
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <PixelDivider variant="mixed" count={9} />

            {/* ==============================================================
                5. PENDING JOIN REQUESTS & INVITATIONS
               ============================================================== */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-pixel text-sm md:text-base text-blue-300">
                    INCOMING DEVELOPER JOIN REQUESTS
                  </h3>
                  <p className="font-sans text-sm text-slate-300">
                    Review and accept candidate applications seeking to join your squad.
                  </p>
                </div>
                <Badge variant="accent" size="sm">
                  {joinRequests.length} Pending
                </Badge>
              </div>

              {joinRequests.length === 0 ? (
                <div className="p-4 bg-surface-sunken border-2 border-black text-center font-sans text-base text-slate-300">
                  No pending join requests at this time.
                </div>
              ) : (
                <div className="space-y-3">
                  {joinRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 bg-surface-sunken border-2 border-black shadow-retro-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar name={req.candidate.name} size={48} sparkles />
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-pixel text-sm text-white">
                              {req.candidate.name}
                            </h4>
                            <span className="font-sans text-xs bg-amber-400 text-black px-2 py-0.5 font-bold">
                              {req.synergyScore}% SYNERGY
                            </span>
                            {req.candidate.gender === 'female' && (
                              <span className="text-xs bg-pink-900 border border-pink-400 text-pink-200 px-1.5 font-sans font-bold">
                                SIH ♀
                              </span>
                            )}
                          </div>

                          <p className="font-sans text-sm text-sky-300">
                            Applied for: <span className="font-bold text-white">{req.appliedRole}</span>
                          </p>

                          <p className="font-sans text-base text-slate-200 italic prose-measure leading-relaxed">
                            "{req.note}"
                          </p>

                          <div className="flex items-center gap-3 text-xs font-sans text-slate-300 pt-0.5">
                            <span>Reliability: {req.candidate.reliabilityScore}%</span>
                            <span>•</span>
                            <span>{req.appliedAt}</span>
                          </div>
                        </div>
                      </div>

                      {/* Accept & Decline Buttons */}
                      <div className="flex items-center gap-2 w-full md:w-auto flex-shrink-0">
                        <Button
                          variant="retro"
                          size="sm"
                          icon={<X className="w-3.5 h-3.5 text-rose-400" />}
                          onClick={() => handleDeclineRequest(req.id)}
                          className="flex-1 md:flex-none hover:border-rose-500"
                        >
                          Decline
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<Check className="w-3.5 h-3.5" />}
                          onClick={() => handleAcceptRequest(req)}
                          className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                          Accept to Roster
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
