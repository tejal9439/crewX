import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  Avatar,
} from '../../components/retro';
import { Button, EmptyState } from '../../components/common';
import { useNotificationStore } from '../../store/notificationStore';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  UserPlus,
  CheckSquare,
  Sparkles,
  Award,
  ShieldCheck,
  Check,
  X,
  ExternalLink,
  Trash2,
  RotateCcw,
} from 'lucide-react';

/**
 * NotificationsPage Component
 * Palette: Red-Orange Alert Accents (#ff4500 and #f97316)
 * Filter tabs, actionable buttons (Accept/Decline, View Task, View Match),
 * and Mark All as Read functionality.
 */
export default function NotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
    acceptInvitation,
    declineInvitation,
  } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const [activeTab, setActiveTab] = useState('all');
  const [toastMessage, setToastMessage] = useState(null);

  // Tabs configuration
  const tabs = [
    { id: 'all', label: 'All Alerts', count: notifications.length },
    {
      id: 'unread',
      label: 'Unread',
      count: notifications.filter((n) => !n.read).length,
    },
    {
      id: 'invite',
      label: 'Squad Invites',
      count: notifications.filter((n) => n.type === 'invite').length,
    },
    {
      id: 'task',
      label: 'Tasks & Sprints',
      count: notifications.filter((n) => n.type === 'task').length,
    },
    {
      id: 'quota',
      label: 'System & Quota',
      count: notifications.filter((n) => n.type === 'quota' || n.type === 'alert' || n.type === 'system').length,
    },
  ];

  // Filtered notifications
  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return !n.read;
    if (activeTab === 'invite') return n.type === 'invite';
    if (activeTab === 'task') return n.type === 'task';
    if (activeTab === 'quota') return n.type === 'quota' || n.type === 'alert' || n.type === 'system';
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleAcceptInvite = async (id, teamName) => {
    try {
      await acceptInvitation(id);
      setToastMessage(`Accepted invitation to join ${teamName || 'the squad'}!`);
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setToastMessage(err.message || 'Could not accept invitation.');
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleDeclineInvite = async (id) => {
    try {
      await declineInvitation(id);
      setToastMessage('Declined squad invitation.');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      setToastMessage(err.message || 'Could not decline invitation.');
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  // Icon Resolver
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'invite':
        return <UserPlus className="w-4 h-4 text-sky-400" />;
      case 'alert':
      case 'quota':
        return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      case 'task':
        return <CheckSquare className="w-4 h-4 text-emerald-400" />;
      case 'synergy':
        return <Sparkles className="w-4 h-4 text-yellow-400" />;
      case 'rating':
        return <Award className="w-4 h-4 text-purple-400" />;
      default:
        return <Bell className="w-4 h-4 text-orange-400" />;
    }
  };

  return (
    <div
      data-theme="notifications"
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
            <span className="text-accent font-pixel uppercase font-bold">
              Notifications Dispatch
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#ff4500] text-white">
            THEME: RED-ORANGE ALERT
          </Badge>
        </div>

        {/* Success Toast */}
        {toastMessage && (
          <div
            role="status"
            className="p-3 bg-orange-950 border-3 border-orange-500 text-orange-200 font-pixel text-xs shadow-retro flex items-center justify-between animate-fade-in"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-orange-400" />
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-orange-400 font-mono text-xs px-2 hover:bg-orange-900"
            >
              ✕
            </button>
          </div>
        )}

        {/* ==============================================================
            MAIN RETRO WINDOW
           ============================================================== */}
        <RetroWindow
          title="Notifications Dispatch & Transmissions"
          tabLabel="DISPATCH.EXE"
          address="crewx.app/notifications"
          accent="#ff4500"
          status={`${unreadCount} Unread Transmissions • Real-Time Event Stream`}
          className="shadow-retro-xl"
        >
          <div className="space-y-4 select-text">
            {/* Top Toolbar */}
            <div className="p-3.5 bg-surface-sunken border-2 border-black flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner">
              <div className="flex flex-wrap items-center gap-2.5">
                <Sticker size="sm" color="#ff4500" textColor="#ffffff" tilt={-2} sparkle>
                  INBOX DISPATCH
                </Sticker>
                <span className="font-sans font-bold text-base text-white">
                  {unreadCount === 0 ? 'All transmissions caught up!' : `${unreadCount} Actionable Alerts Pending`}
                </span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {unreadCount > 0 && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    icon={<Check className="w-3.5 h-3.5" />}
                    onClick={markAllAsRead}
                    className="bg-[#ff4500] text-white hover:bg-orange-600"
                  >
                    Mark All as Read
                  </Button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 border-b-2 border-black pb-2">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`font-sans font-semibold text-xs px-3 py-1.5 border-2 border-black flex items-center gap-1.5 transition-all ${
                      isActive
                        ? 'bg-[#ff4500] text-white font-bold shadow-retro-sm -translate-y-0.5'
                        : 'bg-surface-sunken text-slate-200 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-xs px-1.5 font-sans font-bold ${
                        isActive ? 'bg-black/40 text-white' : 'bg-surface-card text-slate-200'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Notifications Feed */}
            {filteredNotifications.length === 0 ? (
              <EmptyState
                title="NO NOTIFICATIONS FOUND"
                description={`There are currently no notifications in the "${tabs.find((t) => t.id === activeTab)?.label}" tab.`}
                actionLabel="View All Alerts"
                onAction={() => setActiveTab('all')}
              />
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((ntf) => {
                  const isUnread = !ntf.read;

                  return (
                    <div
                      key={ntf.id}
                      className={`p-4 border-2 border-black shadow-retro-sm transition-all space-y-3 ${
                        isUnread
                          ? 'bg-surface-card border-orange-500/80 shadow-retro'
                          : 'bg-surface-sunken opacity-90'
                      }`}
                    >
                      {/* Row 1: Header (Icon, Title, Timestamp, Dismiss) */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 bg-surface-sunken border-2 border-black flex items-center justify-center flex-shrink-0"
                            style={{ borderColor: ntf.accent || '#ff4500' }}
                          >
                            {getNotificationIcon(ntf.type)}
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-pixel text-sm md:text-base text-white">
                                {ntf.title}
                              </h4>
                              {isUnread && (
                                <span className="w-2 h-2 rounded-full bg-orange-500 inline-block animate-ping" />
                              )}
                              <Badge variant="neutral" size="sm">
                                {ntf.type}
                              </Badge>
                            </div>
                            <span className="text-xs font-sans text-slate-300">
                              {ntf.timestamp}
                            </span>
                          </div>
                        </div>

                        {/* Top Right Actions */}
                        <div className="flex items-center gap-2">
                          {isUnread && (
                            <button
                              type="button"
                              onClick={() => markAsRead(ntf.id)}
                              className="font-sans font-semibold text-xs text-slate-200 hover:text-white px-2 py-1 border border-neutral-600 hover:border-black"
                              title="Mark this alert as read"
                            >
                              Mark Read
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => removeNotification(ntf.id)}
                            className="text-slate-300 hover:text-rose-300 font-sans text-sm p-1"
                            title="Dismiss notification"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {/* Row 2: Message Content */}
                      <p className="font-sans text-base text-slate-100 pl-12 leading-relaxed prose-measure">
                        {ntf.message}
                      </p>

                      {/* Row 3: Actionable Buttons (if actionable) */}
                      <div className="pl-12 pt-1 flex flex-wrap items-center gap-2">
                        {ntf.type === 'invite' && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<Check className="w-3.5 h-3.5" />}
                              onClick={() => handleAcceptInvite(ntf.id, ntf.teamName)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white"
                            >
                              Accept Squad Invite
                            </Button>
                            <Button
                              variant="retro"
                              size="sm"
                              icon={<X className="w-3.5 h-3.5" />}
                              onClick={() => handleDeclineInvite(ntf.id)}
                            >
                              Decline
                            </Button>
                          </>
                        )}

                        {ntf.type === 'task' && (
                          <Link to="/teams/tasks">
                            <Button
                              variant="retro"
                              size="sm"
                              icon={<ExternalLink className="w-3.5 h-3.5" />}
                            >
                              View in Sprint Kanban
                            </Button>
                          </Link>
                        )}

                        {ntf.type === 'synergy' && (
                          <Link to="/recommended">
                            <Button
                              variant="retro"
                              size="sm"
                              icon={<Sparkles className="w-3.5 h-3.5 text-yellow-300" />}
                            >
                              Inspect Match Compatibility
                            </Button>
                          </Link>
                        )}

                        {(ntf.type === 'quota' || ntf.type === 'alert') && (
                          <Link to="/competitions/sih-2026">
                            <Button
                              variant="retro"
                              size="sm"
                              icon={<ShieldCheck className="w-3.5 h-3.5 text-orange-300" />}
                            >
                              Review SIH Quota Rules
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
