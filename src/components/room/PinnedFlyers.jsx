import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sticker, Badge } from '../retro';
import { Calendar, Flame, ArrowUpRight } from 'lucide-react';

/**
 * PinnedFlyers Component
 * Pinned competition notices on the desk with live "Closing Soon" tags.
 * Clicking routes to /competitions.
 */
export default function PinnedFlyers({ className = '', style = {} }) {
  return (
    <motion.div
      whileHover={{
        y: -6,
        rotate: -2,
        scale: 1.02,
        boxShadow: '8px 12px 0px rgba(0,0,0,0.4)',
      }}
      transition={{ duration: 0.2 }}
      style={style}
      className={`relative select-none max-w-xs w-full bg-[#fffff8] text-neutral-900 border-3 border-black shadow-[5px_5px_0px_#000000] p-4 ${className}`}
    >
      {/* Red Pushpin SVG */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <svg
          width="20"
          height="28"
          viewBox="0 0 20 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md"
        >
          <circle cx="10" cy="8" r="8" fill="#ef4444" stroke="#000000" strokeWidth="1.5" />
          <circle cx="8" cy="6" r="2.5" fill="#ffffff" opacity="0.7" />
          <path d="M10 16L10 28" stroke="#71717a" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b-2 border-black/80 pt-1">
        <div className="flex items-center gap-1.5 font-pixel text-[10px] text-neutral-800 uppercase font-bold">
          <Flame className="w-3.5 h-3.5 text-rose-500" />
          <span>EVENTS NOTICE</span>
        </div>
        <Link
          to="/competitions"
          className="text-[9px] font-pixel text-blue-600 hover:underline flex items-center gap-0.5"
        >
          <span>ALL (6)</span>
          <ArrowUpRight className="w-2.5 h-2.5" />
        </Link>
      </div>

      {/* Flyer Content: SIH 2026 */}
      <Link to="/competitions" className="block space-y-2 group">
        <div className="p-2.5 bg-amber-50 border-2 border-black group-hover:border-blue-600 transition-colors">
          <div className="flex justify-between items-start gap-1">
            <Sticker size="sm" color="#ef4444" textColor="#ffffff" tilt={-3} sparkle>
              CLOSING SOON !!!
            </Sticker>
            <span className="font-pixel text-[8px] text-neutral-600">IN 48H</span>
          </div>

          <h2 className="font-pixel text-sm text-neutral-900 mt-1.5 leading-snug">
            Smart India Hackathon 2026
          </h2>

          <p className="text-xs font-sans text-neutral-800 mt-1 line-clamp-2 leading-relaxed">
            6 Members • 1 Female Member Mandatory • ₹1,00,000 / Problem
          </p>

          <div className="mt-2 pt-1 border-t border-black/15 flex items-center justify-between text-xs font-sans text-blue-800">
            <span className="font-bold">380 SQUADS RECRUITING</span>
            <span>EXPLORE →</span>
          </div>
        </div>

        {/* Second Secondary Flyer: EthIndia */}
        <div className="p-2 bg-purple-50 border border-black/60 flex items-center justify-between text-xs font-sans">
          <div>
            <div className="font-pixel text-xs text-purple-950">EthIndia 2026</div>
            <div className="text-xs text-neutral-800 font-medium">$100k Grants • Web3</div>
          </div>
          <Badge variant="accent" size="sm" className="bg-violet-700 text-white">
            OPEN
          </Badge>
        </div>
      </Link>
    </motion.div>
  );
}
