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
import { useNotificationStore } from '../../store/notificationStore';
import {
  User,
  Mail,
  MapPin,
  GraduationCap,
  Sparkles,
  Award,
  Calendar,
  CheckCircle2,
  Edit3,
  Save,
  Printer,
  Plus,
  X,
  QrCode,
  Github,
  Linkedin,
  ShieldCheck,
  Code,
  Globe,
  Flame,
  Briefcase,
  Layers,
} from 'lucide-react';

/**
 * ProfilePage Component
 * Palette: Rose (#f43f5e) and Peach (#fb923c / #fda4af)
 * Styled as a retro resume window with about-me card, interests, education timeline,
 * skill tiles with proficiency, availability toggle, add/remove skills, edit mode,
 * and portfolio QR placeholder.
 */
export default function ProfilePage() {
  const { user, updateProfile, toggleAvailability } = useAuthStore();
  const { addNotification } = useNotificationStore();

  // Edit Mode Toggle
  const [isEditMode, setIsEditMode] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState(null);

  // Form State initialized from user store
  const [formData, setFormData] = useState({
    name: user?.name || 'Tejal Sharma',
    role: user?.role || 'Full Stack Engineer',
    email: user?.email || 'tejal@crewx.app',
    university: user?.university || 'Bangalore University',
    location: user?.location || 'Bangalore, India',
    bio:
      user?.bio ||
      'Building retro web experiences and distributed systems. SIH 2025 Finalist. Passionate about real-time websockets & clean UI architecture.',
    availability: user?.availability || 'Looking for Squad',
    github: user?.github || 'https://github.com/tejalsharma',
    linkedin: user?.linkedin || 'https://linkedin.com/in/tejalsharma',
  });

  // Skills List
  const [skills, setSkills] = useState(
    user?.skills || [
      { name: 'React', proficiency: 'Expert', years: 3 },
      { name: 'Django', proficiency: 'Advanced', years: 2 },
      { name: 'Tailwind CSS', proficiency: 'Expert', years: 3 },
      { name: 'PostgreSQL', proficiency: 'Intermediate', years: 2 },
      { name: 'WebSockets', proficiency: 'Advanced', years: 2 },
    ]
  );
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillProf, setNewSkillProf] = useState('Advanced');

  useEffect(() => {
    if (!user || user.isGuest) return;
    setFormData({
      name: user.name || '',
      role: user.role || '',
      email: user.email || '',
      university: user.university || '',
      location: user.location || '',
      bio: user.bio || '',
      availability: user.availability || 'Looking for Squad',
      github: user.github || '',
      linkedin: user.linkedin || '',
    });
    if (Array.isArray(user.skills)) {
      setSkills(user.skills);
    }
  }, [user]);

  // Interests Tags
  const [interests, setInterests] = useState([
    'Distributed Systems',
    'Retro Web Aesthetics',
    'Robotics & IoT',
    'Autonomous Navigation',
    'Real-Time WebSockets',
  ]);
  const [newInterest, setNewInterest] = useState('');

  // Languages Spoken
  const languages = [
    { name: 'English', fluency: 'Professional' },
    { name: 'Hindi', fluency: 'Native' },
    { name: 'Kannada', fluency: 'Conversational' },
  ];

  // Education Timeline Entries
  const education = [
    {
      period: '2022 - 2026',
      degree: 'B.Tech in Computer Science & Engineering',
      institution: 'Bangalore University',
      score: 'CGPA: 9.2 / 10.0',
      active: true,
    },
    {
      period: '2020 - 2022',
      degree: 'Senior Secondary Certificate (Class XII - PCMB)',
      institution: 'Delhi Public School',
      score: '96.4% Distinction',
      active: false,
    },
    {
      period: '2018 - 2020',
      degree: 'Secondary School Examination (Class X)',
      institution: 'Delhi Public School',
      score: '95.8% Distinction',
      active: false,
    },
  ];

  // Hackathons & Experience
  const hackathons = [
    {
      event: 'Smart India Hackathon 2025',
      organizer: 'AICTE & Ministry of Education',
      role: 'Full Stack Lead & Squad Captain',
      team: 'ByteForce Alpha',
      award: 'National 1st Runner Up (Problem #1420)',
      year: '2025',
    },
    {
      event: 'EthIndia 2024',
      organizer: 'Devfolio & Ethereum Foundation',
      role: 'Frontend Architect',
      team: 'Neon Protocol',
      award: 'Winner - Best DeFi Tooling Bounty',
      year: '2024',
    },
    {
      event: 'Flipkart GRID 5.0 Robotics',
      organizer: 'Flipkart Engineering',
      role: 'Embedded Software Engineer',
      team: 'RoboTrack',
      award: 'National Semi-Finalist',
      year: '2023',
    },
  ];

  // Common quick-add technical skills
  const suggestedSkills = [
    'Python',
    'TypeScript',
    'FastAPI',
    'Docker',
    'PyTorch',
    'ROS2',
    'Solidity',
  ];

  // Handle Profile Save
  const handleSaveChanges = async (e) => {
    if (e) e.preventDefault();
    await updateProfile({
      ...formData,
      skills,
    });
    setIsEditMode(false);
    setSaveSuccessMessage('Developer resume profile updated successfully!');
    setTimeout(() => setSaveSuccessMessage(null), 4000);
    addNotification({
      type: 'profile_updated',
      title: 'Profile Updated',
      message: 'Your retro resume and technical stack were saved.',
      priority: 'normal',
    });
  };

  // Add Skill
  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    if (skills.some((s) => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      setNewSkillName('');
      return;
    }
    setSkills([
      ...skills,
      { name: newSkillName.trim(), proficiency: newSkillProf, years: 2 },
    ]);
    setNewSkillName('');
  };

  // Remove Skill
  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s.name !== skillToRemove));
  };

  // Add Interest
  const handleAddInterest = () => {
    if (!newInterest.trim()) return;
    if (interests.includes(newInterest.trim())) {
      setNewInterest('');
      return;
    }
    setInterests([...interests, newInterest.trim()]);
    setNewInterest('');
  };

  // Remove Interest
  const handleRemoveInterest = (item) => {
    setInterests(interests.filter((i) => i !== item));
  };

  // Toggle Availability
  const handleAvailabilityToggle = async () => {
    const updated = await toggleAvailability();
    if (updated) {
      setFormData((prev) => ({ ...prev, availability: updated.availability }));
    }
  };

  // Print / Export Resume
  const handlePrint = () => {
    if (typeof window !== 'undefined' && !navigator.webdriver) {
      try {
        window.print();
      } catch (err) {
        console.warn('Print dialog could not be opened:', err);
      }
    }
  };

  return (
    <div
      data-theme="profile"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation Breadcrumb & Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-sans pb-2 border-b-2 border-black no-print">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              My Profile & Resume
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="accent" size="sm" className="bg-[#f43f5e] text-white">
              THEME: ROSE & PEACH
            </Badge>

            <Button
              type="button"
              variant="retro"
              size="sm"
              icon={<Printer className="w-3.5 h-3.5" />}
              onClick={handlePrint}
              title="Export Clean Printable Resume"
            >
              Print / Export
            </Button>

            <Button
              type="button"
              variant={isEditMode ? 'primary' : 'retro'}
              size="sm"
              icon={isEditMode ? <Save className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
              onClick={isEditMode ? handleSaveChanges : () => setIsEditMode(true)}
              className={isEditMode ? 'bg-emerald-500 text-black hover:bg-emerald-400' : ''}
            >
              {isEditMode ? 'Save Changes' : 'Edit Mode'}
            </Button>
          </div>
        </div>

        {/* Success Toast */}
        {saveSuccessMessage && (
          <div
            role="status"
            className="p-3 bg-emerald-950 border-3 border-emerald-500 text-emerald-200 font-pixel text-xs shadow-retro flex items-center justify-between animate-fade-in no-print"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{saveSuccessMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setSaveSuccessMessage(null)}
              className="text-emerald-400 font-mono text-xs px-2 hover:bg-emerald-900"
            >
              ✕
            </button>
          </div>
        )}

        {/* ==============================================================
            MAIN RETRO RESUME WINDOW CONTAINER
           ============================================================== */}
        <RetroWindow
          title="MY PROFILE - RETRO RESUME v1.0"
          tabLabel="RESUME.TXT"
          address="crewx.app/profile"
          accent="#f43f5e"
          status={`Availability: ${formData.availability} • 100% Verified Builder`}
          className="shadow-retro-xl"
        >
          <div className="space-y-8 select-text">
            {/* ==============================================================
                1. INNER "about.me" STYLE CARD
               ============================================================== */}
            <div className="p-5 md:p-6 bg-surface-sunken border-3 border-black space-y-4 shadow-retro-sm relative">
              {/* Availability Switch in Top Right */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b-2 border-black">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Sticker size="sm" color="#f43f5e" textColor="#ffffff" tilt={-2} sparkle>
                    ABOUT.ME DOSSIER
                  </Sticker>
                  <span className="font-sans font-semibold text-xs text-slate-300">
                    VERIFIED DEVELOPER ID: #CWX-8921
                  </span>
                </div>

                {/* Interactive Availability Toggle */}
                <div className="flex items-center gap-2 no-print">
                  <span className="font-sans font-bold text-xs text-slate-300">AVAILABILITY:</span>
                  <button
                    type="button"
                    onClick={handleAvailabilityToggle}
                    title="Click to toggle availability"
                    className={`font-sans text-xs px-3 py-1 border-2 border-black flex items-center gap-1.5 transition-all shadow-retro-sm ${
                      formData.availability === 'Looking for Squad'
                        ? 'bg-emerald-500 text-black font-bold'
                        : 'bg-amber-400 text-black font-bold'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-black inline-block animate-ping" />
                    <span>{formData.availability}</span>
                  </button>
                </div>
              </div>

              {/* Identity & Bio Details */}
              <div className="flex flex-col md:flex-row items-start gap-5">
                {/* Framed Avatar with Sparkles */}
                <div className="relative flex-shrink-0 p-1.5 bg-surface-card border-3 border-black shadow-retro">
                  <Avatar name={formData.name} size={84} sparkles showFrame={false} />
                  <span className="absolute -bottom-2 -right-2 text-xs">✨</span>
                </div>

                {/* Edit Form or View Details */}
                <div className="flex-1 space-y-3 w-full">
                  {isEditMode ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans text-base">
                      <div>
                        <label className="font-sans font-semibold text-xs text-slate-300 block mb-1">
                          FULL NAME:
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          className="w-full bg-surface-card border-2 border-black px-3 py-2 text-white focus:outline-none focus:border-rose-400"
                        />
                      </div>
                      <div>
                        <label className="font-sans font-semibold text-xs text-slate-300 block mb-1">
                          ENGINEERING ROLE:
                        </label>
                        <input
                          type="text"
                          value={formData.role}
                          onChange={(e) =>
                            setFormData({ ...formData, role: e.target.value })
                          }
                          className="w-full bg-surface-card border-2 border-black px-3 py-2 text-white focus:outline-none focus:border-rose-400"
                        />
                      </div>
                      <div>
                        <label className="font-sans font-semibold text-xs text-slate-300 block mb-1">
                          UNIVERSITY / COLLEGE:
                        </label>
                        <input
                          type="text"
                          value={formData.university}
                          onChange={(e) =>
                            setFormData({ ...formData, university: e.target.value })
                          }
                          className="w-full bg-surface-card border-2 border-black px-3 py-2 text-white focus:outline-none focus:border-rose-400"
                        />
                      </div>
                      <div>
                        <label className="font-sans font-semibold text-xs text-slate-300 block mb-1">
                          LOCATION:
                        </label>
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) =>
                            setFormData({ ...formData, location: e.target.value })
                          }
                          className="w-full bg-surface-card border-2 border-black px-3 py-2 text-white focus:outline-none focus:border-rose-400"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="font-sans font-semibold text-xs text-slate-300 block mb-1">
                          BIOGRAPHY:
                        </label>
                        <textarea
                          rows={2}
                          value={formData.bio}
                          onChange={(e) =>
                            setFormData({ ...formData, bio: e.target.value })
                          }
                          className="w-full bg-surface-card border-2 border-black px-3 py-2 text-white focus:outline-none focus:border-rose-400"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-pixel text-xl md:text-2xl text-white">
                          {formData.name}
                        </h2>
                        <span className="text-emerald-300 font-sans font-bold text-xs flex items-center gap-1 bg-emerald-950/90 px-2 py-0.5 border border-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                          SIH 2025 Finalist
                        </span>
                      </div>

                      <p className="font-sans text-base text-rose-300 font-bold">
                        {formData.role}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-sm font-sans text-slate-200">
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <GraduationCap className="w-4 h-4 text-rose-300" />
                          {formData.university}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <MapPin className="w-4 h-4 text-orange-300" />
                          {formData.location}
                        </span>
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <Mail className="w-4 h-4 text-sky-300" />
                          {formData.email}
                        </span>
                      </div>

                      <p className="text-base font-sans text-slate-200 leading-relaxed pt-1 prose-measure">
                        "{formData.bio}"
                      </p>
                    </div>
                  )}

                  {/* Badges / Metrics Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-800">
                    <Badge variant="accent" size="sm" className="bg-[#f43f5e] text-white">
                      CREW SCORE: 98
                    </Badge>
                    <Badge variant="outline" size="sm">
                      RELIABILITY: 98%
                    </Badge>
                    <Badge variant="warning" size="sm">
                      3 HACKATHON WINS 🏆
                    </Badge>
                    <Badge variant="neutral" size="sm">
                      SIH ♀ QUOTA COMPLIANT
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* ==============================================================
                2. TECHNICAL SKILLS GRID (ICON TILES WITH PROFICIENCY)
               ============================================================== */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-pixel text-sm md:text-base text-rose-300">
                    VERIFIED TECHNICAL SKILLS
                  </h3>
                  <p className="text-sm font-sans text-slate-300">
                    Core technical competencies and algorithmic proficiencies.
                  </p>
                </div>
                <span className="font-sans font-bold text-xs text-slate-300">
                  {skills.length} VERIFIED TILES
                </span>
              </div>

              {/* Skill Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="p-3 bg-surface-sunken border-2 border-black flex flex-col justify-between space-y-2 shadow-retro-sm hover:border-rose-400 transition-colors relative group"
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-sans text-sm font-bold text-white truncate block">
                        {skill.name}
                      </span>
                      {isEditMode && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill.name)}
                          className="text-rose-300 hover:text-rose-200 font-sans text-xs px-1"
                          title={`Remove ${skill.name}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <div>
                      <span className="inline-block px-2 py-0.5 bg-rose-950/90 border border-rose-400/80 text-rose-200 font-sans font-semibold text-xs uppercase">
                        {skill.proficiency || 'Advanced'}
                      </span>
                      <span className="block text-xs font-sans text-slate-300 mt-1">
                        {skill.years ? `${skill.years} Yrs Exp` : '3 Yrs Exp'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Skill Panel (Visible in Edit Mode or via Toolbar) */}
              {isEditMode && (
                <div className="p-3.5 bg-surface-card border-2 border-black space-y-3 shadow-retro-sm">
                  <span className="font-sans font-bold text-xs text-rose-300 block">
                    + ADD NEW SKILL TILE:
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newSkillName}
                      onChange={(e) => setNewSkillName(e.target.value)}
                      placeholder="Skill name (e.g. PyTorch, Docker, Solidity)..."
                      className="flex-1 bg-surface-sunken border-2 border-black px-3 py-2 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-rose-400"
                    />
                    <select
                      value={newSkillProf}
                      onChange={(e) => setNewSkillProf(e.target.value)}
                      className="bg-surface-sunken border-2 border-black px-3 py-2 text-base font-sans text-white focus:outline-none focus:border-rose-400 cursor-pointer"
                    >
                      <option value="Expert">Expert</option>
                      <option value="Advanced">Advanced</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Beginner">Beginner</option>
                    </select>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      icon={<Plus className="w-3.5 h-3.5" />}
                      onClick={handleAddSkill}
                    >
                      Add Skill
                    </Button>
                  </div>

                  {/* Suggested Quick Add */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="font-sans font-bold text-xs text-slate-300">
                      SUGGESTIONS:
                    </span>
                    {suggestedSkills.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setNewSkillName(s);
                          setNewSkillProf('Advanced');
                        }}
                        className="text-xs font-sans bg-surface-sunken border border-neutral-700 px-2 py-0.5 text-slate-200 hover:text-white hover:border-rose-400"
                      >
                        +{s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <PixelDivider variant="mixed" count={9} />

            {/* ==============================================================
                3. EDUCATION (HORIZONTAL TIMELINE WITH DOTS)
               ============================================================== */}
            <div className="space-y-4">
              <div>
                <h3 className="font-pixel text-sm md:text-base text-rose-300">
                  ACADEMIC EDUCATION TIMELINE
                </h3>
                <p className="text-sm font-sans text-slate-300">
                  Chronological education background with institutional milestones.
                </p>
              </div>

              {/* Horizontal Timeline Component */}
              <div className="relative pt-4 pb-2 overflow-x-auto scrollbar-none">
                {/* Horizontal connecting retro line */}
                <div className="absolute top-8 left-6 right-6 h-1 bg-neutral-800 border-y border-black" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                  {education.map((item, idx) => (
                    <div
                      key={item.period}
                      className="p-4 bg-surface-sunken border-2 border-black space-y-2 shadow-retro-sm relative"
                    >
                      {/* Timeline Dot Marker */}
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3.5 h-3.5 border-2 border-black inline-block ${
                            item.active ? 'bg-rose-500 animate-pulse' : 'bg-slate-500'
                          }`}
                        />
                        <span className="font-sans text-xs text-rose-300 font-bold">
                          {item.period}
                        </span>
                      </div>

                      <h4 className="font-sans text-base font-bold text-white leading-snug">
                        {item.degree}
                      </h4>
                      <p className="font-sans text-sm text-slate-300">
                        {item.institution}
                      </p>
                      <span className="inline-block font-sans font-semibold text-xs text-emerald-300 bg-emerald-950/70 px-2 py-0.5 border border-emerald-500/70">
                        {item.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ==============================================================
                4. HACKATHON EXPERIENCE & QR PORTFOLIO BOX
               ============================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Experience & Hackathons Played */}
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <h3 className="font-pixel text-sm md:text-base text-rose-300">
                    HACKATHONS PLAYED & ROLES
                  </h3>
                  <p className="text-sm font-sans text-slate-300">
                    Past competition track record and verified achievements.
                  </p>
                </div>

                <div className="space-y-3">
                  {hackathons.map((h) => (
                    <div
                      key={h.event}
                      className="p-4 bg-surface-sunken border-2 border-black space-y-2 shadow-retro-sm hover:border-rose-400 transition-colors"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h4 className="font-pixel text-sm text-white flex items-center gap-2">
                            {h.event}
                            <span className="font-sans text-xs text-slate-300">
                              ({h.year})
                            </span>
                          </h4>
                          <p className="font-sans text-sm text-sky-300 mt-0.5">
                            {h.role} • Squad: {h.team}
                          </p>
                        </div>
                        <Badge variant="warning" size="sm">
                          🏆 {h.award}
                        </Badge>
                      </div>
                      <p className="text-xs font-sans text-slate-300">
                        Organized by {h.organizer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Col: QR Code Placeholder & Interests */}
              <div className="space-y-4">
                {/* QR Code Placeholder Box */}
                <div className="p-4 bg-surface-sunken border-2 border-black text-center space-y-3 shadow-retro-sm">
                  <span className="font-sans font-bold text-xs text-rose-300 block">
                    PORTFOLIO QR CODE
                  </span>

                  {/* Retro Pixel QR SVG Graphic */}
                  <div className="w-36 h-36 mx-auto bg-white p-2 border-2 border-black shadow-retro-sm flex items-center justify-center">
                    <svg
                      viewBox="0 0 25 25"
                      className="w-full h-full text-black fill-current"
                      shapeRendering="crispEdges"
                    >
                      {/* Corner 1 */}
                      <rect x="1" y="1" width="7" height="7" />
                      <rect x="2" y="2" width="5" height="5" fill="white" />
                      <rect x="3" y="3" width="3" height="3" />
                      {/* Corner 2 */}
                      <rect x="17" y="1" width="7" height="7" />
                      <rect x="18" y="2" width="5" height="5" fill="white" />
                      <rect x="19" y="3" width="3" height="3" />
                      {/* Corner 3 */}
                      <rect x="1" y="17" width="7" height="7" />
                      <rect x="2" y="18" width="5" height="5" fill="white" />
                      <rect x="3" y="19" width="3" height="3" />
                      {/* Random pixel matrix pattern */}
                      <rect x="10" y="2" width="2" height="2" />
                      <rect x="13" y="4" width="2" height="2" />
                      <rect x="10" y="7" width="3" height="2" />
                      <rect x="9" y="11" width="7" height="3" />
                      <rect x="11" y="16" width="3" height="3" />
                      <rect x="17" y="10" width="3" height="2" />
                      <rect x="21" y="12" width="3" height="3" />
                      <rect x="18" y="17" width="2" height="4" />
                      <rect x="22" y="19" width="2" height="2" />
                      <rect x="10" y="21" width="4" height="2" />
                    </svg>
                  </div>

                  <p className="text-xs font-sans text-slate-300 leading-snug">
                    Scan to view verified GitHub commit graph & on-chain badges
                  </p>
                </div>

                {/* Interests Section */}
                <div className="p-4 bg-surface-sunken border-2 border-black space-y-2.5 shadow-retro-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-sans font-bold text-xs text-orange-300 block">
                      CORE INTERESTS
                    </span>
                    <span className="font-sans text-xs text-slate-300">
                      {interests.length} Tags
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {interests.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 text-xs font-sans bg-surface-card border border-neutral-700 px-2.5 py-0.5 text-slate-200"
                      >
                        <span>{tag}</span>
                        {isEditMode && (
                          <button
                            type="button"
                            onClick={() => handleRemoveInterest(tag)}
                            className="text-rose-300 hover:text-rose-200 font-sans text-xs"
                          >
                            ✕
                          </button>
                        )}
                      </span>
                    ))}
                  </div>

                  {/* Add Interest in Edit Mode */}
                  {isEditMode && (
                    <div className="flex gap-1.5 pt-2 border-t border-neutral-800">
                      <input
                        type="text"
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        placeholder="Add interest tag..."
                        className="flex-1 bg-surface-card border border-neutral-700 px-2.5 py-1.5 text-sm font-sans text-white placeholder-slate-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddInterest}
                        className="btn-retro text-xs py-1 px-2.5"
                      >
                        Add
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
