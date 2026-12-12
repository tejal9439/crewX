import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { useAuthStore } from './store/authStore';
import { useNotificationStore } from './store/notificationStore';
import { useTeamStore } from './store/teamStore';

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const bootstrapSession = useAuthStore((s) => s.bootstrapSession);
  const fetchSquads = useTeamStore((s) => s.fetchSquads);
  const fetchCompetitions = useTeamStore((s) => s.fetchCompetitions);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);

  useEffect(() => {
    bootstrapSession();
    fetchCompetitions();
  }, [bootstrapSession, fetchCompetitions]);

  useEffect(() => {
    fetchSquads();
    if (isAuthenticated) {
      fetchNotifications();
    }
  }, [isAuthenticated, fetchSquads, fetchNotifications]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-surface-dark text-neutral-100 font-sans text-base selection:bg-amber-400 selection:text-black">
        <AppRoutes />
      </div>
    </BrowserRouter>
  );
}