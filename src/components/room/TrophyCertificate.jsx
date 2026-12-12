import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sticker, Badge } from '../retro';
import { Trophy, Award, Sparkles, Star } from 'lucide-react';

/**
 * TrophyCertificate Component
 * Golden pixel trophy and framed certificate on the desk.
 * Clicking routes to /reputation (Crew Score) and /history.
 */
export default function TrophyCertificate({ className = '', style = {} }) {
  return (
    <motion.div
      whileHover={{
        y: -5,
        rotate: 1.5,
        scale: 1.02,
        boxShadow: '8px 12px 0px rgba(0,0,0,0.4)',
      }}
      transition={{ duration: 0.2 }}
      style={style}
      className={`relative select-none max-w-[260px] w-full bg-[#1b1e2c] border-3 border-black text-white shadow-[6px_6px_0px_#000000] p-4 ${className}`}
    >
      {/* Top Banner Tag */}
      <div className="flex justify-between items-center pb-2 mb-3 border-b-2 border-black">
        <Sticker size="sm" color="#eab308" textColor="#000000" tilt={-2} sparkle>
          CREW SCORE: 98%
        </Sticker>
        <span className="font-pixel text-[8px] text-amber-400">SIH WINNER</span>
      </div>

      <Link to="/reputation" className="block space-y-3 group">
        {/* Trophy Illustration Box */}
        <div className="relative p-3 bg-[#11131d] border-2 border-black flex items-center justify-center gap-3">
          {/* Pixel Trophy SVG */}
          <div className="relative">
            <svg
              className="w-14 h-14 pixel-rendering text-yellow-400 filter drop-shadow-[0_2px_4px_rgba(234,179,8,0.5)]"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 3h14v2H5V3zm2 2h10v6c0 2.8-2.2 5-5 5s-5-2.2-5-5V5zm-4 2h2v4c0 1.1.9 2 2 2h1v-2H5V7zm18 0h-2v4c0 1.1-.9 2-2 2h-1v-2h2V7zm-9 11v3h-4v2h10v-2h-4v-3c2.8 0 5-2.2 5-5V3H4v6c0 2.8 2.2 5 5 5h2z"
                fill="#eab308"
                stroke="#000000"
                strokeWidth="1"
              />
            </svg>
            <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-amber-300 animate-pulse" />
          </div>

          <div className="text-left space-y-0.5">
            <span className="font-pixel text-xs text-yellow-300 block">
              1st Prize Trophy
            </span>
            <span className="text-xs font-sans text-slate-200 block">
              Smart India 2025
            </span>
            <div className="flex items-center gap-0.5 text-amber-300 pt-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-3 h-3 fill-current" />
              ))}
            </div>
          </div>
        </div>

        {/* Certificate Miniature */}
        <div className="p-2 bg-[#fffff8] text-neutral-900 border-2 border-black text-xs font-sans space-y-1">
          <div className="flex items-center justify-between border-b border-black/20 pb-0.5">
            <span className="font-sans font-bold text-[11px] text-amber-900 uppercase">
              HONORARY CERTIFICATE
            </span>
            <Award className="w-3.5 h-3.5 text-amber-700" />
          </div>
          <div className="text-xs leading-snug font-serif italic text-neutral-800">
            "Recognized for superior team synergy, zero-downtime architecture, and code craftsmanship."
          </div>
        </div>

        <div className="text-xs font-sans font-bold text-amber-300 text-center group-hover:underline">
          View Reputation & History →
        </div>
      </Link>
    </motion.div>
  );
}
