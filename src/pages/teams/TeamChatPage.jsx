import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  Avatar,
} from '../../components/retro';
import { Button } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { useTeamStore } from '../../store/teamStore';
import { chatSocket } from '../../services/chatSocket';
import {
  MessageSquare,
  Send,
  Bell,
  Paperclip,
  Video,
  Mic,
  Gamepad2,
  Sparkles,
  Users,
  Search,
  Check,
  CheckCheck,
  Smile,
  Circle,
  Clock,
  PhoneCall,
  UserPlus,
} from 'lucide-react';

/**
 * TeamChatPage Component
 * Palette: Violet (#8b5cf6) and Mint (#10b981)
 * Retro instant messenger layout: Contact list window (Online/Offline groups)
 * + Main conversation window with toolbar (Invite, Send Files, Video, Voice, Games),
 * message history, framed teammate avatars, nudge animation, and chatSocket integration.
 */
export default function TeamChatPage() {
  const { user } = useAuthStore();
  const { squads, activeSquad, fetchSquads } = useTeamStore();

  useEffect(() => {
    if (squads.length === 0) {
      fetchSquads();
    }
  }, [squads.length, fetchSquads]);

  const currentSquad = activeSquad || squads[0] || { id: null, name: 'Squad Chat', members: [] };

  const [onlineUserIds, setOnlineUserIds] = useState([]);

  const squadContacts = (currentSquad.members || [])
    .filter((m) => m.id !== user?.id)
    .map((m) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      status: onlineUserIds.includes(m.id) ? 'online' : 'offline',
      statusMsg: m.role || 'Squad Teammate',
      avatarSeed: m.name,
      unread: 0,
    }));

  const onlineContacts = squadContacts.filter((c) => c.status === 'online');
  const offlineContacts = squadContacts.filter((c) => c.status !== 'online');

  const [activeContact, setActiveContact] = useState({
    id: currentSquad.id || 'squad',
    name: currentSquad.name || 'Squad War Room',
    role: 'Team Channel',
    status: 'online',
  });

  useEffect(() => {
    if (currentSquad?.id) {
      setActiveContact((prev) => ({
        ...prev,
        id: currentSquad.id,
        name: currentSquad.name,
      }));
    }
  }, [currentSquad?.id, currentSquad?.name]);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isNudging, setIsNudging] = useState(false);
  const [userStatus, setUserStatus] = useState('online');
  const [statusMessage, setStatusMessage] = useState('In Active Squad Sprint');
  const [searchContact, setSearchContact] = useState('');
  const [easterEggModal, setEasterEggModal] = useState(null);

  const messagesEndRef = useRef(null);

  // Initialize and connect WebSocket when squad ID resolves
  useEffect(() => {
    if (!currentSquad?.id) return undefined;

    chatSocket.connect(currentSquad.id);

    const handleMessage = (msg) => {
      setMessages((prev) => {
        if (prev.some((existing) => existing.id === msg.id)) {
          return prev;
        }
        return [...prev, msg];
      });
      if (msg.isNudge) {
        triggerNudgeAnimation();
      }
    };

    const handleHistory = (hist) => {
      setMessages(Array.isArray(hist) ? hist : []);
    };

    const handlePresence = (evt) => {
      if (Array.isArray(evt.online_users)) {
        setOnlineUserIds(evt.online_users.map((u) => u.id));
      }
    };

    chatSocket.on('message', handleMessage);
    chatSocket.on('history', handleHistory);
    chatSocket.on('presence', handlePresence);

    return () => {
      chatSocket.off('message', handleMessage);
      chatSocket.off('history', handleHistory);
      chatSocket.off('presence', handlePresence);
      chatSocket.disconnect();
    };
  }, [currentSquad?.id]);

  // Scroll to bottom when message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Trigger Nudge Shake
  const triggerNudgeAnimation = () => {
    setIsNudging(true);
    setTimeout(() => setIsNudging(false), 550);
  };

  const handleSendNudge = () => {
    chatSocket.sendNudge(user?.name || 'Tejal Sharma');
    triggerNudgeAnimation();
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    chatSocket.sendMessage({
      teamId: currentSquad?.id || 'team_001',
      senderId: user?.id || 'usr_001',
      senderName: user?.name || 'Tejal Sharma',
      text: inputText.trim(),
    });

    setInputText('');
  };

  const handleSendQuickEmoji = (emoji) => {
    setInputText((prev) => prev + ' ' + emoji);
  };

  return (
    <div
      data-theme="team-chat"
      className="min-h-screen bg-surface-dark text-neutral-100 p-3 md:p-6 font-sans transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto space-y-4">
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
              Team Real-Time Messenger
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#8b5cf6] text-white">
            THEME: VIOLET & MINT
          </Badge>
        </div>

        {/* ==============================================================
            SPLIT WINDOW DESKTOP MESSENGER LAYOUT
           ============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* ============================================================
              WINDOW A: CONTACT LIST (ICQ / MSN Style) - 4 Cols
             ============================================================ */}
          <div className="lg:col-span-4 space-y-4">
            <RetroWindow
              title="CrewX Messenger - Contacts"
              tabLabel="CONTACTS.EXE"
              address="crewx.app/chat/contacts"
              accent="#8b5cf6"
              status="Connected • 3 Teammates Online"
              className="shadow-retro-xl"
            >
              <div className="space-y-4 select-text">
                {/* User Status Profile Card */}
                <div className="p-3 bg-surface-sunken border-2 border-black space-y-2">
                  <div className="flex items-center gap-3">
                    <Avatar name={user?.name || 'Tejal Sharma'} size={42} sparkles />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-pixel text-sm text-white truncate">
                          {user?.name || 'Tejal Sharma'}
                        </h4>
                        <select
                          value={userStatus}
                          onChange={(e) => setUserStatus(e.target.value)}
                          className="bg-black/70 border border-neutral-700 text-xs font-sans text-emerald-300 px-1.5 py-0.5 focus:outline-none"
                        >
                          <option value="online">🟢 Online</option>
                          <option value="away">🟡 Away</option>
                          <option value="busy">🔴 Busy</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={statusMessage}
                        onChange={(e) => setStatusMessage(e.target.value)}
                        className="w-full bg-transparent border-b border-neutral-700 text-xs font-sans text-slate-200 focus:outline-none focus:border-purple-400 mt-1"
                        placeholder="Set status message..."
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input
                    type="text"
                    value={searchContact}
                    onChange={(e) => setSearchContact(e.target.value)}
                    placeholder="Search squad contacts..."
                    className="w-full bg-surface-sunken border border-neutral-700 pl-9 pr-3 py-2 text-sm font-sans text-white placeholder-slate-400 focus:outline-none focus:border-purple-400"
                  />
                </div>

                {/* Group 1: Online Teammates */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-sans font-semibold text-emerald-300 px-1">
                    <span>ONLINE TEAMMATES ({onlineContacts.length})</span>
                    <span className="text-slate-300 font-normal">{currentSquad.name}</span>
                  </div>

                  <div className="space-y-1.5">
                    {onlineContacts.map((contact) => {
                      const isActive = activeContact.id === contact.id;
                      return (
                        <div
                          key={contact.id}
                          onClick={() => setActiveContact(contact)}
                          className={`p-2.5 border cursor-pointer transition-all flex items-center justify-between ${
                            isActive
                              ? 'bg-[#8b5cf6]/25 border-purple-400 shadow-retro-sm'
                              : 'bg-surface-sunken border-neutral-800 hover:border-neutral-600'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <div className="relative flex-shrink-0">
                              <Avatar name={contact.name} size={34} showFrame={false} />
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-black absolute -bottom-0.5 -right-0.5" />
                            </div>
                            <div className="truncate">
                              <h5 className="font-sans font-semibold text-sm text-white truncate">
                                {contact.name}
                              </h5>
                              <p className="font-sans text-xs text-slate-300 truncate">
                                {contact.statusMsg}
                              </p>
                            </div>
                          </div>

                          {contact.unread > 0 && (
                            <span className="font-sans font-bold text-xs bg-purple-600 text-white px-2 py-0.5 rounded-none">
                              {contact.unread}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Group 2: Offline Contacts */}
                <div className="space-y-1.5 pt-2 border-t border-neutral-800">
                  <div className="text-xs font-sans font-semibold text-slate-300 px-1">
                    OFFLINE CONTACTS ({offlineContacts.length})
                  </div>

                  <div className="space-y-1.5">
                    {offlineContacts.map((contact) => (
                      <div
                        key={contact.id}
                        onClick={() => setActiveContact(contact)}
                        className="p-2.5 bg-surface-sunken/80 border border-neutral-800 hover:border-neutral-600 cursor-pointer flex items-center gap-2.5 opacity-90"
                      >
                        <div className="relative flex-shrink-0">
                          <Avatar name={contact.name} size={32} showFrame={false} />
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-500 border border-black absolute -bottom-0.5 -right-0.5" />
                        </div>
                        <div className="truncate">
                          <h5 className="font-sans font-semibold text-sm text-slate-200 truncate">
                            {contact.name}
                          </h5>
                          <p className="font-sans text-xs text-slate-300 truncate">
                            {contact.statusMsg}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </RetroWindow>
          </div>

          {/* ============================================================
              WINDOW B: CONVERSATION WINDOW (Instant Messenger) - 8 Cols
             ============================================================ */}
          <div className="lg:col-span-8">
            <div className={isNudging ? 'animate-nudge' : ''}>
              <RetroWindow
                title={`Chat Session: ${activeContact.name} • ${currentSquad.name}`}
                tabLabel="CONVERSATION.EXE"
                address={`crewx.app/chat/${activeContact.id}`}
                accent="#10b981"
                status="Channel: End-to-End WebSocket Simulation Active • 0ms Latency"
                className="shadow-retro-xl"
              >
                <div className="space-y-3">
                  {/* Top Messenger Toolbar */}
                  <div className="p-2.5 bg-surface-sunken border-2 border-black flex flex-wrap items-center justify-between gap-2 text-sm font-sans select-none">
                    <div className="flex items-center gap-3">
                      {/* Contact Info Avatar Box */}
                      <div className="p-1 bg-surface-card border border-neutral-700 flex items-center gap-2 pr-3">
                        <Avatar name={activeContact.name} size={28} showFrame={false} />
                        <span className="font-sans font-bold text-sm text-white">
                          {activeContact.name}
                        </span>
                      </div>

                      <span className="text-xs text-emerald-300 font-sans font-medium hidden sm:inline">
                        ● Online (SIH 2026 Sprint)
                      </span>
                    </div>

                    {/* Toolbar Icons */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => alert(`Invited new member to chat!`)}
                        title="Invite Teammate to Thread"
                        className="p-1.5 bg-surface-card border border-neutral-700 hover:border-accent text-neutral-300 hover:text-white"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          chatSocket.sendMessage({
                            teamId: currentSquad.id,
                            senderId: user?.id || 'usr_001',
                            senderName: user?.name || 'Tejal',
                            text: '📎 Sent File: sih_hardware_telemetry_schematic_v2.pdf (2.4 MB)',
                          });
                        }}
                        title="Send File Attachment"
                        className="p-1.5 bg-surface-card border border-neutral-700 hover:border-accent text-neutral-300 hover:text-white"
                      >
                        <Paperclip className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => alert(`Starting retro video call with ${activeContact.name}...`)}
                        title="Start Video Call"
                        className="p-1.5 bg-surface-card border border-neutral-700 hover:border-accent text-neutral-300 hover:text-white"
                      >
                        <Video className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => alert(`Opening retro audio link...`)}
                        title="Voice Call"
                        className="p-1.5 bg-surface-card border border-neutral-700 hover:border-accent text-neutral-300 hover:text-white"
                      >
                        <Mic className="w-3.5 h-3.5" />
                      </button>

                      {/* THE FAMOUS NUDGE BUTTON */}
                      <button
                        type="button"
                        onClick={handleSendNudge}
                        title="Send Retro Window Nudge!"
                        className="btn-retro text-xs py-1 px-2.5 font-sans font-bold bg-yellow-400 text-black hover:bg-yellow-300 border-black flex items-center gap-1 active:scale-95"
                      >
                        <Bell className="w-3.5 h-3.5 text-black animate-bounce" />
                        <span>NUDGE!</span>
                      </button>
                    </div>
                  </div>

                  {/* Message Display Area */}
                  <div className="h-96 overflow-y-auto p-4 bg-surface-sunken border-2 border-black space-y-3.5 font-sans text-base shadow-inner scrollbar-retro">
                    {messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-300 font-sans text-base">
                        <MessageSquare className="w-8 h-8 text-slate-400 mb-2" />
                        <span className="font-pixel text-sm text-white">BEGIN SPRINT DISCUSSION</span>
                        <span className="text-sm font-sans text-slate-300 mt-1">
                          Connected to {currentSquad.name} room.
                        </span>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isOwn =
                          msg.senderId === user?.id ||
                          msg.senderName === user?.name ||
                          msg.senderName === 'Tejal Sharma';

                        if (msg.isNudge) {
                          return (
                            <div
                              key={msg.id}
                              className="p-2.5 bg-yellow-950/80 border-2 border-yellow-500 text-yellow-200 font-sans font-bold text-sm text-center shadow-retro-sm my-2 animate-pulse"
                            >
                              🔔 {msg.text}
                            </div>
                          );
                        }

                        return (
                          <div
                            key={msg.id}
                            className={`flex items-start gap-2.5 ${
                              isOwn ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            {!isOwn && (
                              <div className="p-0.5 bg-surface-card border-2 border-black shadow-retro-sm flex-shrink-0">
                                <Avatar name={msg.senderName} size={32} showFrame={false} />
                              </div>
                            )}

                            <div
                              className={`max-w-lg p-3 border-2 border-black shadow-retro-sm space-y-1.5 ${
                                isOwn
                                  ? 'bg-emerald-950/90 border-emerald-500 text-emerald-50'
                                  : 'bg-surface-card border-black text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3 text-xs font-sans text-slate-300">
                                <span className="font-bold text-sky-300">
                                  {isOwn ? 'You' : msg.senderName}
                                </span>
                                <span>{msg.timestamp || 'Just now'}</span>
                              </div>

                              <p className="text-base leading-relaxed select-text prose-measure">
                                {msg.text}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Quick Emoji Bar */}
                  <div className="flex items-center justify-between px-2 text-xs font-sans text-slate-300 select-none">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold">REACT:</span>
                      {['👍', '🔥', '🚀', '🤖', '⚡', '💯'].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleSendQuickEmoji(emoji)}
                          className="hover:scale-125 transition-transform px-1 text-base"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>

                    <span className="text-xs font-sans text-slate-300">
                      Press Enter to send
                    </span>
                  </div>

                  {/* Input Form Bar */}
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Type a team message or query (e.g. Can you review this commit?)..."
                      className="flex-1 bg-surface-sunken border-2 border-black px-3 py-2.5 text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-purple-400"
                    />

                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      icon={<Send className="w-4 h-4" />}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white"
                    >
                      Send
                    </Button>
                  </form>
                </div>
              </RetroWindow>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
