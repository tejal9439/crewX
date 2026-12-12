import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { RetroWindow, Sticker, Badge } from '../components/retro';
import { Lock, UserPlus, LogIn } from 'lucide-react';

/**
 * ProtectedRoute Component
 * Guards private routes.
 * 
 * Rules:
 * - Guests CAN browse: competitions, competition details, and teammate directories.
 * - Guests CANNOT invite or join: creating teams, team tasks, and chat require a full account.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {boolean} [props.requireFullAccount=false] - If true, guests are blocked from this view
 */
export default function ProtectedRoute({
  children,
  requireFullAccount = false,
}) {
  const location = useLocation();
  const { isAuthenticated, isGuest } = useAuthStore();

  // If user is completely unauthenticated (neither logged in nor guest)
  if (!isAuthenticated && !isGuest) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If this specific action/page requires a full registered account (guests cannot join/create/chat)
  if (requireFullAccount && isGuest) {
    return (
      <div className="min-h-screen bg-surface-dark flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <RetroWindow
            title="Guest Access Restricted"
            tabLabel="AUTH REQUIRED"
            address="crewx.app/auth/guest-gate"
            accent="#f43f5e"
            status="Action blocked for guest session"
          >
            <div className="space-y-4 text-center py-4">
              <div className="flex justify-center mb-2">
                <Sticker color="#f43f5e" textColor="#ffffff" tilt={-3} sparkle>
                  MEMBERS ONLY !!!
                </Sticker>
              </div>

              <div className="w-12 h-12 mx-auto rounded-none bg-surface-sunken border-2 border-black flex items-center justify-center text-rose-500 shadow-retro">
                <Lock className="w-6 h-6" />
              </div>

              <div>
                <h2 className="font-pixel text-base text-white">
                  Full Account Required
                </h2>
                <p className="text-xs text-neutral-400 font-mono mt-2 max-w-sm mx-auto">
                  Guests are free to browse competitions and explore teammate synergy, but creating squads, joining rosters, and team chat require a registered developer profile.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t-2 border-black">
                <Link
                  to="/register"
                  state={{ from: location }}
                  className="btn-retro btn-retro-accent w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </Link>
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="btn-retro w-full sm:w-auto flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
              </div>
            </div>
          </RetroWindow>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
