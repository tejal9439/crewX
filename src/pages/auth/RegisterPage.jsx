import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RetroWindow, Sticker, Badge, Avatar } from '../../components/retro';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import {
  User,
  Mail,
  Lock,
  GraduationCap,
  Sparkles,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  Shield,
} from 'lucide-react';

/**
 * RegisterPage Component
 * Palette: Lime (#84cc16) and Emerald (#10b981)
 * Enforces validation, primary role, max 5 verified skills, and guest alternatives.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, loginAsGuest } = useAuthStore();
  const { addNotification } = useNotificationStore();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Frontend Engineer',
    gender: 'female',
    university: '',
    agreeTerms: false,
  });

  const [selectedSkills, setSelectedSkills] = useState([
    'React',
    'Tailwind CSS',
  ]);
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Common quick-add technical skills
  const suggestedSkills = [
    'React',
    'Django',
    'Python',
    'FastAPI',
    'Tailwind CSS',
    'PyTorch',
    'TypeScript',
    'PostgreSQL',
    'Docker',
    'ESP32',
    'ROS2',
    'Solidity',
    'Figma',
    'Flutter',
    'AWS',
  ];

  // Add skill with MAX 5 restriction
  const handleAddSkill = (skillToAdd) => {
    const trimmed = skillToAdd.trim();
    if (!trimmed) return;

    if (selectedSkills.includes(trimmed)) {
      setSkillInput('');
      return;
    }

    if (selectedSkills.length >= 5) {
      setErrors((prev) => ({
        ...prev,
        skills: 'Strict Quota: Maximum 5 core skills allowed per developer profile!',
      }));
      return;
    }

    setSelectedSkills([...selectedSkills, trimmed]);
    setSkillInput('');
    setErrors((prev) => ({ ...prev, skills: null }));
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSelectedSkills(selectedSkills.filter((s) => s !== skillToRemove));
    setErrors((prev) => ({ ...prev, skills: null }));
  };

  // Form Validation
  const validate = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Full Name must be at least 2 characters.';
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = 'Please provide a valid college or personal email address.';
    }
    if (!formData.password || formData.password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    }
    if (selectedSkills.length === 0) {
      errs.skills = 'Select at least 1 verified skill.';
    }
    if (selectedSkills.length > 5) {
      errs.skills = 'Maximum 5 skills allowed.';
    }
    if (!formData.university.trim()) {
      errs.university = 'Please specify your University / College name.';
    }
    if (!formData.agreeTerms) {
      errs.agreeTerms = 'You must agree to the Hackathon Honor Code.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setErrors({});
    setIsSubmitting(true);
    try {
      await register({
        ...formData,
        skills: selectedSkills.map((s) => ({ name: s, proficiency: 'Advanced' })),
      });

      addNotification({
        title: 'Account Registered',
        message: 'Welcome to CrewX! Your profile is verified and active.',
        type: 'alert',
      });

      navigate('/dashboard');
    } catch (err) {
      const apiFields = err?.fields && typeof err.fields === 'object' ? err.fields : {};
      const mappedFields = { ...apiFields };
      if (apiFields.full_name && !apiFields.name) mappedFields.name = apiFields.full_name;
      if (apiFields.role_title && !apiFields.role) mappedFields.role = apiFields.role_title;
      if (apiFields.non_field_errors) mappedFields.form = apiFields.non_field_errors;

      setErrors((prev) => ({
        ...prev,
        ...mappedFields,
        form: mappedFields.form || err.message || 'Registration failed. Please check credentials.',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-theme="register"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Register Developer
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#84cc16] text-black">
            THEME: LIME & EMERALD
          </Badge>
        </div>

        {/* Main Retro Window Form */}
        <RetroWindow
          title="Developer Profile Registration Protocol"
          tabLabel="REGISTER.EXE"
          address="crewx.app/register"
          accent="#84cc16"
          status="Input Validation Active • TLS 1.3"
          className="shadow-retro-xl"
        >
          <form onSubmit={handleSubmit} className="space-y-5 select-text">
            {/* Header Banner */}
            <div className="p-4 bg-surface-sunken border-2 border-black flex items-center justify-between gap-3 shadow-inner">
              <div>
                <Sticker size="sm" color="#84cc16" textColor="#000000" tilt={-2} sparkle>
                  VERIFIED BUILDER
                </Sticker>
                <h1 className="font-pixel text-lg md:text-xl text-white mt-2">
                  Create Developer Profile
                </h1>
                <p className="text-sm text-slate-300 font-sans mt-1">
                  Enters you into the skill synergy matrix for Smart India Hackathon & top hackathons.
                </p>
              </div>

              <Avatar
                name={formData.name || 'Hacker'}
                size={54}
                sparkles
                className="hidden sm:inline-block"
              />
            </div>

            {errors.form && (
              <div className="p-3 bg-red-950/60 border-2 border-red-500 text-sm text-red-200 font-sans flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-300 flex-shrink-0" />
                <span>{errors.form}</span>
              </div>
            )}

            {/* 1. Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-sans font-semibold text-slate-200">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Tejal Sharma"
                  className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-lime-400"
                />
                {errors.name && (
                  <span className="text-xs text-rose-300 font-sans block">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-sans font-semibold text-slate-200">
                  University / College Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="tejal@university.edu"
                  className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-lime-400"
                />
                {errors.email && (
                  <span className="text-xs text-rose-300 font-sans block">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            {/* 2. Password & Role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-sans font-semibold text-slate-200">
                  Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-lime-400"
                />
                {errors.password && (
                  <span className="text-xs text-rose-300 font-sans block">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-sans font-semibold text-slate-200">
                  Primary Technical Role *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white focus:outline-none focus:border-lime-400"
                >
                  <option value="Frontend Engineer">Frontend Engineer</option>
                  <option value="Backend Architect">Backend Architect</option>
                  <option value="Full Stack Engineer">Full Stack Engineer</option>
                  <option value="UI/UX & Product Designer">UI/UX & Product Designer</option>
                  <option value="AI / ML Researcher">AI / ML Researcher</option>
                  <option value="Embedded / Robotics Engineer">Embedded / Robotics Engineer</option>
                  <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                  <option value="Smart Contract / Web3 Dev">Smart Contract / Web3 Dev</option>
                  <option value="Cloud DevOps / SRE">Cloud DevOps / SRE</option>
                </select>
                {errors.role && (
                  <span className="text-xs text-rose-300 font-sans block">
                    {errors.role}
                  </span>
                )}
              </div>
            </div>

            {/* 3. Skills Selection with Strict Max 5 Limit */}
            <div className="p-3.5 bg-surface-sunken border-2 border-black space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <label className="block text-sm font-sans font-bold text-lime-300">
                    Core Skills Selection (Max 5) *
                  </label>
                  <span className="text-xs text-slate-300 font-sans">
                    Curate your top technical specializations for accurate synergy pairing.
                  </span>
                </div>
                <Badge
                  variant={selectedSkills.length === 5 ? 'warning' : 'accent'}
                  size="sm"
                  className="bg-lime-500 text-black font-bold"
                >
                  {selectedSkills.length} / 5 SELECTED
                </Badge>
              </div>

              {/* Selected Skill Tags */}
              <div className="flex flex-wrap gap-2 min-h-[36px] p-2 bg-surface-dark border border-neutral-700">
                {selectedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-lime-400 text-black border border-black text-xs font-sans font-bold shadow-sm"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="p-0.5 hover:bg-black hover:text-white transition-colors"
                      title={`Remove ${skill}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>

              {errors.skills && (
                <span className="text-xs text-rose-300 font-sans block">
                  {errors.skills}
                </span>
              )}

              {/* Add Custom Skill Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(skillInput);
                    }
                  }}
                  placeholder="Type a skill and press Add (e.g. 'Kubernetes', 'FastAPI')..."
                  className="flex-1 px-3 py-2 bg-surface-dark border border-neutral-700 text-sm font-sans text-white placeholder-slate-400 focus:outline-none focus:border-lime-400"
                />
                <Button
                  variant="retro"
                  size="sm"
                  onClick={() => handleAddSkill(skillInput)}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add
                </Button>
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs font-sans font-semibold text-slate-300 mr-1">
                  Suggestions:
                </span>
                {suggestedSkills.slice(0, 8).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleAddSkill(s)}
                    disabled={selectedSkills.includes(s) || selectedSkills.length >= 5}
                    className="px-2 py-0.5 text-xs font-sans bg-surface-elevated border border-neutral-700 text-slate-200 hover:text-lime-300 hover:border-lime-400 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    +{s}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. University & Gender (Quota requirements) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-sans font-semibold text-slate-200">
                  University / College *
                </label>
                <input
                  type="text"
                  value={formData.university}
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  placeholder="e.g. Bangalore University / IIT"
                  className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-lime-400"
                />
                {errors.university && (
                  <span className="text-xs text-rose-300 font-sans block">
                    {errors.university}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-sans font-semibold text-slate-200">
                  Gender (For SIH Quota Rules)
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white focus:outline-none focus:border-lime-400"
                >
                  <option value="female">Female (Fulfills SIH 1-Female Quota)</option>
                  <option value="male">Male</option>
                  <option value="non_binary">Non-binary / Other</option>
                </select>
                {errors.gender && (
                  <span className="text-xs text-rose-300 font-sans block">
                    {errors.gender}
                  </span>
                )}
              </div>
            </div>

            {/* 5. Honor Code Checkbox */}
            <div className="space-y-1 pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                  className="mt-1 accent-lime-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-sm text-slate-200 font-sans leading-relaxed">
                  I agree to the Hackathon Code of Honor and commit to attending my registered squads sprints without unexcused abandonment.
                </span>
              </label>
              {errors.agreeTerms && (
                <span className="text-xs text-rose-300 font-sans block pl-6">
                  {errors.agreeTerms}
                </span>
              )}
            </div>

            {/* 6. Form Submission Buttons */}
            <div className="pt-3 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-3">
              <Link to="/login" className="text-sm text-lime-300 hover:underline font-sans font-medium">
                Already registered? Sign In →
              </Link>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant="retro"
                  size="sm"
                  onClick={() => {
                    loginAsGuest();
                    navigate('/competitions');
                  }}
                >
                  Guest Mode
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  className="!bg-[#84cc16] !text-black font-bold shadow-retro-sm"
                >
                  Register Profile
                </Button>
              </div>
            </div>
          </form>
        </RetroWindow>
      </div>
    </div>
  );
}
