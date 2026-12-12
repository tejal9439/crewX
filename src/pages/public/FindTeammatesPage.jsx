import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  MemberCard,
  Avatar,
  ROTATING_ACCENTS,
} from '../../components/retro';
import { Button, Modal, EmptyState } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { useTeamStore } from '../../store/teamStore';
import { useNotificationStore } from '../../store/notificationStore';
import {
  Search,
  Filter,
  Users,
  Award,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowUpDown,
  RotateCcw,
  LogIn,
  Send,
  UserCheck,
  SlidersHorizontal,
} from 'lucide-react';

/**
 * FindTeammatesPage Component
 * Palette: Sky Blue (#0284c7) and Aqua (#14b8a6)
 * Complete candidate directory with comprehensive filters, MemberCard grid,
 * rotating accents, guest permission handling, and squad invite modal.
 */
export default function FindTeammatesPage() {
  const { user, isAuthenticated, isGuest } = useAuthStore();
  const { teammates, squads, fetchTeammates, fetchSquads, inviteMember } = useTeamStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    fetchTeammates();
    if (squads.length === 0) {
      fetchSquads();
    }
  }, [fetchTeammates, fetchSquads, squads.length]);

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [selectedExp, setSelectedExp] = useState('All');
  const [selectedAvailability, setSelectedAvailability] = useState('All');
  const [sihFemaleOnly, setSihFemaleOnly] = useState(false);
  const [sortBy, setSortBy] = useState('reliability');

  // Interactive Invite Modal State
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedSquadId, setSelectedSquadId] = useState('');

  useEffect(() => {
    if (!selectedSquadId && squads.length > 0) {
      setSelectedSquadId(squads[0].id);
    }
  }, [squads, selectedSquadId]);
  const [targetRole, setTargetRole] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [invitedUserIds, setInvitedUserIds] = useState(new Set());
  const [inviteSuccessToast, setInviteSuccessToast] = useState(null);

  // Profile Detail Modal State
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [detailCandidate, setDetailCandidate] = useState(null);

  // Available Roles
  const roles = [
    'All',
    'Frontend',
    'Backend',
    'Full Stack',
    'AI/ML',
    'Robotics & IoT',
    'Web3 & Blockchain',
    'Mobile',
  ];

  // Available Skills
  const commonSkills = [
    'All',
    'React',
    'Django',
    'Python',
    'TypeScript',
    'Docker',
    'PostgreSQL',
    'FastAPI',
    'Tailwind CSS',
    'PyTorch',
    'ROS2',
    'Solidity',
  ];

  // Filtered and Sorted Candidate List
  const filteredUsers = useMemo(() => {
    let list = [...teammates];

    // Search query filter (name, handle, role, bio, university, skills)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((u) => {
        const skillsStr = u.skills
          ? u.skills.map((s) => (typeof s === 'string' ? s : s.name)).join(' ').toLowerCase()
          : '';
        return (
          u.name.toLowerCase().includes(q) ||
          u.handle.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q) ||
          (u.bio && u.bio.toLowerCase().includes(q)) ||
          (u.university && u.university.toLowerCase().includes(q)) ||
          skillsStr.includes(q)
        );
      });
    }

    // Role filter
    if (selectedRole !== 'All') {
      const r = selectedRole.toLowerCase();
      list = list.filter((u) => u.role.toLowerCase().includes(r));
    }

    // Skill filter
    if (selectedSkill !== 'All') {
      list = list.filter((u) =>
        u.skills?.some((s) => {
          const sName = typeof s === 'string' ? s : s.name;
          return sName.toLowerCase() === selectedSkill.toLowerCase();
        })
      );
    }

    // Experience filter
    if (selectedExp === '1-2') {
      list = list.filter((u) => u.experienceYears <= 2);
    } else if (selectedExp === '3+') {
      list = list.filter((u) => u.experienceYears >= 3);
    } else if (selectedExp === '4+') {
      list = list.filter((u) => u.experienceYears >= 4);
    }

    // Availability filter
    if (selectedAvailability !== 'All') {
      list = list.filter((u) => u.availability === selectedAvailability);
    }

    // SIH Female Quota filter
    if (sihFemaleOnly) {
      list = list.filter((u) => u.gender === 'female');
    }

    // Sorting
    if (sortBy === 'reliability') {
      list.sort((a, b) => (b.reliabilityScore || 0) - (a.reliabilityScore || 0));
    } else if (sortBy === 'wins') {
      list.sort((a, b) => (b.winsCount || 0) - (a.winsCount || 0));
    } else if (sortBy === 'events') {
      list.sort((a, b) => (b.hackathonsJoined || 0) - (a.hackathonsJoined || 0));
    } else if (sortBy === 'exp') {
      list.sort((a, b) => (b.experienceYears || 0) - (a.experienceYears || 0));
    }

    return list;
  }, [
    teammates,
    searchQuery,
    selectedRole,
    selectedSkill,
    selectedExp,
    selectedAvailability,
    sihFemaleOnly,
    sortBy,
  ]);

  // Handle Invite Trigger
  const handleInviteInitiate = (candidate) => {
    if (isGuest || !isAuthenticated) {
      return;
    }
    setSelectedCandidate(candidate);
    setTargetRole(candidate.preferredRole || candidate.role);
    setInviteMessage(`Hey ${candidate.name}, we're assembling ByteForce Alpha for SIH 2026. Your skills would be a perfect complement for our squad!`);
    setInviteModalOpen(true);
  };

  // Submit Squad Invitation
  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!selectedCandidate) return;

    const targetSquad =
      squads.find((t) => String(t.id) === String(selectedSquadId)) || squads[0];
    if (!targetSquad) return;

    try {
      await inviteMember(targetSquad.id, selectedCandidate, targetRole, inviteMessage);
      setInvitedUserIds((prev) => new Set([...prev, selectedCandidate.id]));

      addNotification({
        type: 'invite_sent',
        title: 'Squad Invitation Dispatched',
        message: `Invited ${selectedCandidate.name} to join ${targetSquad.name} as ${targetRole}.`,
        priority: 'high',
      });

      setInviteSuccessToast(`Invitation sent to ${selectedCandidate.name}!`);
      setTimeout(() => setInviteSuccessToast(null), 4000);
      setInviteModalOpen(false);
    } catch (err) {
      setInviteSuccessToast(err.message || 'Could not send squad invitation.');
      setTimeout(() => setInviteSuccessToast(null), 4000);
    }
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedRole('All');
    setSelectedSkill('All');
    setSelectedExp('All');
    setSelectedAvailability('All');
    setSihFemaleOnly(false);
    setSortBy('reliability');
  };

  return (
    <div
      data-theme="find-teammates"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Find Teammates
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="accent" size="sm" className="bg-[#0284c7] text-white">
              THEME: SKY BLUE & AQUA
            </Badge>
            <Link
              to="/recommended"
              className="text-xs font-sans font-bold text-yellow-300 hover:underline flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              Synergy Engine →
            </Link>
          </div>
        </div>

        {/* Success Toast */}
        {inviteSuccessToast && (
          <div
            role="status"
            className="p-3 bg-emerald-950 border-3 border-emerald-500 text-emerald-100 font-sans font-semibold text-sm shadow-retro flex items-center justify-between animate-fade-in"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>{inviteSuccessToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setInviteSuccessToast(null)}
              className="text-emerald-300 font-sans text-sm px-2 hover:bg-emerald-900"
            >
              ✕
            </button>
          </div>
        )}

        {/* 1. GUEST WARNING / DISCOVERY BANNER (Visible for guest visitors) */}
        {isGuest && (
          <div className="p-4 bg-surface-card border-3 border-black shadow-retro flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-sky-300 flex-shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-pixel text-sm text-white">
                  Candidate Discovery Matrix • Guest Observer Mode
                </h4>
                <p className="text-base text-slate-300 font-sans prose-measure mt-0.5">
                  You can freely browse tech stacks and reliability scores. Sign in to send squad invitations.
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

        {/* 2. MAIN RETRO WINDOW CONTAINER */}
        <RetroWindow
          title="Teammate Directory: Verified Developer Talent Pool"
          tabLabel="DISCOVERY.EXE"
          address="crewx.app/teammates"
          accent="#0284c7"
          status={`${filteredUsers.length} of ${teammates.length} Candidates Available • 100% Peer Verified`}
          className="shadow-retro-xl"
        >
          <div className="space-y-6">
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-surface-sunken p-3.5 border-2 border-black">
              <div className="space-y-0.5">
                <span className="font-sans font-semibold text-xs text-slate-300 block">TOTAL BUILDERS</span>
                <span className="font-pixel text-lg text-white">{teammates.length} Devs</span>
              </div>
              <div className="space-y-0.5">
                <span className="font-sans font-semibold text-xs text-emerald-300 block">LOOKING FOR SQUAD</span>
                <span className="font-pixel text-lg text-emerald-300">
                  {teammates.filter((u) => u.availability === 'Looking for Squad').length} Available
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="font-sans font-semibold text-xs text-pink-300 block">SIH ♀ QUOTA ELIGIBLE</span>
                <span className="font-pixel text-lg text-pink-300">
                  {teammates.filter((u) => u.gender === 'female').length} Candidates
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="font-sans font-semibold text-xs text-amber-300 block">AVG RELIABILITY</span>
                <span className="font-pixel text-lg text-amber-300">96.8%</span>
              </div>
            </div>

            {/* Comprehensive Search & Filter Controls */}
            <div className="p-4 bg-surface-card border-2 border-black space-y-4 shadow-retro-sm">
              {/* Row 1: Search Query + Sort By */}
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, role, tech stack (React, Python, Django), handle, or university..."
                    className="w-full bg-surface-sunken border-2 border-black pl-9 pr-3 py-2 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-accent"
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

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="font-sans font-semibold text-xs text-slate-300 whitespace-nowrap">
                    SORT BY:
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-surface-sunken border-2 border-black px-3 py-2 text-sm font-sans text-white focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="reliability">Reliability Score (High → Low)</option>
                    <option value="wins">Hackathon Wins</option>
                    <option value="events">Events Joined</option>
                    <option value="exp">Years Experience</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Role Pills */}
              <div className="space-y-1.5">
                <span className="font-sans font-semibold text-xs text-slate-300 block">ENGINEERING ROLE:</span>
                <div className="flex flex-wrap gap-1.5">
                  {roles.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRole(r)}
                      className={`font-sans font-semibold text-xs px-3 py-1 border-2 border-black transition-all ${
                        selectedRole === r
                          ? 'bg-[#0284c7] text-white shadow-retro-sm -translate-y-0.5'
                          : 'bg-surface-sunken text-slate-300 hover:text-white hover:bg-surface-elevated'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 3: Skill Pills & Toggles */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-neutral-800">
                <div className="flex flex-wrap items-center gap-1.5 flex-1">
                  <span className="font-sans font-semibold text-xs text-slate-300 mr-1">TECH STACK:</span>
                  {commonSkills.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSkill(s)}
                      className={`text-xs font-sans font-medium px-2.5 py-1 border transition-all ${
                        selectedSkill === s
                          ? 'bg-accent text-black font-bold border-black'
                          : 'bg-surface-sunken text-slate-200 border-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {/* Additional Toggles */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* SIH Female Quota Filter */}
                  <label className="flex items-center gap-2 cursor-pointer select-none bg-surface-sunken px-2.5 py-1.5 border border-neutral-700 hover:border-pink-400">
                    <input
                      type="checkbox"
                      checked={sihFemaleOnly}
                      onChange={(e) => setSihFemaleOnly(e.target.checked)}
                      className="accent-pink-500"
                    />
                    <span className="font-sans font-semibold text-xs text-pink-200">
                      SIH ♀ Quota Only
                    </span>
                  </label>

                  {/* Availability Dropdown */}
                  <select
                    value={selectedAvailability}
                    onChange={(e) => setSelectedAvailability(e.target.value)}
                    className="bg-surface-sunken border border-neutral-700 px-2.5 py-1.5 text-xs font-sans text-slate-200 focus:outline-none"
                  >
                    <option value="All">All Availability</option>
                    <option value="Looking for Squad">Looking for Squad</option>
                    <option value="In Active Squad">In Active Squad</option>
                  </select>

                  {/* Reset Filters Button */}
                  {(searchQuery ||
                    selectedRole !== 'All' ||
                    selectedSkill !== 'All' ||
                    selectedExp !== 'All' ||
                    selectedAvailability !== 'All' ||
                    sihFemaleOnly) && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="font-sans font-semibold text-xs text-rose-300 hover:text-rose-200 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Candidate Results Grid */}
            {filteredUsers.length === 0 ? (
              <EmptyState
                title="NO MATCHING DEVELOPERS FOUND"
                description="Try broadening your role, stack keywords, or quota filters to view available innovators."
                actionLabel="Clear All Filters"
                onAction={handleResetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredUsers.map((candidate, idx) => (
                  <MemberCard
                    key={candidate.id}
                    user={candidate}
                    accentIndex={idx}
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
            3. INTERACTIVE SQUAD INVITATION MODAL
           ============================================================== */}
        {inviteModalOpen && selectedCandidate && (
          <Modal
            isOpen={inviteModalOpen}
            onClose={() => setInviteModalOpen(false)}
            title={`Invite ${selectedCandidate.name} to Squad`}
            accent="#0284c7"
            size="md"
          >
            <form onSubmit={handleSendInvite} className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 bg-surface-sunken border-2 border-black">
                <Avatar name={selectedCandidate.name} size={48} sparkles />
                <div>
                  <h4 className="font-pixel text-sm text-white">
                    {selectedCandidate.name}
                  </h4>
                  <p className="font-sans text-sm text-sky-300">
                    {selectedCandidate.role} • {selectedCandidate.university || 'India'}
                  </p>
                  <span className="font-sans text-xs text-emerald-300 font-medium">
                    Delivery Reliability: {selectedCandidate.reliabilityScore}%
                  </span>
                </div>
              </div>

              {/* Target Squad Selector */}
              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  SELECT TARGET SQUAD:
                </label>
                <select
                  value={selectedSquadId}
                  onChange={(e) => setSelectedSquadId(e.target.value)}
                  className="w-full bg-surface-sunken border-2 border-black px-3 py-2 text-base font-sans text-white focus:outline-none focus:border-accent"
                >
                  {squads.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name} ({team.competitionTitle} • {team.membersCount}/{team.maxMembers} Members)
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Role Vacancy */}
              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  ASSIGNED SQUAD ROLE:
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Backend Lead, Frontend Architect, IoT Specialist"
                  className="w-full bg-surface-sunken border-2 border-black px-3 py-2 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-accent"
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
                >
                  Dispatch Squad Invite
                </Button>
              </div>
            </form>
          </Modal>
        )}

        {/* ==============================================================
            4. CANDIDATE PROFILE DOSSIER MODAL
           ============================================================== */}
        {profileModalOpen && detailCandidate && (
          <Modal
            isOpen={profileModalOpen}
            onClose={() => setProfileModalOpen(false)}
            title={`Developer Dossier: ${detailCandidate.name}`}
            accent="#0284c7"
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
                  VERIFIED TECHNICAL PROFICIENCIES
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
                        <span className="text-accent text-xs font-medium">{prof}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Peer Traits & Reliability */}
              <div className="p-3.5 bg-surface-sunken border-2 border-black grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-sans text-sm">
                <div>
                  <span className="font-sans font-semibold text-xs text-slate-300 block">TECHNICAL</span>
                  <span className="font-bold text-sky-300 text-base">
                    {detailCandidate.traits?.technical || 94}%
                  </span>
                </div>
                <div>
                  <span className="font-sans font-semibold text-xs text-slate-300 block">DELIVERY</span>
                  <span className="font-bold text-emerald-300 text-base">
                    {detailCandidate.traits?.delivery || detailCandidate.reliabilityScore || 95}%
                  </span>
                </div>
                <div>
                  <span className="font-sans font-semibold text-xs text-slate-300 block">COLLABORATION</span>
                  <span className="font-bold text-purple-300 text-base">
                    {detailCandidate.traits?.collaboration || 90}%
                  </span>
                </div>
                <div>
                  <span className="font-sans font-semibold text-xs text-slate-300 block">HACKATHON WINS</span>
                  <span className="font-bold text-amber-300 text-base">
                    {detailCandidate.winsCount || 1} 🏆
                  </span>
                </div>
              </div>

              {/* Footer Actions */}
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
