import React, { useState } from 'react';
import {
  RetroWindow,
  PixelDivider,
  LoadingBar,
  Sticker,
  Badge,
  PixelCursor,
  Avatar,
} from '../../components/retro';
import {
  Button,
  Modal,
  EmptyState,
  Loader,
  Skeleton,
  SkeletonCard,
  SkeletonAvatar,
  SkeletonText,
} from '../../components/common';
import { THEMES, THEME_LIST } from '../../utils/themes';
import {
  Sparkles,
  Terminal,
  Palette,
  Zap,
  Sliders,
  ShieldCheck,
  ExternalLink,
  Layers,
  Layout,
  Monitor,
  AlertOctagon,
  Trash2,
  CheckCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DesignTestPage() {
  const [selectedTheme, setSelectedTheme] = useState('browse-competitions');
  const [progressValue, setProgressValue] = useState(68);
  const [testName, setTestName] = useState('Tejal Sharma');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);

  // 3 Primary highlight themes requested by user
  const primaryHighlightThemes = [
    {
      id: 'browse-competitions',
      name: 'Electric Blue & Cyan',
      accent: '#2563eb',
      secondary: '#06b6d4',
      themeClass: 'theme-browse-competitions',
    },
    {
      id: 'register',
      name: 'Lime & Emerald',
      accent: '#84cc16',
      secondary: '#10b981',
      themeClass: 'theme-register',
    },
    {
      id: 'home',
      name: 'Warm Amber & Coral',
      accent: '#f59e0b',
      secondary: '#f43f5e',
      themeClass: 'theme-home',
    },
  ];

  return (
    <div
      data-theme={selectedTheme}
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      {/* Top Banner & Quick Navigation Bar */}
      <header className="max-w-7xl mx-auto mb-8 bg-surface-card border-3 border-black p-4 md:p-6 shadow-retro-accent-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-black pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sticker size="sm" tilt={-2} color="var(--page-accent)">
                TEST SUITE V2
              </Sticker>
              <Badge variant="success" size="sm" pulse>
                ALL SYSTEM CHECKS GREEN
              </Badge>
            </div>
            <h1 className="text-xl md:text-2xl font-pixel text-neutral-100 flex items-center gap-2">
              <Terminal className="w-6 h-6 text-accent" />
              <span>CrewX Retro Design Test & Component Matrix</span>
            </h1>
            <p className="text-xs md:text-sm text-neutral-400 mt-1 font-mono">
              Validating PublicLayout, DesktopLayout, Button, Modal, EmptyState, Loader, Skeletons, 404 Page, and all 18 accent themes.
            </p>
          </div>

          {/* Quick Layout Navigation Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/home">
              <Button variant="secondary" size="sm" icon={<Layout className="w-3.5 h-3.5" />}>
                Public Layout (Browser)
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="primary" size="sm" icon={<Monitor className="w-3.5 h-3.5" />}>
                Desktop Layout (OS)
              </Button>
            </Link>
            <Link to="/non-existent-route-test">
              <Button variant="danger" size="sm" icon={<AlertOctagon className="w-3.5 h-3.5" />}>
                Test 404 Screen
              </Button>
            </Link>
          </div>
        </div>

        {/* Global Controls & 3 Theme Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-neutral-300">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-pixel text-[10px] text-neutral-400 uppercase flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 text-accent" />
              3 Accent Presets:
            </span>
            {primaryHighlightThemes.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setSelectedTheme(th.id)}
                className={`btn-retro text-[10px] py-1 px-2.5 flex items-center gap-1.5 ${
                  selectedTheme === th.id
                    ? 'border-white bg-accent text-black font-bold shadow-retro-accent'
                    : 'border-black hover:border-accent'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 border border-black inline-block rounded-none"
                  style={{ backgroundColor: th.accent }}
                />
                <span>{th.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Sliders className="w-4 h-4 text-accent" />
            <label htmlFor="progress-slider" className="font-pixel text-[10px] text-neutral-400 uppercase">
              Loading: {progressValue}%
            </label>
            <input
              id="progress-slider"
              type="range"
              min="0"
              max="100"
              value={progressValue}
              onChange={(e) => setProgressValue(Number(e.target.value))}
              className="accent-amber-400 cursor-pointer w-28 md:w-36"
            />
          </div>
        </div>
      </header>

      {/* Main Showcase Grid */}
      <main className="max-w-7xl mx-auto space-y-12">
        {/* ========================================================
            SECTION 0: NEW COMMON COMPONENTS (Button, Modal, EmptyState, Loader, Skeleton)
           ======================================================== */}
        <section aria-labelledby="section-common">
          <div className="flex items-center justify-between mb-3">
            <h2 id="section-common" className="font-pixel text-sm md:text-base text-accent flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-accent inline-block border border-black" />
              0. Core UI Components: Button, Modal, EmptyState, Loader & Skeletons
            </h2>
            <Badge variant="success" size="sm">
              NEW DELIVERABLES
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Box A: Button Matrix & Modal Trigger */}
            <div className="bg-surface-card border-3 border-black p-5 shadow-retro space-y-4">
              <div className="flex justify-between items-center border-b-2 border-black pb-2">
                <h3 className="font-pixel text-xs text-white">Button Variants & Interactive Modal</h3>
                <Badge variant="outline" size="sm">3D BEVELED</Badge>
              </div>

              <div className="flex flex-wrap gap-2.5 items-center">
                <Button variant="primary" size="md">
                  Primary Accent
                </Button>
                <Button variant="retro" size="md">
                  Retro Standard
                </Button>
                <Button variant="secondary" size="md">
                  Secondary Sunken
                </Button>
                <Button variant="danger" size="md" icon={<Trash2 className="w-3.5 h-3.5" />}>
                  Danger Red
                </Button>
                <Button variant="outline" size="md">
                  Outline
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  isLoading={btnLoading}
                  onClick={() => {
                    setBtnLoading(true);
                    setTimeout(() => setBtnLoading(false), 2000);
                  }}
                >
                  {btnLoading ? 'Loading' : 'Click For Loader'}
                </Button>
              </div>

              {/* Modal Trigger Demonstration */}
              <div className="pt-3 border-t-2 border-black flex items-center justify-between">
                <div>
                  <h4 className="font-pixel text-xs text-white">Retro Dialog Modal Test</h4>
                  <p className="text-[11px] text-neutral-400 font-mono">
                    Tests focus trap, keyboard Escape listener, and retro window frame.
                  </p>
                </div>
                <Button
                  id="btn-launch-modal"
                  variant="primary"
                  size="sm"
                  onClick={() => setIsModalOpen(true)}
                  icon={<Layers className="w-3.5 h-3.5" />}
                >
                  Launch Modal
                </Button>
              </div>
            </div>

            {/* Box B: Loader & EmptyState Showcase */}
            <div className="bg-surface-card border-3 border-black p-5 shadow-retro space-y-4">
              <div className="flex justify-between items-center border-b-2 border-black pb-2">
                <h3 className="font-pixel text-xs text-white">Loader & EmptyState Components</h3>
                <Badge variant="outline" size="sm">CRT HOURGLASS</Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                {/* Loader Demo */}
                <div className="p-3 bg-surface-sunken border-2 border-black text-center space-y-2">
                  <span className="text-[10px] font-pixel text-neutral-400 uppercase">
                    Async Loader:
                  </span>
                  <Loader label="SYNCING TELEMETRY..." size="md" />
                </div>

                {/* Empty State Mini */}
                <EmptyState
                  title="Squad Inbox Empty"
                  description="No new join applications received."
                  variant="floppy"
                  className="p-3"
                />
              </div>
            </div>
          </div>

          {/* Box C: Skeletons Grid */}
          <div className="mt-6 bg-surface-card border-3 border-black p-5 shadow-retro space-y-4">
            <div className="flex justify-between items-center border-b-2 border-black pb-2">
              <h3 className="font-pixel text-xs text-white">
                Skeleton Loading States (CRT Scanline Shimmer)
              </h3>
              <Badge variant="outline" size="sm">ASYNC FALLBACKS</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SkeletonCard />
              <div className="p-4 bg-surface-sunken border-2 border-black space-y-3">
                <div className="flex items-center gap-3">
                  <SkeletonAvatar size={44} />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <SkeletonText lines={4} />
              </div>
              <EmptyState
                title="Folder Empty"
                description="Zero hackathon repositories discovered."
                variant="folder"
                actionText="Create Repository"
                onAction={() => alert('Folder CTA action clicked!')}
                className="h-full"
              />
            </div>
          </div>
        </section>

        {/* ========================================================
            SECTION 1: RetroWindow in 3 Different Accent Colours
           ======================================================== */}
        <section aria-labelledby="section-windows">
          <div className="flex items-center justify-between mb-3">
            <h2 id="section-windows" className="font-pixel text-sm md:text-base text-accent flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-accent inline-block border border-black" />
              1. RetroWindow in 3 Different Accent Colours
            </h2>
            <Badge variant="neutral" size="sm">SHADOW OFFSET & STATUS BARS</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Window 1: Electric Blue / Cyan */}
            <RetroWindow
              title="Browse Competitions"
              tabLabel="OPEN"
              address="crewx.app/competitions"
              accent="#2563eb"
              status="Connected • 18 Events Live"
              className="h-full"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Sticker size="sm" color="#06b6d4" textColor="#000000" tilt={-2}>
                    CLOSING IN 2 DAYS
                  </Sticker>
                  <span className="text-[10px] font-pixel text-blue-400">SIH 2026</span>
                </div>
                <h3 className="font-pixel text-xs text-white">Smart India Hackathon</h3>
                <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                  Nationwide hackathon for hardware & software solutions. 6-member teams with female diversity quota.
                </p>
                <div className="pt-2 border-t border-neutral-800">
                  <LoadingBar value={85} accent="#2563eb" label="REGISTRATIONS 85% FULL" size="sm" />
                </div>
              </div>
            </RetroWindow>

            {/* Window 2: Lime & Emerald */}
            <RetroWindow
              title="Register Teammate"
              tabLabel="NEW"
              address="crewx.app/register"
              accent="#84cc16"
              status="Input Validated"
              className="h-full"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Sticker size="sm" color="#10b981" textColor="#000000" tilt={2}>
                    LOOKING FOR SQUAD
                  </Sticker>
                  <Badge variant="outline" size="sm">LEVEL 4</Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar name="Priya Patel" size={48} sparkles />
                  <div>
                    <h3 className="font-pixel text-xs text-white">Priya Patel</h3>
                    <p className="text-[11px] text-lime-400 font-mono">Backend Lead (Django / Go)</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-neutral-800">
                  <LoadingBar value={progressValue} accent="#84cc16" label="PROFILE COMPLETION" size="sm" />
                </div>
              </div>
            </RetroWindow>

            {/* Window 3: Warm Amber & Coral */}
            <RetroWindow
              title="The Room (Desk)"
              tabLabel="HOME"
              address="crewx.app/room"
              accent="#f59e0b"
              status="Workspace Idle • 3 Invitations"
              className="h-full"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Sticker size="sm" color="#f43f5e" textColor="#ffffff" tilt={-3} sparkle>
                    SYNERGY 94%
                  </Sticker>
                  <span className="text-[10px] font-pixel text-amber-400">ROOM INTERACTIVE</span>
                </div>
                <h3 className="font-pixel text-xs text-white">Workspace Desk</h3>
                <p className="text-xs text-neutral-400 font-sans leading-relaxed">
                  Interactive top-down desk with fanned skill cards, laptop mini-kanban, and trophy showcase.
                </p>
                <div className="pt-2 border-t border-neutral-800">
                  <LoadingBar animated accent="#f59e0b" label="SYNCING TELEMETRY..." size="sm" />
                </div>
              </div>
            </RetroWindow>
          </div>
        </section>

        {/* ========================================================
            SECTION 2: PixelDivider in 3 Different Colors
           ======================================================== */}
        <section aria-labelledby="section-dividers">
          <div className="flex items-center justify-between mb-2">
            <h2 id="section-dividers" className="font-pixel text-sm md:text-base text-accent flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-accent inline-block border border-black" />
              2. PixelDivider in 3 Different Colors & Variants
            </h2>
            <Badge variant="neutral" size="sm">CRISP PIXEL ART</Badge>
          </div>

          <div className="bg-surface-card border-3 border-black p-4 space-y-4 shadow-retro">
            <div>
              <span className="text-[10px] font-pixel text-neutral-400 uppercase">
                Pixel Hearts (Coral / Rose #f43f5e):
              </span>
              <PixelDivider variant="hearts" color="#f43f5e" count={9} />
            </div>

            <div>
              <span className="text-[10px] font-pixel text-neutral-400 uppercase">
                Pixel Stars (Gold / Sunflower #eab308):
              </span>
              <PixelDivider variant="stars" color="#eab308" count={11} />
            </div>

            <div>
              <span className="text-[10px] font-pixel text-neutral-400 uppercase">
                Pixel Diamonds (Electric Cyan #06b6d4):
              </span>
              <PixelDivider variant="diamonds" color="#06b6d4" count={13} />
            </div>

            <div>
              <span className="text-[10px] font-pixel text-neutral-400 uppercase">
                Mixed Pixel Pattern (Current Theme Accent: var(--page-accent)):
              </span>
              <PixelDivider variant="mixed" count={15} />
            </div>
          </div>
        </section>

        {/* ========================================================
            SECTION 6: Avatar SVG Generation
           ======================================================== */}
        <section aria-labelledby="section-avatar">
          <div className="flex items-center justify-between mb-2">
            <h2 id="section-avatar" className="font-pixel text-sm md:text-base text-accent flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-accent inline-block border border-black" />
              3. Illustrated Avatar Generator (Procedural SVG with Sparkle Frames)
            </h2>
            <Badge variant="success" size="sm">0 EXTERNAL ASSETS</Badge>
          </div>

          <div className="bg-surface-card border-3 border-black p-6 shadow-retro space-y-6">
            <div className="p-4 border-2 border-black bg-surface-sunken flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar name={testName} size={80} sparkles />
                <div>
                  <span className="text-[10px] font-pixel text-accent uppercase">
                    Interactive Seed Generator
                  </span>
                  <h3 className="font-pixel text-sm text-white">{testName || 'Anonymous'}</h3>
                  <p className="text-xs text-neutral-400 font-mono">
                    Deterministic seed hash creates distinct skin tones, hair styles, clothing, and accessories.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <input
                  type="text"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="Type any teammate name..."
                  className="bg-surface-dark border-2 border-black px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-accent w-full md:w-56"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Interactive Modal Instance */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Squad Invitation Dispatch"
        tabLabel="INVITE"
        accent="var(--page-accent)"
        status="Ready to transmit invite"
        footerActions={
          <>
            <Button variant="retro" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle className="w-3.5 h-3.5" />}
              onClick={() => {
                alert('Invitation sent successfully!');
                setIsModalOpen(false);
              }}
            >
              Confirm Dispatch
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-2 bg-surface-sunken border border-black">
            <Avatar name="Priya Patel" size={48} sparkles />
            <div>
              <h4 className="font-pixel text-xs text-white">Priya Patel</h4>
              <p className="text-[10px] text-lime-400 font-mono">Backend Lead • BITS Pilani</p>
              <Badge variant="success" size="sm" className="mt-1 text-[8px] py-0">
                SYNERGY MATCH: 98%
              </Badge>
            </div>
          </div>
          <p className="text-xs text-neutral-300 font-mono">
            You are inviting Priya Patel to join squad <strong>ByteForce Alpha</strong> for Smart India Hackathon 2026.
          </p>
        </div>
      </Modal>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto mt-12 py-4 border-t-2 border-black text-center text-xs font-mono text-neutral-500">
        CrewX Design System • All Layouts & Components Active
      </footer>
    </div>
  );
}
