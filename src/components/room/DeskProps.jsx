import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sticker, Badge, Avatar } from '../retro';
import {
  BookOpen,
  Mail,
  CreditCard,
  Coffee,
  CheckCircle2,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

/**
 * DeskProps Component
 * Ambient desk accessories:
 * 1. Notebook → routes to /about
 * 2. Envelope → routes to /contact
 * 3. Student ID Card → routes to /login (or /register)
 * 4. Coffee mug with animated pixel steam
 * 5. Colorful sticky notes
 * 6. Ballpoint pen and highlighter
 */

// 1. Spiral Notebook (About Us)
export function DeskNotebook({ className = '', style = {} }) {
  return (
    <motion.div
      whileHover={{ y: -5, rotate: -1, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      style={style}
      className={`relative select-none w-56 bg-[#f4ebd0] border-3 border-black shadow-[5px_5px_0px_#000000] p-4 text-neutral-900 ${className}`}
    >
      {/* Spiral Wire Binding along left edge */}
      <div className="absolute -left-2.5 top-3 bottom-3 flex flex-col justify-between z-10 pointer-events-none">
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className="w-5 h-2 bg-neutral-800 border border-black rounded-full shadow-sm -rotate-6 inline-block"
          />
        ))}
      </div>

      <Link to="/about" className="block pl-3 space-y-2 group">
        <div className="flex justify-between items-center pb-1.5 border-b border-black/30">
          <span className="font-pixel text-[9px] text-teal-800 uppercase font-bold flex items-center gap-1">
            <BookOpen className="w-3 h-3 text-teal-700" />
            <span>MISSION NOTEBOOK</span>
          </span>
          <Badge variant="outline" size="sm" className="text-[7px] py-0 px-1 border-teal-800 text-teal-900">
            SPEC
          </Badge>
        </div>

        <div className="space-y-1 font-sans text-xs text-neutral-900">
          <p className="font-bold text-sm font-pixel text-teal-950">About CrewX:</p>
          <p className="leading-snug text-neutral-800 line-clamp-3">
            Built for hackathon hackers tired of unbalanced squads. Complementary skill discovery and verified peer traits.
          </p>
        </div>

        <div className="pt-1.5 border-t border-black/15 text-xs font-sans font-bold text-teal-800 group-hover:underline">
          Read Mission & Rules →
        </div>
      </Link>
    </motion.div>
  );
}

// 2. Postal Envelope (Contact Us)
export function DeskEnvelope({ className = '', style = {} }) {
  return (
    <motion.div
      whileHover={{ y: -5, rotate: 2, scale: 1.03 }}
      transition={{ duration: 0.2 }}
      style={style}
      className={`relative select-none w-52 bg-[#fffdf5] border-3 border-black shadow-[5px_5px_0px_#000000] p-3 text-neutral-900 ${className}`}
    >
      {/* Airmail Stripes border along top */}
      <div
        className="h-2 w-full mb-2"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, #ef4444, #ef4444 8px, #3b82f6 8px, #3b82f6 16px, #ffffff 16px, #ffffff 24px)',
        }}
      />

      <Link to="/contact" className="block space-y-1.5 group">
        <div className="flex justify-between items-center">
          <div className="text-[9px] font-pixel text-orange-700 uppercase font-bold flex items-center gap-1">
            <Mail className="w-3 h-3 text-orange-600" />
            <span>AIRMAIL DISPATCH</span>
          </div>
          {/* Pixel Stamp */}
          <div className="w-6 h-7 bg-amber-100 border border-black flex items-center justify-center text-[7px] font-pixel text-amber-800">
            ₹10
          </div>
        </div>

        <div className="font-sans text-xs text-neutral-800 leading-snug space-y-0.5">
          <div className="font-bold text-neutral-900">To: CrewX HQ Dispatch</div>
          <div className="text-neutral-700">Problem Statements & College Partnerships</div>
        </div>

        <div className="pt-1 text-xs font-sans font-bold text-orange-800 group-hover:underline">
          Dispatch Note →
        </div>
      </Link>
    </motion.div>
  );
}

