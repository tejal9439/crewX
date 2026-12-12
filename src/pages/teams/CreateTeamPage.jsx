import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  LoadingBar,
} from '../../components/retro';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { useTeamStore } from '../../store/teamStore';
import { useNotificationStore } from '../../store/notificationStore';
import {
  Users,
  ShieldCheck,
  Sparkles,
  Plus,
  X,
  Send,
  Lock,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Trophy,
  Calendar,
  Layers,
  Palette,
} from 'lucide-react';

/**
 * CreateTeamPage Component
 * Palette: Green (#16a34a) and Yellow (#eab308)
 * Squad formation terminal: target competition, join policies, quota guidelines
 * (e.g. SIH 6 members + 1 female rule), required roles, and tech stack tags.
 */
export default function CreateTeamPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { createSquad, competitions, fetchCompetitions } = useTeamStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    if (competitions.length === 0) {
      fetchCompetitions();
    }
  }, [competitions.length, fetchCompetitions]);

  // Pre-selected competition if navigated from competition details
  const initialCompId = location.state?.competitionId || 'sih-2026';

  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    competitionId: initialCompId,
    joinPolicy: 'Request to Join',
    accent: '#2563eb',
  });

  const [vacantRoles, setVacantRoles] = useState([
    'Backend Architect',
    'AI / Computer Vision Specialist',
  ]);
  const [newRoleInput, setNewRoleInput] = useState('');

  const [requiredSkills, setRequiredSkills] = useState([
    'React',
    'Python',
    'Docker',
  ]);
  const [newSkillInput, setNewSkillInput] = useState('');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Selected Competition Object
  const selectedCompetition =
    competitions.find((c) => c.id === formData.competitionId) ||
    competitions[0] || {
      id: initialCompId,
      title: 'Competition',
      teamSize: '2 - 6 Members',
      quotaRule: 'Standard team rules apply.',
      deadline: '',
      maxMembers: 6,
    };

  // Accent Color Presets
  const accentPresets = [
    { name: 'Cobalt Blue', hex: '#2563eb' },
    { name: 'Royal Purple', hex: '#8b5cf6' },
    { name: 'Emerald Green', hex: '#16a34a' },
    { name: 'Rose Red', hex: '#f43f5e' },
    { name: 'Amber Gold', hex: '#eab308' },
    { name: 'Neon Cyan', hex: '#06b6d4' },
  ];

  // Common quick-add technical roles
  const suggestedRoles = [
    'Backend Architect',
    'AI / Computer Vision Specialist',
    'Frontend Lead',
    'Hardware & IoT Engineer',
    'DevOps / Cloud Architect',
    'Full Stack Developer',
    'Smart Contracts Engineer',
    'UI/UX Designer',
  ];

  // Add Vacant Role
  const handleAddRole = (roleToAdd) => {
    const trimmed = roleToAdd.trim();
    if (!trimmed) return;
    if (vacantRoles.includes(trimmed)) {
      setNewRoleInput('');
      return;
    }
    setVacantRoles([...vacantRoles, trimmed]);
    setNewRoleInput('');
    setErrors((prev) => ({ ...prev, roles: null }));
  };

  const handleRemoveRole = (roleToRemove) => {
    setVacantRoles(vacantRoles.filter((r) => r !== roleToRemove));
  };

  // Add Required Skill
  const handleAddSkill = (skillToAdd) => {
    const trimmed = skillToAdd.trim();
    if (!trimmed) return;
    if (requiredSkills.includes(trimmed)) {
      setNewSkillInput('');
      return;
    }
    setRequiredSkills([...requiredSkills, trimmed]);
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setRequiredSkills(requiredSkills.filter((s) => s !== skillToRemove));
  };

  // Form Validation
  const validate = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 3) {
      errs.name = 'Squad name must be at least 3 characters.';
    }
    if (!formData.tagline.trim() || formData.tagline.trim().length < 5) {
      errs.tagline = 'Tagline / mission must be at least 5 characters.';
    }
    if (vacantRoles.length === 0) {
      errs.roles = 'Please specify at least 1 required technical vacancy.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Submit Squad Creation
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const isSIH = selectedCompetition.id === 'sih-2026';
      const userIsFemale = user?.gender === 'female';

      const newSquadData = {
        name: formData.name.trim(),
        tagline: formData.tagline.trim(),
        competitionId: selectedCompetition.id,
        competitionTitle: selectedCompetition.title,
        captainId: user?.id || 'usr_001',
        captainName: user?.name || 'Tejal Sharma',
        avatarSeed: formData.name.trim(),
        accent: formData.accent,
        membersCount: 1, // Captain starts as first member
        maxMembers: selectedCompetition.maxMembers || 6,
        femaleQuotaMet: userIsFemale,
        quotaRule: selectedCompetition.quotaRule,
        joinPolicy: formData.joinPolicy,
        sprintProgress: 10,
        status: 'Recruiting',
        vacantRoles,
        requiredSkills,
        members: [
          {
            id: user?.id || 'usr_001',
            name: user?.name || 'Tejal Sharma',
            role: user?.role || 'Captain & Lead Engineer',
            isCaptain: true,
            gender: user?.gender || 'female',
          },
        ],
        tags: [selectedCompetition.title, 'New Squad', 'Recruiting'],
      };

      await createSquad(newSquadData);

      addNotification({
        type: 'squad_created',
        title: 'Squad Initialized',
        message: `${formData.name} was successfully registered for ${selectedCompetition.title}!`,
        priority: 'high',
      });

      navigate('/teams');
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to create squad.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-theme="create-team"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <Link to="/teams" className="text-slate-300 hover:text-white">
              Squads
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Create Squad
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#16a34a] text-white">
            THEME: GREEN & YELLOW
          </Badge>
        </div>

        {/* ==============================================================
            MAIN RETRO WINDOW CONTAINER
           ============================================================== */}
        <RetroWindow
          title="Squad Formation Terminal: Register Technical Squad"
          tabLabel="NEW_SQUAD.EXE"
          address="crewx.app/teams/create"
          accent="#16a34a"
          status="Quota Validation Engine Active • Ready to Assemble"
          className="shadow-retro-xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6 select-text">
            {/* Top Banner */}
            <div className="p-4 bg-surface-sunken border-2 border-black flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Sticker size="sm" color="#16a34a" textColor="#ffffff" tilt={-2} sparkle>
                    SQUAD BUILDER
                  </Sticker>
                  <h2 className="font-pixel text-base md:text-lg text-white">
                    Assemble Your Dream Hackathon Roster
                  </h2>
                </div>
                <p className="text-base text-slate-300 font-sans prose-measure">
                  Configure competition regulatory rules, vacant roles, join policies, and recruit high-synergy builders.
                </p>
              </div>

              <div className="text-right font-sans text-sm text-slate-300 flex-shrink-0">
                <span>Captain: </span>
                <span className="text-white font-bold">{user?.name || 'Tejal Sharma'}</span>
              </div>
            </div>

            {errors.submit && (
              <div className="p-3 bg-rose-950 border-2 border-rose-500 text-rose-100 font-sans text-sm flex items-center gap-2 shadow-retro">
                <AlertTriangle className="w-4 h-4 text-rose-300 flex-shrink-0" />
                <span>{errors.submit}</span>
              </div>
            )}

            {/* Step 1: Competition Target Selection */}
            <div className="space-y-2">
              <label className="font-pixel text-sm text-white block">
                1. SELECT TARGET COMPETITION:
              </label>
              <select
                value={formData.competitionId}
                onChange={(e) =>
                  setFormData({ ...formData, competitionId: e.target.value })
                }
                className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base font-sans text-white focus:outline-none focus:border-accent cursor-pointer"
              >
                {competitions.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.title} ({comp.teamSize} • Deadline: {comp.deadline})
                  </option>
                ))}
              </select>
            </div>

            {/* Regulatory Quota Guidelines Card (Dynamically updates based on competition) */}
            <div className="p-4 bg-surface-sunken border-2 border-black space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-sans font-bold text-xs text-yellow-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-yellow-300" />
                  REGULATORY QUOTA GUIDELINES
                </span>
                <Badge variant="warning" size="sm">
                  {selectedCompetition.teamSize}
                </Badge>
              </div>

              <p className="font-sans text-base text-slate-200 leading-relaxed prose-measure">
                {selectedCompetition.quotaRule}
              </p>

              {/* Special Smart India Hackathon Alert */}
              {selectedCompetition.id === 'sih-2026' && (
                <div className="p-3 bg-yellow-950/60 border border-yellow-400/80 text-sm font-sans text-yellow-100 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-yellow-300 flex-shrink-0 mt-1" />
                  <div>
                    <span className="font-bold">SIH Mandatory Rule Check:</span>
                    <span>
                      {' '}
                      Squad roster must consist of exactly 6 members, including at least one female teammate. CrewX automatically enforces this quota before submission approval.
                    </span>
                  </div>
                </div>
              )}
            </div>

            <PixelDivider variant="mixed" count={9} />

            {/* Step 2: Squad Identity */}
            <div className="space-y-4">
              <h3 className="font-pixel text-sm md:text-base text-white">
                2. SQUAD IDENTITY & BRANDING:
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Squad Name */}
                <div className="space-y-1.5">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    SQUAD NAME *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g. ByteForce Alpha, NeuralNodes, VoltVanguard"
                    className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                    required
                  />
                  {errors.name && (
                    <span className="text-xs font-sans text-rose-300">
                      {errors.name}
                    </span>
                  )}
                </div>

                {/* Join Policy */}
                <div className="space-y-1.5">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    JOIN POLICY
                  </label>
                  <select
                    value={formData.joinPolicy}
                    onChange={(e) =>
                      setFormData({ ...formData, joinPolicy: e.target.value })
                    }
                    className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base font-sans text-white focus:outline-none focus:border-accent cursor-pointer"
                  >
                    <option value="Request to Join">Request to Join (Captain Approves)</option>
                    <option value="Open Application">Open Application (Public Pool)</option>
                    <option value="Invite Only">Invite Only (Strict Gated)</option>
                  </select>
                </div>

                {/* Tagline / Mission */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    MISSION STATEMENT / TAGLINE *
                  </label>
                  <input
                    type="text"
                    value={formData.tagline}
                    onChange={(e) =>
                      setFormData({ ...formData, tagline: e.target.value })
                    }
                    placeholder="e.g. Building autonomous computer-vision warehouse robotics for Smart India Hackathon 2026."
                    className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                    required
                  />
                  {errors.tagline && (
                    <span className="text-xs font-sans text-rose-300">
                      {errors.tagline}
                    </span>
                  )}
                </div>

                {/* Squad Accent Color Palette */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="font-sans font-semibold text-sm text-slate-200 block">
                    SQUAD THEME ACCENT COLOR:
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {accentPresets.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setFormData({ ...formData, accent: preset.hex })}
                        className={`flex items-center gap-2 px-3 py-1.5 border-2 border-black font-sans font-semibold text-xs transition-all ${
                          formData.accent === preset.hex
                            ? 'bg-white text-black font-bold -translate-y-0.5 shadow-retro-sm'
                            : 'bg-surface-sunken text-slate-200 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 border border-black inline-block"
                          style={{ backgroundColor: preset.hex }}
                        />
                        <span>{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <PixelDivider variant="mixed" count={9} />

            {/* Step 3: Required Roles & Vacancies */}
            <div className="space-y-4">
              <div>
                <h3 className="font-pixel text-sm md:text-base text-white">
                  3. PRIORITY ROLES NEEDED (+25% SYNERGY FACTOR):
                </h3>
                <p className="text-sm text-slate-300 font-sans mt-1">
                  Specify open engineering vacancies to guide CrewX's synergy matching engine.
                </p>
              </div>

              {/* Current Role Vacancies Tags */}
              <div className="flex flex-wrap gap-2">
                {vacantRoles.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1.5 bg-surface-sunken border-2 border-black px-3 py-1 text-sm font-sans text-white shadow-retro-sm"
                  >
                    <span>{role}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRole(role)}
                      className="text-rose-300 hover:text-rose-200 font-sans text-sm ml-1"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
              {errors.roles && (
                <span className="text-xs font-sans text-rose-300 block">
                  {errors.roles}
                </span>
              )}

              {/* Add Custom Role Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newRoleInput}
                  onChange={(e) => setNewRoleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddRole(newRoleInput);
                    }
                  }}
                  placeholder="Type custom role vacancy (e.g. SLAM Robotics Engineer)..."
                  className="flex-1 bg-surface-sunken border-2 border-black p-2.5 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                />
                <Button
                  type="button"
                  variant="retro"
                  size="sm"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  onClick={() => handleAddRole(newRoleInput)}
                >
                  Add Vacancy
                </Button>
              </div>

              {/* Quick Suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-sans font-bold text-xs text-slate-300">
                  SUGGESTIONS:
                </span>
                {suggestedRoles.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleAddRole(r)}
                    className="text-xs font-sans bg-surface-sunken border border-neutral-700 px-2 py-0.5 text-slate-200 hover:text-white hover:border-accent"
                  >
                    +{r}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Required Skills Stack */}
            <div className="space-y-3">
              <label className="font-pixel text-sm text-white block">
                4. TARGET TECHNICAL STACK (+20% COMPLEMENTARITY):
              </label>

              <div className="flex flex-wrap gap-1.5">
                {requiredSkills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 bg-surface-sunken border border-neutral-700 px-2.5 py-1 text-sm font-sans text-slate-100"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(s)}
                      className="text-slate-300 hover:text-rose-300 font-sans text-xs"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(newSkillInput);
                    }
                  }}
                  placeholder="Add skill tag (e.g. PyTorch, ROS2, FastAPI)..."
                  className="flex-1 bg-surface-sunken border-2 border-black p-2.5 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-accent"
                />
                <Button
                  type="button"
                  variant="retro"
                  size="sm"
                  onClick={() => handleAddSkill(newSkillInput)}
                >
                  Add Skill
                </Button>
              </div>
            </div>

            {/* Submit Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t-2 border-black">
              <Link to="/teams" className="w-full sm:w-auto">
                <Button type="button" variant="retro" size="md" className="w-full sm:w-auto">
                  Cancel
                </Button>
              </Link>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSubmitting}
                icon={<Send className="w-4 h-4" />}
                className="w-full sm:w-auto bg-[#16a34a] text-white hover:bg-emerald-500"
              >
                {isSubmitting ? 'Registering Squad...' : 'Initialize & Deploy Squad'}
              </Button>
            </div>
          </form>
        </RetroWindow>
      </div>
    </div>
  );
}
