import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Sticker, Badge } from '../retro';
import {
  CheckSquare,
  MessageSquare,
  Folder,
  Maximize2,
  Terminal,
  Zap,
} from 'lucide-react';

/**
 * LaptopItem Component
 * Top-down illustrated laptop on the desk displaying a mini retro desktop (mini Kanban,
 * messenger, folders). Clicking initiates a smooth Framer Motion zoom transition into
 * the screen and routes to /dashboard (or /login for guests).
 */
export default function LaptopItem({ className = '', style = {} }) {
  const navigate = useNavigate();
  const { isAuthenticated, isGuest } = useAuthStore();
  const [isZooming, setIsZooming] = useState(false);

  const handleLaunch = () => {
    if (isZooming) return;
    setIsZooming(true);

    // After zoom animation completes, route to target
    setTimeout(() => {
      if (isAuthenticated && !isGuest) {
        navigate('/dashboard');
      } else {
        navigate('/login');
      }
    }, 700);
  };

  return (
    <>
      {/* 1. Normal Desk Laptop Card */}
      <motion.div
        role="button"
        tabIndex={0}
        aria-label="CrewX ProBook - Click laptop to enter Workspace Dashboard"
        onClick={handleLaunch}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleLaunch();
          }
        }}
        whileHover={{
          scale: 1.03,
          rotate: -0.5,
          y: -4,
          boxShadow: '8px 12px 0px rgba(0,0,0,0.4)',
        }}
        whileTap={{ scale: 0.98 }}
        style={style}
        className={`cursor-pointer select-none group transition-shadow ${className}`}
      >
        {/* Laptop Body Outer Casing (Silver/Graphite Aluminum Bezel) */}
        <div className="relative w-full max-w-[380px] p-2 bg-[#252836] border-3 border-black shadow-[6px_6px_0px_#000000] rounded-none">
          {/* Laptop Webcam & Top Bezel */}
          <div className="flex items-center justify-between px-2 pb-1.5 border-b border-black/60">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[8px] font-pixel text-neutral-400">
                CREWX PROBOOK
              </span>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-black border border-neutral-600" />
            <div className="text-[8px] font-mono text-cyan-400 flex items-center gap-1">
              <Maximize2 className="w-2.5 h-2.5" />
              <span className="hidden sm:inline">CLICK TO ENTER</span>
            </div>
          </div>

          {/* Laptop Screen (Mini Retro Desktop) */}
          <div className="relative bg-[#0d121f] border-2 border-black p-2.5 overflow-hidden">
            {/* Screen Scanlines Overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-15"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.8) 2px, rgba(0,0,0,0.8) 4px)',
              }}
            />

            {/* Screen Header Bar */}
            <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-neutral-800 text-[9px] font-pixel">
              <div className="flex items-center gap-1 text-cyan-400">
                <Terminal className="w-3 h-3 text-cyan-400" />
                <span className="truncate">ByteForce Alpha OS</span>
              </div>
              <Badge variant="success" size="sm" className="text-[7px] py-0 px-1">
                SIH ACTIVE
              </Badge>
            </div>

            {/* Mini Retro Desktop Content */}
            <div className="grid grid-cols-3 gap-2">
              {/* Mini Kanban Column 1: TODO */}
              <div className="p-1.5 bg-[#171b29] border border-black space-y-1">
                <span className="text-[7px] font-pixel text-rose-400 block truncate">
                  TO DO (2)
                </span>
                <div className="p-1 bg-[#202538] border border-black text-[7px] font-mono text-neutral-300 truncate">
                  YOLOv10 Rig
                </div>
                <div className="p-1 bg-[#202538] border border-black text-[7px] font-mono text-neutral-300 truncate">
                  Pitch Deck
                </div>
              </div>

              {/* Mini Kanban Column 2: IN PROGRESS */}
              <div className="p-1.5 bg-[#171b29] border border-black space-y-1">
                <span className="text-[7px] font-pixel text-amber-400 block truncate">
                  SPRINT (3)
                </span>
                <div className="p-1 bg-[#202538] border border-black text-[7px] font-mono text-neutral-300 truncate">
                  WebSocket WS
                </div>
                <div className="p-1 bg-[#202538] border border-black text-[7px] font-mono text-neutral-300 truncate">
                  ESP32 FreeRTOS
                </div>
              </div>

              {/* Mini Messenger Preview */}
              <div className="p-1.5 bg-[#171b29] border border-black space-y-1">
                <span className="text-[7px] font-pixel text-emerald-400 block truncate">
                  CHAT (LIVE)
                </span>
                <div className="p-1 bg-[#202538] border border-black text-[7px] font-mono text-neutral-300 truncate">
                  Aarav: Sent PR!
                </div>
                <div className="p-1 bg-[#202538] border border-black text-[7px] font-mono text-cyan-400 truncate">
                  Priya: 98% Match
                </div>
              </div>
            </div>

            {/* Bottom Status Ribbon */}
            <div className="mt-2 pt-1 border-t border-neutral-800 flex items-center justify-between text-[8px] font-mono text-neutral-400">
              <span className="text-cyan-400 font-pixel">▶ CLICK TO ZOOM IN</span>
              <span className="text-emerald-400">6/6 ROSTER</span>
            </div>
          </div>

          {/* Laptop Base / Keyboard Hinge & Trackpad */}
          <div className="mt-2 pt-2 border-t-2 border-black flex flex-col items-center">
            {/* Keyboard grid simulation */}
            <div className="w-full h-3 bg-[#171924] border border-black mb-1.5 flex items-center justify-around px-2 opacity-70">
              <span className="w-2 h-1 bg-neutral-600 inline-block" />
              <span className="w-2 h-1 bg-neutral-600 inline-block" />
              <span className="w-2 h-1 bg-neutral-600 inline-block" />
              <span className="w-2 h-1 bg-neutral-600 inline-block" />
              <span className="w-8 h-1 bg-neutral-500 inline-block" />
              <span className="w-2 h-1 bg-neutral-600 inline-block" />
            </div>
            {/* Trackpad */}
            <div className="w-16 h-2.5 bg-[#1a1d29] border border-black/80" />
          </div>

          {/* Floating Hover Tag */}
          <div className="absolute -bottom-3 -right-3 z-10">
            <Sticker size="sm" color="#06b6d4" textColor="#000000" tilt={3}>
              WORKSPACE DESKTOP ⚡
            </Sticker>
          </div>
        </div>
      </motion.div>

      {/* 2. Fullscreen Zoom Transition Overlay */}
      <AnimatePresence>
        {isZooming && (
          <motion.div
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-[#0c0f17] flex flex-col items-center justify-center p-6 text-center select-none"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="max-w-md w-full bg-surface-card border-3 border-black p-6 shadow-retro-accent space-y-4"
            >
              <div className="w-12 h-12 mx-auto bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-cyan-400">
                <Terminal className="w-6 h-6 animate-pulse" />
              </div>

              <div>
                <Sticker color="#06b6d4" textColor="#000000" tilt={-2} sparkle>
                  INITIALIZING DESKTOP OS
                </Sticker>
                <h3 className="font-pixel text-sm text-white mt-2">
                  Entering Workspace...
                </h3>
                <p className="text-xs text-neutral-400 font-mono mt-1">
                  Mounting sprint telemetry, task channels, and active squads.
                </p>
              </div>

              <div className="w-full">
                <div className="h-3 w-full bg-surface-sunken border border-black overflow-hidden relative">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.6 }}
                    className="h-full bg-cyan-400"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
