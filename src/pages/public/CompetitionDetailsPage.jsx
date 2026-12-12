import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { RetroWindow, Sticker, Badge, PixelDivider, Avatar } from '../../components/retro';
import { Button, Modal } from '../../components/common';
import { competitionService } from '../../services/competitionService';
import { useAuthStore } from '../../store/authStore';
import {
  Calendar,
  Users,
  Trophy,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Plus,
  LogIn,
  UserPlus,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';

/**
 * CompetitionDetailsPage Component
 * Palette: Indigo (#4f46e5) and Violet (#8b5cf6)
 * Features the guest sign-in banner, quota rule breakdown, participating squads,
 * and guarded "Create Team" / "Find Teammates" actions.
 */
export default function CompetitionDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isGuest } = useAuthStore();
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [comp, setComp] = useState(null);
  const [participatingSquads, setParticipatingSquads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const targetId = id || 'sih-2026';
    setIsLoading(true);
    Promise.all([
      competitionService.getCompetitionById(targetId),
      competitionService.getCompetitionTeams(targetId),
    ])
      .then(([compData, teamsData]) => {
        if (!active) return;
        setComp(compData);
        setParticipatingSquads(teamsData);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading || !comp) {
    return (
      <div className="min-h-screen bg-surface-dark text-neutral-100 p-8 flex items-center justify-center font-pixel text-sm">
        Loading competition dossier...
      </div>
    );
  }

  const handleCreateSquad = () => {
    if (!isAuthenticated || isGuest) {
      setGuestModalOpen(true);
      return;
    }
    navigate('/teams/create', { state: { competitionId: comp.id } });
  };

  return (
    <div
      data-theme="competition-details"
      className="min-h-screen bg-surface-dark text-neutral-100 px-2 py-4 sm:p-4 md:p-8 font-sans transition-colors duration-200 overflow-x-hidden"
    >
      <div className="max-w-5xl mx-auto space-y-6 min-w-0">
        {/* Navigation Breadcrumbs */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <Link to="/competitions" className="text-slate-300 hover:text-white">
              Competitions
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold truncate max-w-[220px]">
              {comp.title}
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#4f46e5] text-white">
            THEME: INDIGO & VIOLET
          </Badge>
        </div>

        {/* 1. GUEST SIGN-IN BANNER (Visible for guest visitors) */}
        {(!isAuthenticated || isGuest) && (
          <div className="p-4 bg-gradient-to-r from-violet-900/50 via-indigo-900/50 to-surface-card backdrop-blur-sm border-3 border-black shadow-retro flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-left">
              <div className="w-10 h-10 bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center text-amber-300 flex-shrink-0">
                <Info className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-pixel text-sm text-white">
                  👋 Browsing as Guest Observer
                </h3>
                <p className="text-base text-slate-200 font-sans mt-0.5 prose-measure">
                  Sign in with GitHub or University ID to register a squad, invite teammates, or track real-time team chat.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto flex-shrink-0">
              <Link to="/login" className="flex-1 sm:flex-none">
                <Button variant="retro" size="sm" icon={<LogIn className="w-3.5 h-3.5" />}>
                  Sign In
                </Button>
              </Link>
              <Link to="/register" className="flex-1 sm:flex-none">
                <Button variant="primary" size="sm" icon={<UserPlus className="w-3.5 h-3.5" />} className="!bg-[#4f46e5] !text-white">
                  Register
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* 2. Main Retro Window Container */}
        <RetroWindow
          title={`${comp.title} — Official Dossier`}
          tabLabel="EVENT_SPEC.LOG"
          address={`crewx.app/competitions/${comp.id}`}
          accent="#4f46e5"
          status={`Status: ${comp.status} • Deadline: ${comp.deadline}`}
          className="shadow-retro-xl"
        >
          <div className="space-y-6 select-text">
            {/* Header / Summary Box */}
            <div className="p-5 bg-surface-sunken border-2 border-black space-y-4 shadow-inner">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Sticker size="sm" color="#8b5cf6" textColor="#ffffff" tilt={-2} sparkle>
                  {comp.status}
                </Sticker>
                <div className="flex items-center gap-1.5 font-sans text-sm text-indigo-200 font-medium">
                  <Calendar className="w-4 h-4 text-violet-300" />
                  <span>Submission Closes: {comp.deadline}</span>
                </div>
              </div>

              <div>
                <h1 className="font-pixel text-2xl md:text-3xl text-white leading-tight">
                  {comp.title}
                </h1>
                <span className="font-sans font-medium text-base text-violet-300 block mt-1">
                  Organized by: {comp.organizer}
                </span>
              </div>

              <p className="text-base text-slate-200 font-sans leading-relaxed prose-measure">
                {comp.description}
              </p>

              {/* Stat Highlights Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-neutral-800 text-sm font-sans">
                <div className="p-2.5 bg-surface-elevated border border-black min-w-0">
                  <span className="text-xs font-sans font-semibold text-slate-300 block">PRIZE POOL</span>
                  <span className="font-bold text-emerald-300 truncate block">{comp.prizePool}</span>
                </div>
                <div className="p-2.5 bg-surface-elevated border border-black min-w-0">
                  <span className="text-xs font-sans font-semibold text-slate-300 block">TEAM SIZE</span>
                  <span className="font-bold text-white truncate block">{comp.teamSize}</span>
                </div>
                <div className="p-2.5 bg-surface-elevated border border-black min-w-0">
                  <span className="text-xs font-sans font-semibold text-slate-300 block">FORMAT / VENUE</span>
                  <span className="font-bold text-white truncate block">{comp.location}</span>
                </div>
                <div className="p-2.5 bg-surface-elevated border border-black min-w-0">
                  <span className="text-xs font-sans font-semibold text-slate-300 block">ACTIVE SQUADS</span>
                  <span className="font-bold text-cyan-300 truncate block">{comp.activeTeamsCount} Teams</span>
                </div>
              </div>
            </div>

            {/* 3. Strict Quota Guidelines Section (SIH 2026 Mandate) */}
            <div className="p-4 bg-indigo-950/50 border-2 border-indigo-400/60 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-300" />
                <h3 className="font-pixel text-sm md:text-base text-white uppercase">
                  Squad Formation & Diversity Rule
                </h3>
              </div>
              <p className="text-base text-slate-200 font-sans leading-relaxed prose-measure">
                {comp.quotaRule}
                {comp.quotaFemaleRequired && (
                  <span className="block mt-1.5 text-amber-200 font-bold">
                    ⚠️ Mandatory Rule: Any registered squad with fewer than 6 members or without at least 1 verified female member will not be permitted to submit code on the national portal.
                  </span>
                )}
              </p>
            </div>

            {/* 4. Action Buttons Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-surface-elevated border-2 border-black">
              <div className="flex-1">
                <h4 className="font-pixel text-sm md:text-base text-white">Ready to register or join a squad?</h4>
                <p className="text-sm text-slate-300 font-sans mt-1">
                  Browse matching candidates or initialize your team roster.
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Link to="/teammates" className="flex-1 sm:flex-none">
                  <Button variant="retro" size="sm" icon={<Users className="w-3.5 h-3.5" />} className="w-full">
                    Find Teammates
                  </Button>
                </Link>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleCreateSquad}
                  icon={<Plus className="w-3.5 h-3.5" />}
                  className="flex-1 sm:flex-none !bg-[#4f46e5] !text-white hover:!bg-indigo-600 shadow-retro-sm"
                >
                  Create a Team
                </Button>
              </div>
            </div>

            <PixelDivider variant="mixed" count={11} />

            {/* 5. Participating Squads Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <h3 className="font-pixel text-sm md:text-base text-indigo-300 uppercase">
                  Active Squads Recruiting for this Event
                </h3>
                <span className="text-xs font-sans font-semibold text-slate-300">
                  {participatingSquads.length} SQUADS LISTED
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {participatingSquads.map((squad) => (
                  <div
                    key={squad.id}
                    className="p-4 bg-surface-sunken border-2 border-black space-y-2.5 shadow-retro-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-pixel text-sm md:text-base text-white">{squad.name}</h4>
                        <span className="text-xs font-sans text-slate-300 block">
                          Captain: {squad.captainName}
                        </span>
                      </div>
                      <Badge variant="accent" size="sm">
                        {squad.membersCount}/{squad.maxMembers}
                      </Badge>
                    </div>

                    <p className="text-sm font-sans text-slate-200 line-clamp-2">
                      {squad.tagline}
                    </p>

                    {squad.vacantRoles.length > 0 ? (
                      <div className="text-xs font-sans text-amber-300 flex items-center gap-1">
                        <span>Vacant:</span>
                        <span className="font-bold underline">{squad.vacantRoles[0]}</span>
                      </div>
                    ) : (
                      <span className="text-xs font-sans text-emerald-300 block font-bold">
                        ✓ Roster Capacity Filled
                      </span>
                    )}

                    <div className="pt-2 border-t border-neutral-800 flex justify-between items-center text-xs font-sans">
                      <span className="text-slate-300">
                        Female Quota: {squad.femaleQuotaMet ? '✓ Met' : '⚠️ Needed'}
                      </span>
                      <Link to="/teammates" className="text-accent underline font-semibold">
                        Explore Squad →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </RetroWindow>
      </div>

      {/* Guest Gate Prompt Modal */}
      <Modal
        isOpen={guestModalOpen}
        onClose={() => setGuestModalOpen(false)}
        title="Guest Action Restricted"
        tabLabel="AUTH REQUIRED"
        accent="#4f46e5"
        status="Create team requires registered profile"
        footerActions={
          <>
            <Button variant="retro" size="sm" onClick={() => setGuestModalOpen(false)}>
              Keep Browsing
            </Button>
            <Link to="/register">
              <Button variant="primary" size="sm" className="!bg-[#4f46e5] !text-white">
                Create Free Account
              </Button>
            </Link>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3.5 bg-surface-sunken border border-black">
            <AlertTriangle className="w-6 h-6 text-amber-300 flex-shrink-0" />
            <div>
              <h4 className="font-pixel text-sm text-white">Full Developer Account Required</h4>
              <p className="text-base text-slate-200 font-sans mt-1 prose-measure">
                Guests can browse events and explore teammate synergy. To captain a squad, configure roles, or send invites, please sign in or register!
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
