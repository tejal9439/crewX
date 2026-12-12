import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { RetroWindow, Sticker, Badge, Avatar } from '../../components/retro';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Github,
  GraduationCap,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Shield,
  KeyRound,
} from 'lucide-react';

/**
 * LoginPage Component
 * Palette: Magenta (#d946ef) and Pink (#ec4899)
 * Features show/hide password toggle, remember me, GitHub/University ID fast sign-in,
 * and Guest Observer mode.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithGitHub, loginAsGuest } = useAuthStore();

  const [email, setEmail] = useState('tejal@crewx.app');
  const [password, setPassword] = useState('hackathon2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect destination after login
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please provide your email and password.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await login({ email, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFastGitHubLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      await loginWithGitHub({ email: 'tejal@crewx.app', name: 'Tejal Sharma' });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'GitHub OAuth sign-in failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = () => {
    loginAsGuest();
    navigate('/competitions', { replace: true });
  };

  return (
    <div
      data-theme="login"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-md mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Terminal Login
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#d946ef] text-white">
            THEME: MAGENTA & PINK
          </Badge>
        </div>

        {/* Main Retro Window Container */}
        <RetroWindow
          title="Security Terminal: Developer Authentication"
          tabLabel="LOGIN.EXE"
          address="crewx.app/login"
          accent="#d946ef"
          status="Terminal Encrypted • AES-256"
          className="shadow-retro-xl"
        >
          <div className="space-y-5 select-text">
            {/* Header Identity Badge */}
            <div className="p-4 bg-surface-sunken border-2 border-black flex items-center justify-between gap-3 shadow-inner">
              <div>
                <Sticker size="sm" color="#d946ef" textColor="#ffffff" tilt={-2} sparkle>
                  CREWX ACCESS
                </Sticker>
                <h1 className="font-pixel text-lg md:text-xl text-white mt-2">
                  Sign In to Workspace
                </h1>
                <p className="text-sm text-slate-300 font-sans mt-1">
                  Access your active hackathon squads, sprint tasks, and team chat.
                </p>
              </div>

              <div className="w-12 h-12 bg-pink-500/20 border-2 border-pink-400 flex items-center justify-center text-pink-300 shadow-retro-sm flex-shrink-0">
                <KeyRound className="w-6 h-6 animate-pulse" />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-950/60 border-2 border-red-500 text-sm text-red-200 font-sans flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-300 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Fast 1-Click OAuth Sign-In Buttons */}
            <div className="space-y-2">
              <span className="text-xs font-sans font-bold text-pink-300 uppercase tracking-wide block">
                Quick Single-Click Sign In:
              </span>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="retro"
                  size="sm"
                  onClick={handleFastGitHubLogin}
                  icon={<Github className="w-3.5 h-3.5" />}
                  className="w-full justify-center"
                >
                  GitHub ID
                </Button>
                <Button
                  variant="retro"
                  size="sm"
                  onClick={handleFastGitHubLogin}
                  icon={<GraduationCap className="w-3.5 h-3.5 text-pink-300" />}
                  className="w-full justify-center"
                >
                  College SSO
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2 my-2 text-slate-300 font-sans text-xs font-medium">
              <div className="flex-1 h-px bg-neutral-700" />
              <span>OR EMAIL & PASSWORD</span>
              <div className="flex-1 h-px bg-neutral-700" />
            </div>

            {/* Standard Credential Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email / University ID */}
              <div className="space-y-1.5">
                <label className="block text-sm font-sans font-semibold text-slate-200">
                  Email / University ID
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-pink-300" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tejal@crewx.app"
                    className="w-full pl-9 pr-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-pink-400 shadow-inner"
                  />
                </div>
              </div>

              {/* Password with Show / Hide Toggle */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-sans font-semibold text-slate-200">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-xs font-sans font-semibold text-pink-300 hover:text-pink-200 flex items-center gap-1"
                  >
                    {showPassword ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show Password</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-pink-300" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-pink-400 shadow-inner"
                  />
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-sm font-sans text-slate-200">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-pink-500 w-4 h-4 cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  onClick={() => alert('Password reset link sent to registered email!')}
                  className="text-pink-300 hover:underline font-medium"
                >
                  Forgot password?
                </button>
              </div>

              {/* Sign In Button */}
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full !bg-[#d946ef] !text-white font-bold shadow-retro-sm"
              >
                Sign In to Workspace
              </Button>
            </form>

            {/* Guest Alternative Option */}
            <div className="p-3.5 bg-surface-sunken border-2 border-black flex items-center justify-between gap-3 text-sm font-sans">
              <div>
                <span className="font-semibold text-white block">
                  Want to explore without signing up?
                </span>
                <span className="text-xs text-slate-300">
                  Browse open competitions & teammates as guest.
                </span>
              </div>

              <Button
                variant="retro"
                size="sm"
                onClick={handleGuestLogin}
                className="flex-shrink-0"
              >
                Guest Mode →
              </Button>
            </div>

            {/* Register Link */}
            <div className="text-center pt-2 border-t border-neutral-800 text-sm font-sans text-slate-300">
              Don't have a CrewX profile yet?{' '}
              <Link to="/register" className="text-pink-300 font-bold hover:underline">
                Register Free →
              </Link>
            </div>
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
