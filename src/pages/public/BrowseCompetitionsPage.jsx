import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RetroWindow, Sticker, Badge, PixelDivider } from '../../components/retro';
import { Button, EmptyState } from '../../components/common';
import { competitionService } from '../../services/competitionService';
import {
  Search,
  Filter,
  ArrowUpDown,
  Calendar,
  Users,
  Trophy,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldCheck,
} from 'lucide-react';

/**
 * BrowseCompetitionsPage Component
 * Palette: Electric Blue (#2563eb) and Cyan (#06b6d4)
 * Search, category/team-size/sort filters, pagination, Open/Closing Soon badges.
 */
export default function BrowseCompetitionsPage() {
  const [competitions, setCompetitions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTeamSize, setSelectedTeamSize] = useState('All');
  const [sortBy, setSortBy] = useState('closing-soon');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  useEffect(() => {
    let active = true;
    competitionService
      .getCompetitions()
      .then((data) => {
        if (active) setCompetitions(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Categories list derived dynamically from backend competitions
  const categories = useMemo(() => {
    const unique = Array.from(new Set(competitions.map((c) => c.category).filter(Boolean)));
    return ['All', ...unique];
  }, [competitions]);

  // Filtered & Sorted Competitions
  const filteredCompetitions = useMemo(() => {
    let result = [...competitions];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.organizer.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      result = result.filter((c) => c.category === selectedCategory);
    }

    // Team Size filter
    if (selectedTeamSize === '6') {
      result = result.filter((c) => c.minMembers === 6);
    } else if (selectedTeamSize === '4') {
      result = result.filter((c) => c.maxMembers === 4);
    } else if (selectedTeamSize === '1-3') {
      result = result.filter((c) => c.maxMembers <= 3);
    }

    // Sorting
    if (sortBy === 'closing-soon') {
      result.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    } else if (sortBy === 'teams-high') {
      result.sort((a, b) => b.activeTeamsCount - a.activeTeamsCount);
    } else if (sortBy === 'open-positions') {
      result.sort((a, b) => b.openPositionsCount - a.openPositionsCount);
    }

    return result;
  }, [competitions, searchQuery, selectedCategory, selectedTeamSize, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredCompetitions.length / itemsPerPage) || 1;
  const paginatedCompetitions = filteredCompetitions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div
      data-theme="browse-competitions"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Browse Competitions
            </span>
          </div>
          <Badge variant="accent" size="sm" className="bg-[#2563eb] text-white">
            THEME: ELECTRIC BLUE & CYAN
          </Badge>
        </div>

        {/* Main Retro Window Container */}
        <RetroWindow
          title="Browse Technical Competitions & Hackathons"
          tabLabel="EVENTS.EXE"
          address="crewx.app/competitions"
          accent="#2563eb"
          status={`${filteredCompetitions.length} Events Matching Filter • Live Synced`}
          className="shadow-retro-xl"
        >
          <div className="space-y-6 select-text">
            {/* 1. Filter Control Panel */}
            <div className="p-4 bg-surface-sunken border-2 border-black space-y-4 shadow-inner">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Search Bar */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-cyan-300" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search by title, organizer, or tags (e.g. 'SIH', 'Robotics', 'Web3')..."
                    className="w-full pl-9 pr-3 py-2 bg-surface-dark border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 shadow-inner"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-xs font-sans font-bold text-slate-300 hover:text-white"
                    >
                      CLEAR
                    </button>
                  )}
                </div>

                {/* Sort By Dropdown */}
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="w-4 h-4 text-cyan-300 flex-shrink-0" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-surface-dark border-2 border-black px-3 py-2 text-sm font-sans text-slate-100 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="closing-soon">Deadline: Closing Soonest</option>
                    <option value="teams-high">Active Squads: High to Low</option>
                    <option value="open-positions">Open Roles: Most Vacancies</option>
                  </select>
                </div>
              </div>

              {/* Filter Pills Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-800 text-sm font-sans">
                {/* Category Selector */}
                <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
                  <span className="font-sans font-bold text-xs text-cyan-300 uppercase flex-shrink-0">
                    Category:
                  </span>
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="bg-surface-dark border border-neutral-700 px-2.5 py-1.5 text-sm text-slate-100 font-sans"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Team Size Selector */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="font-sans font-bold text-xs text-cyan-300 uppercase">
                    Team Size:
                  </span>
                  {['All', '1-3', '4', '6'].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedTeamSize(size);
                        setCurrentPage(1);
                      }}
                      className={`px-2.5 py-1 text-xs font-sans font-semibold border border-black transition-colors ${
                        selectedTeamSize === size
                          ? 'bg-[#2563eb] text-white font-bold'
                          : 'bg-surface-elevated text-slate-300 hover:text-white'
                      }`}
                    >
                      {size === '6' ? '6 (SIH)' : size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Competitions Grid */}
            {paginatedCompetitions.length === 0 ? (
              <EmptyState
                title="No Hackathons Found"
                description="No technical competitions matched your current filter or search criteria."
                variant="search"
                actionText="Reset All Filters"
                onAction={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedTeamSize('All');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {paginatedCompetitions.map((comp) => {
                  const isClosingSoon = comp.status === 'Closing Soon';

                  return (
                    <div
                      key={comp.id}
                      className="p-5 bg-surface-elevated border-2 border-black flex flex-col justify-between shadow-retro hover:-translate-y-1 transition-transform group"
                    >
                      <div className="space-y-3">
                        {/* Top Meta Line: Badges & Deadline */}
                        <div className="flex items-center justify-between gap-2">
                          {isClosingSoon ? (
                            <Sticker size="sm" color="#ef4444" textColor="#ffffff" tilt={-2} sparkle>
                              CLOSING SOON !!!
                            </Sticker>
                          ) : (
                            <Badge variant="success" size="sm">
                              OPEN REGISTRATION
                            </Badge>
                          )}

                          <div className="flex items-center gap-1 text-xs font-sans text-slate-300">
                            <Calendar className="w-3.5 h-3.5 text-cyan-300" />
                            <span>Deadline: {comp.deadline}</span>
                          </div>
                        </div>

                        {/* Title & Organizer */}
                        <div>
                          <h3 className="font-pixel text-base md:text-lg text-white leading-snug group-hover:text-cyan-300 transition-colors">
                            {comp.title}
                          </h3>
                          <span className="text-sm font-sans font-medium text-cyan-300 block mt-1">
                            {comp.organizer}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-base text-slate-200 font-sans line-clamp-3 leading-relaxed">
                          {comp.description}
                        </p>

                        {/* Quota Rule Callout */}
                        {comp.quotaFemaleRequired && (
                          <div className="p-2.5 bg-amber-500/15 border border-amber-400/50 text-xs font-sans text-amber-200 flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-amber-300 flex-shrink-0" />
                            <span>{comp.quotaRule}</span>
                          </div>
                        )}

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {comp.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 bg-surface-sunken border border-neutral-700 text-xs font-sans text-slate-200"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Card Footer: Prize, Team Size, and Link */}
                      <div className="mt-4 pt-3 border-t-2 border-black flex items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="font-sans font-bold text-sm text-emerald-300 block">
                            {comp.prizePool}
                          </span>
                          <span className="text-xs font-sans text-slate-300">
                            {comp.teamSize} • {comp.activeTeamsCount} Teams
                          </span>
                        </div>

                        <Link to={`/competitions/${comp.id}`}>
                          <Button
                            variant="primary"
                            size="sm"
                            icon={<ArrowRight className="w-3.5 h-3.5" />}
                            className="!bg-[#2563eb] !text-white hover:!bg-blue-600 shadow-retro-sm"
                          >
                            Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3. Pagination Controls */}
            {totalPages > 1 && (
              <div className="pt-4 border-t-2 border-black flex items-center justify-between font-sans text-sm text-slate-300">
                <span>
                  Showing {paginatedCompetitions.length} of {filteredCompetitions.length} events
                </span>

                <div className="flex items-center gap-2">
                  <Button
                    variant="retro"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    icon={<ChevronLeft className="w-3.5 h-3.5" />}
                  >
                    Prev
                  </Button>

                  <span className="font-sans font-bold text-sm text-white px-2">
                    {currentPage} / {totalPages}
                  </span>

                  <Button
                    variant="retro"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    icon={<ChevronRight className="w-3.5 h-3.5" />}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
