import React from 'react';
import { Routes, Route } from 'react-router-dom';
import NotFoundPage from '../pages/public/NotFoundPage';
import ProtectedRoute from './ProtectedRoute';
import { PublicLayout, DesktopLayout } from '../components/layout';

import HomePage from '../pages/public/HomePage';
import AboutPage from '../pages/public/AboutPage';
import BrowseCompetitionsPage from '../pages/public/BrowseCompetitionsPage';
import CompetitionDetailsPage from '../pages/public/CompetitionDetailsPage';
import ContactUsPage from '../pages/public/ContactUsPage';
import RegisterPage from '../pages/auth/RegisterPage';
import LoginPage from '../pages/auth/LoginPage';
import FindTeammatesPage from '../pages/public/FindTeammatesPage';
import RecommendedPage from '../pages/public/RecommendedPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ProfilePage from '../pages/profile/ProfilePage';
import CreateTeamPage from '../pages/teams/CreateTeamPage';
import MyTeamsPage from '../pages/teams/MyTeamsPage';
import TeamChatPage from '../pages/teams/TeamChatPage';
import TeamTasksPage from '../pages/teams/TeamTasksPage';
import NotificationsPage from '../pages/dashboard/NotificationsPage';
import RatingsAndScorePage from '../pages/reputation/RatingsAndScorePage';
import HistoryPage from '../pages/reputation/HistoryPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* ============================================================
          PUBLIC ROUTES (Wrapped in retro browser PublicLayout)
         ============================================================ */}
      <Route element={<PublicLayout />}>
        {/* 1. Home / Room Landing Page */}
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />

        {/* 2. About */}
        <Route path="/about" element={<AboutPage />} />

        {/* 3. Browse Competitions */}
        <Route path="/competitions" element={<BrowseCompetitionsPage />} />

        {/* 4. Competition Details */}
        <Route path="/competitions/:id" element={<CompetitionDetailsPage />} />

        {/* 5. Register */}
        <Route path="/register" element={<RegisterPage />} />

        {/* 6. Login */}
        <Route path="/login" element={<LoginPage />} />

        {/* 7. Contact Us */}
        <Route path="/contact" element={<ContactUsPage />} />

        {/* 10. Find Teammates (Browsing allowed for guests) */}
        <Route path="/teammates" element={<FindTeammatesPage />} />

        {/* 11. Recommended (Browsing allowed for guests) */}
        <Route path="/recommended" element={<RecommendedPage />} />
      </Route>

      {/* ============================================================
          LOGGED-IN APPLICATION WORKSPACE (DesktopLayout)
         ============================================================ */}
      <Route element={<DesktopLayout />}>
        {/* 8. Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* 9. My Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* 12. Create Team (Guests CANNOT access) */}
        <Route
          path="/teams/create"
          element={
            <ProtectedRoute requireFullAccount>
              <CreateTeamPage />
            </ProtectedRoute>
          }
        />

        {/* 13. My Teams (Guests CANNOT access) */}
        <Route
          path="/teams"
          element={
            <ProtectedRoute requireFullAccount>
              <MyTeamsPage />
            </ProtectedRoute>
          }
        />

        {/* 14. Team Chat (Guests CANNOT access) */}
        <Route
          path="/teams/chat"
          element={
            <ProtectedRoute requireFullAccount>
              <TeamChatPage />
            </ProtectedRoute>
          }
        />

        {/* 15. Team Tasks (Guests CANNOT access) */}
        <Route
          path="/teams/tasks"
          element={
            <ProtectedRoute requireFullAccount>
              <TeamTasksPage />
            </ProtectedRoute>
          }
        />

        {/* 16. Notifications */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />

        {/* 17. Ratings and Score */}
        <Route
          path="/reputation"
          element={
            <ProtectedRoute>
              <RatingsAndScorePage />
            </ProtectedRoute>
          }
        />

        {/* 18. History & Portfolio */}
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* 404 Fallback Route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