// 3. Student ID Card (Login / Register)
export function DeskIDCard({ className = '', style = {} }) {
  return (
    <motion.div
      whileHover={{ y: -5, rotate: -1.5, scale: 1.03 }}
      transition={{ duration: 0.2 }}
      style={style}
      className={`relative select-none w-56 bg-[#161924] border-3 border-black text-white shadow-[5px_5px_0px_#000000] p-3 ${className}`}
    >
      {/* Lanyard Clip Hole at top */}
      <div className="w-7 h-1.5 mx-auto bg-black border border-neutral-600 rounded-full mb-2" />

      <Link to="/login" className="block space-y-2 group">
        <div className="flex justify-between items-center pb-1 border-b border-neutral-700 text-[8px] font-pixel text-neutral-400">
          <span>CREWX HACKER ID</span>
          <Badge variant="accent" size="sm" className="text-[7px] py-0 px-1">
            OFFICIAL
          </Badge>
        </div>

        <div className="flex items-center gap-2.5">
          <Avatar name="Tejal Sharma" size={40} showFrame={false} />
          <div className="space-y-0.5 truncate">
            <div className="font-pixel text-[10px] text-white truncate">
              Tejal Sharma
            </div>
            <div className="font-mono text-[9px] text-accent truncate">
              Bangalore University
            </div>
            <span className="text-[8px] font-mono text-emerald-400 block">
              ● Verified Builder
            </span>
          </div>
        </div>

        {/* Barcode Strip */}
        <div className="pt-1 border-t border-neutral-800 flex items-center justify-between">
          <div
            className="h-4 w-28 opacity-80"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #fff, #fff 1px, transparent 1px, transparent 3px, #fff 3px, #fff 5px, transparent 5px, transparent 6px)',
            }}
          />
          <span className="font-pixel text-[8px] text-accent group-hover:underline">
            SIGN IN →
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

// 4. Coffee Mug with Animated Steam
export function DeskCoffeeMug({ className = '', style = {} }) {
  return (
    <div
      role="img"
      style={style}
      className={`relative select-none inline-block ${className}`}
      aria-label="Coffee mug with steam"
    >
      {/* Steam rising */}
      <div className="absolute -top-5 left-4 flex gap-1 pointer-events-none opacity-60">
        <span className="w-1 h-4 bg-white/40 rounded-full animate-bounce [animation-delay:-0.2s]" />
        <span className="w-1 h-5 bg-white/50 rounded-full animate-bounce [animation-delay:-0.4s]" />
        <span className="w-1 h-3.5 bg-white/40 rounded-full animate-bounce" />
      </div>

      {/* Mug Body */}
      <div className="relative w-14 h-14 bg-amber-500 border-3 border-black shadow-[4px_4px_0px_#000000] rounded-none flex items-center justify-center">
        {/* Inside coffee liquid */}
        <div className="w-10 h-10 rounded-full bg-[#3e1f0e] border border-black flex items-center justify-center">
          <span className="w-3 h-3 rounded-full border border-amber-800 opacity-60" />
        </div>
        {/* Handle */}
        <div className="absolute -right-3 top-2.5 w-3.5 h-6 border-3 border-black bg-amber-500 rounded-r-md -z-10" />
      </div>
    </div>
  );
}

// 5. Sticky Notes with realistic hackathon tips
export function DeskStickyNotes({ className = '', style = {} }) {
  return (
    <div style={style} className={`flex flex-col gap-3 select-none ${className}`}>
      {/* Note 1: SIH Female Quota Tip */}
      <motion.div
        whileHover={{ y: -3, rotate: -3 }}
        className="w-44 bg-[#fef08a] text-neutral-900 border-2 border-black p-2.5 shadow-[3px_3px_0px_#000000] -rotate-2"
      >
        <div className="font-pixel text-[8px] text-amber-900 uppercase font-bold border-b border-black/20 pb-0.5 mb-1">
          📌 SIH 2026 RULE:
        </div>
        <p className="font-mono text-[9px] leading-tight text-neutral-800">
          6 members per squad. At least <strong>1 female teammate</strong> mandatory or team gets disqualified!
        </p>
      </motion.div>

      {/* Note 2: Tech Sprint Checklist */}
      <motion.div
        whileHover={{ y: -3, rotate: 2 }}
        className="w-40 bg-[#fbcfe8] text-neutral-900 border-2 border-black p-2.5 shadow-[3px_3px_0px_#000000] rotate-3"
      >
        <div className="font-pixel text-[8px] text-pink-900 uppercase font-bold border-b border-black/20 pb-0.5 mb-1">
          ⚡ SPRINT GOAL:
        </div>
        <p className="font-mono text-[9px] leading-tight text-neutral-800">
          Finish WebSocket mock fallback & submit abstract before midnight!
        </p>
      </motion.div>
    </div>
  );
}

// 6. Pens & Highlighter Props
export function DeskPens({ className = '', style = {} }) {
  return (
    <div style={style} className={`relative select-none pointer-events-none ${className}`}>
      {/* Cyan Highlighter */}
      <div className="w-28 h-4 bg-cyan-400 border-2 border-black rotate-45 shadow-[2px_2px_0px_#000000] relative">
        <div className="absolute left-0 top-0 bottom-0 w-4 bg-neutral-900 border-r border-black" />
        <span className="absolute right-2 top-0.5 text-[6px] font-pixel text-black">
          GLOW
        </span>
      </div>
      {/* Dark Pen */}
      <div className="w-32 h-2.5 bg-neutral-900 border-2 border-black rotate-12 shadow-[2px_2px_0px_#000000] -mt-1 ml-4 relative">
        <div className="absolute right-0 top-0 bottom-0 w-3 bg-amber-400" />
      </div>
    </div>
  );
}
