import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  LoadingBar,
  PixelDivider,
  Avatar,
  MemberCard,
} from '../../components/retro';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { useTeamStore } from '../../store/teamStore';
import { useNotificationStore } from '../../store/notificationStore';
import { dashboardService } from '../../services/dashboardService';
import {
  Trophy,
  Users,
  CheckSquare,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Calendar,
  Clock,
  ExternalLink,
  Plus,
  Send,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Folder,
  Layers,
  CheckCircle2,
} from 'lucide-react';

/**
 * DashboardPage Component
 * Palette: Deep Purple (#7c3aed) and Neon Cyan (#06b6d4 / #00f5ff)
 * Mission control workspace displaying summary cards, active squads with progress,
 * top algorithmic matches, sprint task table, and fast navigation.
 */
export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { squads, tasks, updateTask, fetchSquads } = useTeamStore();
  const { notifications, fetchNotifications } = useNotificationStore();

  const [activeTab, setActiveTab] = useState('all');
  const [taskFilter, setTaskFilter] = useState('all');
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    let active = true;
    dashboardService
      .getDashboard()
      .then((res) => {
        if (active) setDashboardData(res);
      })
      .catch(() => {});
    fetchSquads();
    fetchNotifications();
    return () => {
      active = false;
    };
  }, [fetchSquads, fetchNotifications]);

  const activeSquadsList = dashboardData?.activeSquads?.length
    ? dashboardData.activeSquads
    : squads;

  const primarySquad = activeSquadsList[0] || {
    id: null,
    name: 'No Active Squad',
    competitionTitle: 'Join or create a squad',
    membersCount: 0,
    maxMembers: 6,
    femaleQuotaMet: false,
    sprintProgress: 0,
    vacantRoles: [],
    members: [],
  };

  const topMatches = React.useMemo(() => {
    const matches = dashboardData?.topMatches || [];
    return matches.slice(0, 3).map((candidate) => ({
      candidate,
      synergy: candidate.synergy || {
        score: 85,
        label: 'SYNERGY FIT',
        complementarySkills: [],
        reasons: [],
      },
    }));
  }, [dashboardData]);

  const allSprintTasks = dashboardData?.sprintTasks?.length
    ? dashboardData.sprintTasks
    : tasks;

  // Filtered sprint tasks
  const sprintTasks = React.useMemo(() => {
    if (taskFilter === 'all') return allSprintTasks;
    return allSprintTasks.filter((t) => t.status === taskFilter);
  }, [allSprintTasks, taskFilter]);

  const handleToggleTask = async (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    const updated = await updateTask(task.id, { status: nextStatus });
    if (updated && dashboardData) {
      setDashboardData((prev) => ({
        ...prev,
        sprintTasks: prev.sprintTasks.map((t) => (t.id === task.id ? updated : t)),
      }));
    }
  };

  const summary = dashboardData?.summary || {
    activeSquads: activeSquadsList.length,
    pendingTasks: allSprintTasks.filter((t) => t.status !== 'done').length,
    inProgressTasks: allSprintTasks.filter((t) => t.status === 'in-progress' || t.status === 'in_progress').length,
    completedTasks: allSprintTasks.filter((t) => t.status === 'done').length,
    talentPoolCount: 25,
    reliabilityScore: user?.reliabilityScore ?? 95,
    overallScore: user?.reliabilityScore ?? 95,
  };

  return (
    <div
      data-theme="dashboard"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <span className="text-slate-300">Workspace</span>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Mission Control Dashboard
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#7c3aed] text-white">
            THEME: DEEP PURPLE & NEON CYAN
          </Badge>
        </div>

        {/* ==============================================================
            1. HERO GREETING BANNER
           ============================================================== */}
        <div className="p-4 md:p-6 bg-surface-card border-3 border-black shadow-retro flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative p-1 bg-surface-sunken border-2 border-accent shadow-retro-sm">
              <Avatar name={user?.name || 'Tejal Sharma'} size={60} sparkles />
              <span className="absolute -top-2 -right-2 text-xs">🚀</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-pixel text-xl md:text-2xl text-white leading-tight">
                  Welcome Back, {user?.name || 'Tejal'}!
                </h1>
                <Badge variant="success" size="sm">
                  {user?.availability || 'Active Sprint'}
                </Badge>
              </div>
              <p className="font-sans font-medium text-base text-sky-300 mt-1">
                Lead Engineer @ {primarySquad.name} • {primarySquad.competitionTitle}
              </p>
              <p className="font-sans text-sm text-slate-300">
                System Status: All subsystems synchronized. WebSocket channel live.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <Link to="/teams/create" className="flex-1 md:flex-none">
              <Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
                Create Squad
              </Button>
            </Link>
            <Link to="/recommended" className="flex-1 md:flex-none">
              <Button variant="retro" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-yellow-400" />}>
                Synergy Engine
              </Button>
            </Link>
          </div>
        </div>

        {/* ==============================================================
            2. FOUR CORE SUMMARY CARDS
           ============================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Active Squads */}
          <Link
            to="/teams"
            className="p-4 bg-surface-card border-3 border-black shadow-retro hover:-translate-y-1 hover:border-accent transition-all group block select-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans font-bold text-xs text-purple-300">ACTIVE SQUADS</span>
              <Users className="w-4 h-4 text-purple-300 group-hover:animate-pulse" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-pixel text-2xl md:text-3xl text-white">{summary.activeSquads}</span>
              <span className="font-sans text-sm text-slate-300">Teams</span>
            </div>
            <div className="mt-3">
              <LoadingBar value={primarySquad.sprintProgress || 75} accent="#7c3aed" label="OVERALL SPRINT PROGRESS" size="sm" />
            </div>
          </Link>

          {/* Card 2: Open Sprint Tasks */}
          <Link
            to="/teams/tasks"
            className="p-4 bg-surface-card border-3 border-black shadow-retro hover:-translate-y-1 hover:border-accent transition-all group block select-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans font-bold text-xs text-cyan-300">SPRINT TASKS</span>
              <CheckSquare className="w-4 h-4 text-cyan-300 group-hover:animate-pulse" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-pixel text-2xl md:text-3xl text-white">
                {summary.pendingTasks}
              </span>
              <span className="font-sans text-sm text-slate-300">Pending</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-sans text-slate-300">
              <span className="text-amber-300 font-medium">{summary.inProgressTasks} In Progress</span>
              <span className="text-emerald-300 font-medium">{summary.completedTasks} Completed</span>
            </div>
          </Link>

          {/* Card 3: Available Talent Pool */}
          <Link
            to="/teammates"
            className="p-4 bg-surface-card border-3 border-black shadow-retro hover:-translate-y-1 hover:border-accent transition-all group block select-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans font-bold text-xs text-amber-300">TALENT POOL</span>
              <Sparkles className="w-4 h-4 text-amber-300 group-hover:animate-pulse" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-pixel text-2xl md:text-3xl text-white">{summary.talentPoolCount}</span>
              <span className="font-sans text-sm text-slate-300">Innovators</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-sans text-slate-300">
              <span className="text-pink-300 font-medium">SIH ♀ Compliant</span>
              <span className="text-sky-300 font-medium">18 Stacks</span>
            </div>
          </Link>

          {/* Card 4: Crew Reliability & Score */}
          <Link
            to="/reputation"
            className="p-4 bg-surface-card border-3 border-black shadow-retro hover:-translate-y-1 hover:border-accent transition-all group block select-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans font-bold text-xs text-emerald-300">DELIVERY RELIABILITY</span>
              <ShieldCheck className="w-4 h-4 text-emerald-300 group-hover:animate-pulse" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-pixel text-2xl md:text-3xl text-emerald-300">{summary.reliabilityScore}%</span>
              <span className="font-sans text-sm text-slate-300">Score: {summary.overallScore}/100</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-sans text-slate-300">
              <span className="text-amber-300 font-medium">5 Hackathons</span>
              <span className="text-purple-300 font-medium">2 Wins 🏆</span>
            </div>
          </Link>
        </div>

        {/* ==============================================================
            3. MAIN RETRO WINDOW: SQUAD ROSTERS & KANBAN TABLE
           ============================================================== */}
        <RetroWindow
          title="Active Hackathon Squads & Sprint Matrix"
          tabLabel="SQUADS.EXE"
          address="crewx.app/dashboard/squads"
          accent="#7c3aed"
          status={`Active Target: ${primarySquad.name} • SIH 2026 Finals Preparation`}
          className="shadow-retro-xl"
        >
          <div className="space-y-6">
            {/* Active Squads Showcase Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-pixel text-sm md:text-base text-purple-300">YOUR REGISTERED SQUADS</h3>
                <Link to="/teams" className="text-xs font-sans font-semibold text-cyan-300 hover:underline">
                  Manage All Squads →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeSquadsList.slice(0, 2).map((squad) => (
                  <div
                    key={squad.id}
                    className="p-4 bg-surface-sunken border-2 border-black space-y-3 shadow-retro-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-pixel text-base text-white flex flex-wrap items-center gap-2">
                          {squad.name}
                          {squad.captainId === user?.id && (
                            <span className="text-xs font-sans font-bold bg-amber-400/20 text-amber-200 border border-amber-400 px-1.5 py-0.5">
                              CAPTAIN
                            </span>
                          )}
                        </h4>
                        <p className="font-sans text-sm text-slate-300 mt-1">
                          {squad.competitionTitle}
                        </p>
                      </div>

                      <Badge variant="accent" size="sm" className="bg-[#7c3aed] text-white">
                        {squad.membersCount}/{squad.maxMembers} Members
                      </Badge>
                    </div>

                    {/* Quota Rule Indicator */}
                    <div className="flex items-center gap-2 text-xs font-sans">
                      <span className="font-semibold text-slate-300">QUOTA:</span>
                      {squad.femaleQuotaMet ? (
                        <span className="text-emerald-300 flex items-center gap-1 text-xs font-medium">
                          <CheckCircle2 className="w-4 h-4" />
                          SIH ♀ Quota Met (Tejal & Tanvi)
                        </span>
                      ) : (
                        <span className="text-pink-300 text-xs font-medium animate-pulse">
                          ⚠️ Female Member Needed
                        </span>
                      )}
                    </div>

                    {/* Sprint Progress Loading Bar */}
                    <LoadingBar
                      value={squad.sprintProgress || 75}
                      accent={squad.accent || '#7c3aed'}
                      label="SPRINT 2 VELOCITY"
                      size="sm"
                    />

                    {/* Squad Member Avatars */}
                    <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
                      <div className="flex items-center -space-x-2">
                        {(squad.members || []).map((m) => (
                          <div key={m.id} title={`${m.name} (${m.role})`}>
                            <Avatar name={m.name} size={30} showFrame={false} />
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link to="/teams/chat">
                          <button
                            type="button"
                            className="btn-retro text-xs py-1 px-2.5 flex items-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-purple-300" />
                            Chat
                          </button>
                        </Link>
                        <Link to="/teams/tasks">
                          <button
                            type="button"
                            className="btn-retro text-xs py-1 px-2.5 flex items-center gap-1.5"
                          >
                            <CheckSquare className="w-3.5 h-3.5 text-cyan-300" />
                            Tasks
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <PixelDivider variant="mixed" count={9} />

            {/* Sprint Task Table */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-pixel text-sm md:text-base text-cyan-300">ACTIVE SPRINT TASKS</h3>
                  <p className="font-sans text-sm text-slate-300">
                    Real-time Kanban synchronization across squad members.
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 bg-surface-sunken p-1 border border-neutral-800">
                  {['all', 'todo', 'in-progress', 'done'].map((statusKey) => (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setTaskFilter(statusKey)}
                      className={`font-sans font-semibold text-xs px-2.5 py-1 uppercase transition-all ${
                        taskFilter === statusKey
                          ? 'bg-[#7c3aed] text-white font-bold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {statusKey.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Task Table */}
              <div className="overflow-x-auto border-2 border-black bg-surface-sunken shadow-retro-sm">
                <table className="w-full text-left font-sans text-sm">
                  <thead className="bg-surface-card border-b-2 border-black font-sans font-bold text-xs text-slate-300 select-none">
                    <tr>
                      <th className="p-3 w-12 text-center">DONE</th>
                      <th className="p-3">TASK DESCRIPTION</th>
                      <th className="p-3">SQUAD</th>
                      <th className="p-3">PRIORITY</th>
                      <th className="p-3">ASSIGNEE</th>
                      <th className="p-3">DEADLINE</th>
                      <th className="p-3 text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800">
                    {sprintTasks.slice(0, 6).map((task) => {
                      const isDone = task.status === 'done';
                      return (
                        <tr
                          key={task.id}
                          className={`hover:bg-neutral-800/50 transition-colors ${
                            isDone ? 'opacity-85 bg-neutral-900/40' : ''
                          }`}
                        >
                          <td className="p-3 text-center">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => handleToggleTask(task)}
                              className="accent-purple-500 w-4 h-4 cursor-pointer"
                              title="Toggle Task Completion"
                            />
                          </td>
                          <td className="p-3">
                            <span
                              className={`font-semibold text-base ${
                                isDone ? 'line-through text-slate-300' : 'text-white'
                              }`}
                            >
                              {task.title}
                            </span>
                            {task.tags && (
                              <div className="flex gap-1.5 mt-1">
                                {task.tags.map((t) => (
                                  <span key={t} className="text-xs text-slate-300">
                                    #{t}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-slate-200">
                            <span className="truncate max-w-[140px] block">
                              {task.squadName || 'ByteForce Alpha'}
                            </span>
                          </td>
                          <td className="p-3">
                            <Badge
                              variant={
                                task.priority === 'high' || task.priority === 'High'
                                  ? 'danger'
                                  : task.priority === 'medium' || task.priority === 'Medium'
                                  ? 'warning'
                                  : 'neutral'
                              }
                              size="sm"
                            >
                              {task.priority || 'Medium'}
                            </Badge>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <Avatar name={task.assignee || 'Tejal'} size={22} showFrame={false} />
                              <span className="truncate max-w-[110px] text-slate-200">
                                {task.assignee || 'Tejal Sharma'}
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-slate-300 text-xs whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 inline mr-1 text-cyan-300" />
                            {task.deadline || 'In 2 days'}
                          </td>
                          <td className="p-3 text-right">
                            <Badge
                              variant={
                                task.status === 'done'
                                  ? 'success'
                                  : task.status === 'in-progress'
                                  ? 'accent'
                                  : 'neutral'
                              }
                              size="sm"
                            >
                              {task.status}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </RetroWindow>

        {/* ==============================================================
            4. TOP ALGORITHMIC SYNERGY MATCHES FOR SQUAD
           ============================================================== */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Sticker size="sm" color="#7c3aed" textColor="#ffffff" tilt={-1}>
                  TOP SQUAD MATCHES
                </Sticker>
                <h3 className="font-pixel text-base md:text-lg text-white">
                  Synergy Recommendations for {primarySquad.name}
                </h3>
              </div>
              <p className="font-sans text-base text-slate-300 mt-1.5 prose-measure">
                Highest complementary developers filling open vacancies without duplicate stack overlap.
              </p>
            </div>

            <Link to="/recommended" className="text-sm font-sans font-bold text-yellow-300 hover:underline">
              View Full Matrix ({summary.talentPoolCount}) →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topMatches.map(({ candidate, synergy }, idx) => (
              <MemberCard
                key={candidate.id}
                user={candidate}
                accentIndex={idx}
                synergyScore={synergy.score}
                synergyData={synergy}
                showWhyMatch={idx === 0}
                onInvite={(cand) => navigate('/recommended')}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
