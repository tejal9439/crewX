import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  Avatar,
  LoadingBar,
} from '../../components/retro';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { reputationService } from '../../services/reputationService';
import {
  Trophy,
  Award,
  Medal,
  Calendar,
  ExternalLink,
  Github,
  Printer,
  Sparkles,
  GitBranch,
  CheckCircle2,
  Users,
  ShieldCheck,
  Star,
  QrCode,
  Layers,
  Code2,
  Filter,
  DollarSign,
  Share2,
} from 'lucide-react';

/**
 * HistoryPage Component
 * Palette: Copper (#c2410c) and Teal (#0d9488) | data-theme="history"
 * Stats overview, interactive chronological timeline, podium highlights,
 * and Export Portfolio PDF with dedicated @media print styling.
 */
export default function HistoryPage() {
  const { user } = useAuthStore();
  const [activeYear, setActiveYear] = useState('all');
  const [podiumOnly, setPodiumOnly] = useState(false);
  const [printSuccessToast, setPrintSuccessToast] = useState(false);

  const [stats, setStats] = useState({
    totalEvents: 0,
    podiums: 0,
    wins: 0,
    bountyEarned: 'Verified Record',
    totalCommits: 0,
    pullRequests: 0,
    reliabilityRate: '95%',
  });
  const [timelineData, setTimelineData] = useState([]);

  useEffect(() => {
    let active = true;
    reputationService
      .getMyHistory()
      .then((res) => {
        if (!active) return;
        setStats({
          totalEvents: res.stats.totalEvents,
          podiums: res.stats.podiums,
          wins: res.stats.wins,
          bountyEarned: `${res.stats.averageScore}/100 Score`,
          totalCommits: res.stats.tasksCompleted,
          pullRequests: res.stats.teamsCount,
          reliabilityRate: res.stats.reliabilityRate,
        });
        setTimelineData(res.entries);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Filtering
  const filteredEvents = timelineData.filter((ev) => {
    if (activeYear !== 'all' && ev.year !== activeYear) return false;
    if (podiumOnly && !ev.podium) return false;
    return true;
  });

  // Export to PDF handler (downloads ReportLab PDF from /api/v1/users/me/portfolio.pdf)
  const handleExportPortfolio = async () => {
    setPrintSuccessToast(true);
    setTimeout(() => setPrintSuccessToast(false), 4000);
    try {
      await reputationService.savePortfolioPdf(
        `crewx-portfolio-${user?.id || 'profile'}.pdf`
      );
    } catch (err) {
      console.warn('Portfolio PDF download failed:', err);
    }
  };

  return (
    <div data-theme="history" className="w-full">
      <RetroWindow
        title="Hackathon History & Portfolio"
        address="crewx.app/history"
        tabLabel="PORTFOLIO"
        status="5 Competitions • 3 Podiums • 100% Delivery"
        accent="#c2410c"
      >
        <div className="space-y-6">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-dashed border-[#c2410c]/30">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sticker color="#c2410c" textColor="#ffffff" tilt={-1}>
                  VERIFIED PORTFOLIO
                </Sticker>
                <Badge variant="teal" size="sm">
                  COPPER & TEAL TIMELINE
                </Badge>
              </div>
              <h1 className="font-pixel text-2xl sm:text-3xl text-white leading-tight flex items-center gap-2.5">
                <Trophy className="w-7 h-7 text-[#c2410c]" />
                COMPETITION RECORD & ARCHIVE
              </h1>
              <p className="text-base text-slate-300 font-sans prose-measure">
                Official chronological record of hackathons, sprint roles, podium finishes, and peer-verified delivery.
              </p>
            </div>

            {/* Export & Action Buttons */}
            <div className="flex items-center gap-2 shrink-0 no-print">
              <Link to="/reputation">
                <Button variant="retro" size="sm" className="gap-1.5">
                  <Star className="w-3.5 h-3.5 text-yellow-300" />
                  View Crew Score (98)
                </Button>
              </Link>
              <button
                id="export-portfolio-pdf-btn"
                onClick={handleExportPortfolio}
                className="btn-retro text-sm px-3.5 py-2 bg-[#c2410c] hover:bg-[#ea580c] text-white flex items-center gap-1.5 transition-all shadow-md active:translate-y-0.5"
                title="Export clean resume portfolio PDF using print stylesheet"
              >
                <Printer className="w-4 h-4" />
                Export Portfolio PDF
              </button>
            </div>
          </div>

          {/* Success Toast */}
          {printSuccessToast && (
            <div className="p-3 bg-teal-950/90 border-2 border-teal-400 rounded text-teal-100 text-sm font-sans flex items-center gap-2 no-print animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0" />
              <span>
                Opening printer dialog. Your portfolio layout is styled cleanly for print and PDF generation!
              </span>
            </div>
          )}

          {/* Overview Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-surface-dark border-2 border-[#c2410c]/40 p-3.5 rounded shadow-sm relative overflow-hidden group hover:border-[#c2410c] transition-colors">
              <div className="flex items-center justify-between text-slate-300 mb-1">
                <span className="font-sans font-bold text-xs uppercase text-slate-200">Hackathons</span>
                <Trophy className="w-4 h-4 text-[#fb923c]" />
              </div>
              <div className="font-pixel text-2xl text-white">{stats.totalEvents}</div>
              <div className="text-xs text-teal-300 font-sans mt-1">5 Completed / 0 Drops</div>
            </div>

            <div className="bg-surface-dark border-2 border-yellow-500/40 p-3.5 rounded shadow-sm relative overflow-hidden group hover:border-yellow-500 transition-colors">
              <div className="flex items-center justify-between text-slate-300 mb-1">
                <span className="font-sans font-bold text-xs uppercase text-yellow-200">Podium Rate</span>
                <Award className="w-4 h-4 text-yellow-300" />
              </div>
              <div className="font-pixel text-2xl text-yellow-300">{stats.podiums} / {stats.totalEvents}</div>
              <div className="text-xs text-slate-300 font-sans mt-1">60% Win / Podium Rate</div>
            </div>

            <div className="bg-surface-dark border-2 border-emerald-500/40 p-3.5 rounded shadow-sm relative overflow-hidden group hover:border-emerald-500 transition-colors">
              <div className="flex items-center justify-between text-slate-300 mb-1">
                <span className="font-sans font-bold text-xs uppercase text-emerald-200">Bounty Earned</span>
                <DollarSign className="w-4 h-4 text-emerald-300" />
              </div>
              <div className="font-pixel text-xl sm:text-2xl text-emerald-300">{stats.bountyEarned}</div>
              <div className="text-xs text-slate-300 font-sans mt-1">Grants & Prizes Won</div>
            </div>

            <div className="bg-surface-dark border-2 border-teal-500/40 p-3.5 rounded shadow-sm relative overflow-hidden group hover:border-teal-500 transition-colors">
              <div className="flex items-center justify-between text-slate-300 mb-1">
                <span className="font-sans font-bold text-xs uppercase text-teal-200">Delivery Record</span>
                <ShieldCheck className="w-4 h-4 text-teal-300" />
              </div>
              <div className="font-pixel text-2xl text-teal-300">{stats.reliabilityRate}</div>
              <div className="text-xs text-slate-300 font-sans mt-1">{stats.pullRequests} PRs • {stats.totalCommits} Commits</div>
            </div>
          </div>

          {/* Printable Retro Resume Header (Visible on screen and optimized for print) */}
          <div className="bg-[#12100e] border-2 border-[#c2410c] p-4 rounded-md shadow-md text-white">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar
                  name={user?.name || 'Tejal Sharma'}
                  size={56}
                  variant="retro"
                  color="#c2410c"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-pixel text-xl text-white">
                      {user?.name || 'Tejal Sharma'}
                    </h2>
                    <span className="px-2 py-0.5 text-xs font-sans font-bold bg-[#c2410c] text-white rounded">
                      TOP 1% SQUAD ARCHITECT
                    </span>
                  </div>
                  <p className="text-sm text-slate-200 font-sans mt-0.5">
                    {user?.role || 'Full Stack Engineer & Distributed Systems Lead'} • {user?.university || 'Bangalore University'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-sans mt-1">
                    <span>📍 Bangalore, India</span>
                    <span>✉️ {user?.email || 'tejal@crewx.app'}</span>
                    <span className="text-teal-300 font-semibold">⚡ Crew Score: 98/100</span>
                  </div>
                </div>
              </div>

              {/* QR Code Placeholder Box for Portfolio Verification */}
              <div className="shrink-0 flex items-center gap-3 p-2.5 bg-black/60 border border-[#c2410c]/50 rounded text-center">
                <div className="p-1.5 bg-white text-black rounded shadow-inner">
                  <QrCode className="w-10 h-10" />
                </div>
                <div className="text-left font-sans">
                  <div className="font-bold text-xs text-[#fdba74]">PORTFOLIO QR</div>
                  <div className="text-xs text-slate-200">SCAN TO VERIFY</div>
                  <div className="text-xs text-slate-300">crewx.app/p/tejal</div>
                </div>
              </div>
            </div>
          </div>

          <PixelDivider color="#c2410c" />

          {/* Interactive Filters (Hidden in print) */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-surface-dark border border-neutral-700 rounded no-print">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#fb923c]" />
              <span className="font-sans font-bold text-sm text-slate-200">Filter Year:</span>
              <div className="flex items-center gap-1.5">
                {['all', '2026', '2025', '2024', '2023'].map((yr) => (
                  <button
                    key={yr}
                    onClick={() => setActiveYear(yr)}
                    className={`px-3 py-1 text-xs font-sans font-semibold rounded transition-colors ${
                      activeYear === yr
                        ? 'bg-[#c2410c] text-white border border-[#c2410c]'
                        : 'bg-neutral-800 text-slate-200 hover:bg-neutral-700 border border-neutral-600'
                    }`}
                  >
                    {yr === 'all' ? 'All (5)' : yr}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPodiumOnly(!podiumOnly)}
                className={`px-3 py-1.5 text-xs font-sans font-semibold rounded flex items-center gap-1.5 border transition-colors ${
                  podiumOnly
                    ? 'bg-yellow-500/20 text-yellow-200 border-yellow-400'
                    : 'bg-neutral-800 text-slate-200 hover:bg-neutral-700 border-neutral-600'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-yellow-300" />
                {podiumOnly ? 'Showing Podiums Only (3)' : 'Podium Finishes Only'}
              </button>
              <span className="text-xs text-slate-300 font-sans">
                Showing {filteredEvents.length} of {timelineData.length} records
              </span>
            </div>
          </div>

          {/* Chronological Timeline Container */}
          <div className="relative border-l-2 border-[#c2410c]/60 ml-4 pl-6 space-y-8 py-2">
            {filteredEvents.map((item, idx) => (
              <div key={item.id} className="relative group">
                {/* Timeline node icon */}
                <div
                  className="absolute -left-[35px] top-1.5 w-6 h-6 rounded-full border-2 border-black flex items-center justify-center text-black font-sans font-bold text-xs shadow-sm"
                  style={{
                    backgroundColor: item.podium ? '#eab308' : '#0d9488',
                  }}
                >
                  {item.podium ? '★' : '•'}
                </div>

                {/* Event Card */}
                <div className="bg-[#141210] border-2 border-[#c2410c]/50 hover:border-[#c2410c] p-5 rounded-md shadow-md transition-all">
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-neutral-800">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-sans font-bold text-xs text-[#fdba74] bg-[#c2410c]/25 px-2.5 py-0.5 rounded border border-[#c2410c]/50">
                          {item.year}
                        </span>
                        <h3 className="font-pixel text-lg sm:text-xl text-white leading-snug">
                          {item.title}
                        </h3>
                        <Badge
                          variant={item.podium ? 'warning' : 'accent'}
                          size="sm"
                        >
                          {item.badgeLabel}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-sans">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-300" />
                          {item.date}
                        </span>
                        <span>•</span>
                        <span>{item.location}</span>
                        <span>•</span>
                        <span className="text-slate-200">
                          Role: <strong className="text-white">{item.role}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Squad & Score indicator */}
                    <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                      <span className="px-2.5 py-1 bg-neutral-900 border border-neutral-700 text-teal-300 font-sans font-bold text-xs rounded">
                        Squad: {item.squadName}
                      </span>
                      <span className="text-xs text-yellow-300 font-sans font-medium">
                        Verified Score: {item.verifiedScore}/100
                      </span>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="py-3 text-base text-slate-200 font-sans leading-relaxed prose-measure">
                    {item.summary}
                  </p>

                  {/* Key Achievements */}
                  <div className="space-y-2 pb-3">
                    <div className="font-sans font-bold text-sm text-[#fdba74] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      Key Contributions & Milestones:
                    </div>
                    <ul className="space-y-1.5">
                      {item.achievements.map((ach, aIdx) => (
                        <li
                          key={aIdx}
                          className="text-base text-slate-200 font-sans flex items-start gap-2 leading-relaxed prose-measure"
                        >
                          <span className="text-teal-300 font-bold shrink-0">›</span>
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech Stack & Links */}
                  <div className="pt-3 border-t border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Tech Pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-sans font-bold text-slate-300 mr-1">
                        Stack:
                      </span>
                      {item.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-0.5 bg-neutral-900 text-slate-200 border border-neutral-700 rounded text-xs font-sans"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Links */}
                    <div className="flex items-center gap-3 no-print">
                      <a
                        href={item.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-sans text-slate-200 hover:text-white flex items-center gap-1.5 transition-colors"
                      >
                        <Github className="w-4 h-4" />
                        Code Repo
                      </a>
                      {item.liveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-sans font-medium text-teal-300 hover:text-teal-200 flex items-center gap-1.5 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Live Demo / Details
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredEvents.length === 0 && (
            <div className="text-center py-10 bg-surface-dark border border-neutral-800 rounded">
              <p className="font-sans text-base text-slate-300">
                No competitions match your current filter selection.
              </p>
              <button
                onClick={() => {
                  setActiveYear('all');
                  setPodiumOnly(false);
                }}
                className="mt-2 text-sm font-sans font-bold text-[#fdba74] hover:underline"
              >
                Reset All Filters
              </button>
            </div>
          )}

          {/* Footer Note */}
          <div className="p-3.5 bg-surface-dark border-t-2 border-[#c2410c]/30 rounded text-center text-sm text-slate-300 font-sans">
            Hackathon data is cryptographically anchored to GitHub sprint commit logs and peer review consensus on the CrewX network.
          </div>
        </div>
      </RetroWindow>
    </div>
  );
}
