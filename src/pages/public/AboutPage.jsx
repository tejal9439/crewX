import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RetroWindow, Sticker, Badge, PixelDivider } from '../../components/retro';
import { Button } from '../../components/common';
import {
  Compass,
  Users,
  ShieldCheck,
  Zap,
  Award,
  ChevronDown,
  ChevronUp,
  Cpu,
  Terminal,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

/**
 * AboutPage Component
 * Palette: Teal (#0d9488) and Mint (#10b981)
 * Explains CrewX mission, team synergy formula, SIH quota adherence, and tech stack architecture.
 */
export default function AboutPage() {
  const [activeFaq, setActiveFaq] = useState(0);

  const pillars = [
    {
      title: 'Algorithmic Skill Complementarity',
      desc: 'Instead of assembling teams with duplicate skill sets (e.g., 4 frontend developers and no backend), CrewX calculates cross-stack synergy to ensure balanced engineering rosters.',
      icon: <Cpu className="w-5 h-5 text-teal-400" />,
      tag: 'SYNERGY ENGINE',
    },
    {
      title: 'Smart India Hackathon Quota Rule',
      desc: 'Enforces competition-specific rules, such as SIH mandatory 6-member team size with at least one female teammate requirement, eliminating last-minute disqualifications.',
      icon: <ShieldCheck className="w-5 h-5 text-mint-400" />,
      tag: 'QUOTA COMPLIANT',
    },
    {
      title: 'Peer-Evaluated Crew Score',
      desc: 'Hackathon delivery reliability rating (0-100%) computed from peer reviews across past sprints, measuring technical depth, code velocity, and collaboration consistency.',
      icon: <Award className="w-5 h-5 text-emerald-400" />,
      tag: 'REPUTATION GRAPH',
    },
  ];

  const faqs = [
    {
      q: 'How does CrewX calculate the Synergy % between candidates and squads?',
      a: 'The synergy algorithm combines: (1) Vacant squad role fit (+25%), (2) Complementary tech skills (+20%), (3) Shared stack foundation (+5%), (4) Peer delivery reliability rating (+10%), and (5) Regulatory quota fulfillment (+5%), penalized for oversaturated duplicates.',
    },
    {
      q: 'Can guests browse competitions and teammate directories?',
      a: 'Yes! Guest observers can freely browse all open technical hackathons, view problem statements, explore teammate skill matrices, and test the synergy calculator. Creating squads or inviting members requires a quick registered account.',
    },
    {
      q: 'What competitions are currently supported on CrewX?',
      a: 'CrewX supports major collegiate and national challenges including Smart India Hackathon (SIH 2026), EthIndia 2026, Flipkart GRID 6.0, Google Solution Challenge, HackMIT, and AWS DeepRacer League.',
    },
    {
      q: 'Can I link my GitHub profile and university credentials?',
      a: 'Yes, connecting your GitHub profile populates your verified repositories, languages, and commit track record, granting you the "Verified Builder" badge.',
    },
  ];

  return (
    <div
      data-theme="about"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">About CrewX</span>
          </div>
          <Badge variant="accent" size="sm" className="bg-[#0d9488] text-white">
            THEME: TEAL & MINT
          </Badge>
        </div>

        {/* Main Retro Window Container */}
        <RetroWindow
          title="About CrewX: Technical Specification & Mission"
          tabLabel="ABOUT.TXT"
          address="crewx.app/about"
          accent="#0d9488"
          status="Protocol v1.0 • All Sectors Operational"
          className="shadow-retro-xl"
        >
          <div className="space-y-8 select-text">
            {/* 1. Hero Mission Banner */}
            <div className="p-6 bg-surface-sunken border-2 border-black space-y-3 relative overflow-hidden shadow-inner">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Sticker size="sm" color="#0d9488" textColor="#ffffff" tilt={-2} sparkle>
                  MISSION STATEMENT
                </Sticker>
                <span className="text-xs font-sans font-bold text-teal-300">EST. 2026</span>
              </div>

              <h1 className="font-pixel text-2xl md:text-3xl text-white leading-tight">
                Skill-Based Team Formation Platform for Technical Competitions
              </h1>

              <p className="text-base text-slate-200 font-sans leading-relaxed prose-measure">
                Every year, thousands of talented college students enter national hackathons like the
                Smart India Hackathon, only to get disqualified or underperform due to arbitrary team assembly.
                CrewX replaces random WhatsApp and Telegram recruiting with an intelligent synergy engine that
                pairs cross-functional skills, ensures compliance with strict hackathon quotas, and powers
                real-time squad collaboration.
              </p>
            </div>

            {/* 2. Three Core Pillars */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <h2 className="font-pixel text-base md:text-lg text-teal-300 uppercase flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-accent" />
                  <span>The Three Architectural Pillars</span>
                </h2>
                <Badge variant="outline" size="sm">CORE CAPABILITIES</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {pillars.map((p) => (
                  <div
                    key={p.title}
                    className="p-4 bg-surface-elevated border-2 border-black space-y-2.5 shadow-retro-sm hover:-translate-y-1 transition-transform"
                  >
                    <div className="flex items-center justify-between">
                      <div className="p-2 bg-surface-sunken border border-black">
                        {p.icon}
                      </div>
                      <Badge variant="outline" size="sm" className="border-teal-400 text-teal-200">
                        {p.tag}
                      </Badge>
                    </div>

                    <h3 className="font-pixel text-sm md:text-base text-white leading-snug">
                      {p.title}
                    </h3>

                    <p className="text-base text-slate-300 font-sans leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <PixelDivider variant="diamonds" color="#0d9488" count={11} />

            {/* 3. Tech Stack & Architecture Badges */}
            <div className="space-y-3 p-5 bg-surface-sunken border-2 border-black font-sans">
              <h3 className="font-pixel text-base text-white uppercase">
                Front-End Architecture
              </h3>
              <p className="text-base text-slate-300 leading-relaxed prose-measure">
                Engineered with React 18, Vite, Tailwind CSS with dynamic CSS variables,
                Zustand state isolation, Framer Motion transitions, and native WebSocket wrappers
                for Django Channels.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Zustand', 'Axios', 'WebSockets', 'WCAG AA A11y'].map(
                  (tech) => (
                    <Badge key={tech} variant="outline" size="sm" className="border-teal-600 text-teal-200">
                      {tech}
                    </Badge>
                  )
                )}
              </div>
            </div>

            {/* 4. Interactive FAQ Accordion */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <h3 className="font-pixel text-base text-teal-300 uppercase">
                  Frequently Asked Questions (FAQ)
                </h3>
                <span className="text-xs font-sans font-semibold text-slate-300">4 ENTRIES</span>
              </div>

              <div className="space-y-2.5">
                {faqs.map((faq, idx) => {
                  const isOpen = activeFaq === idx;
                  return (
                    <div
                      key={faq.q}
                      className="border-2 border-black bg-surface-sunken overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveFaq(isOpen ? -1 : idx)}
                        className="w-full p-3.5 text-left font-sans font-bold text-base flex items-center justify-between text-slate-100 hover:text-teal-300 transition-colors"
                      >
                        <span className="pr-4">{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-accent flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-300 flex-shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-2 text-base text-slate-200 font-sans leading-relaxed prose-measure border-t border-neutral-800 bg-surface-dark/50">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Call to Action Footer */}
            <div className="pt-4 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-pixel text-sm md:text-base text-white">Ready to dominate your next hackathon?</h4>
                <p className="text-sm text-slate-300 font-sans mt-1">
                  Explore open technical competitions or discover teammates with matching skills.
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Link to="/competitions" className="flex-1 sm:flex-none">
                  <Button variant="primary" size="sm" className="w-full !bg-[#0d9488] !text-white">
                    Explore Hackathons
                  </Button>
                </Link>
                <Link to="/teammates" className="flex-1 sm:flex-none">
                  <Button variant="retro" size="sm" className="w-full">
                    Find Teammates
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
