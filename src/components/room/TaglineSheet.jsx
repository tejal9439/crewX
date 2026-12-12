import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sticker, Badge, PixelDivider } from '../retro';
import { Button } from '../common';
import { Users, Compass, Sparkles, Trophy, ArrowRight } from 'lucide-react';

/**
 * TaglineSheet Component
 * The central document on the desk presenting the primary value proposition,
 * retro window dots, paper clip, and primary CTA buttons.
 */
export default function TaglineSheet({ className = '', style = {} }) {
  return (
    <motion.div
      whileHover={{
        y: -6,
        rotate: 0.5,
        scale: 1.01,
        boxShadow: '10px 14px 0px rgba(0,0,0,0.45)',
      }}
      transition={{ duration: 0.2 }}
      style={style}
      className={`relative select-none max-w-xl w-full bg-[#fcfaf2] text-[#111827] border-3 border-black shadow-[6px_6px_0px_#000000] p-6 md:p-8 ${className}`}
    >
      {/* Brass Paper Clip SVG in Top Corner */}
      <div className="absolute -top-3.5 left-8 z-20 pointer-events-none">
        <svg
          width="24"
          height="40"
          viewBox="0 0 24 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md"
        >
          <path
            d="M6 12V28C6 32.4 9.6 36 14 36C18.4 36 22 32.4 22 28V8C22 3.6 18.4 0 14 0C9.6 0 6 3.6 6 8V26C6 28.2 7.8 30 10 30C12.2 30 14 28.2 14 26V10"
            stroke="#d97706"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Retro Window Header Strip with 3 Colored Dots */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-black/80">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] border border-black inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] border border-black inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] border border-black inline-block" />
          <span className="font-pixel text-[10px] text-neutral-800 font-semibold tracking-wider ml-1 uppercase">
            DOC_ID: MANIFEST_2026.TXT
          </span>
        </div>

        <Sticker size="sm" color="#f59e0b" textColor="#000000" tilt={-2} sparkle>
          SIH 2026 READY
        </Sticker>
      </div>

      {/* Main Tagline & Subheading */}
      <div className="space-y-3">
        <h1 className="font-pixel text-2xl sm:text-3xl md:text-4xl text-neutral-900 leading-tight uppercase">
          Build Complementary Teams.
          <span className="block text-amber-900 font-bold mt-1.5">Dominate Hackathons Together.</span>
        </h1>

        <p className="text-base text-neutral-800 font-sans leading-relaxed prose-measure">
          CrewX eliminates random last-minute teaming. We calculate cross-functional synergy,
          track peer delivery reliability, and enforce hackathon diversity rules like the
          <span className="font-bold text-neutral-900"> Smart India Hackathon 6 members + 1 female quota</span>.
        </p>
      </div>

      <PixelDivider variant="hearts" color="#f59e0b" count={9} className="my-4" />

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
        <Link to="/teammates" className="flex-1">
          <Button
            variant="primary"
            size="md"
            icon={<Users className="w-4 h-4" />}
            className="w-full justify-center !bg-amber-500 hover:!bg-amber-400 !text-black shadow-[3px_3px_0px_#000000]"
          >
            Find Teammates
          </Button>
        </Link>

        <Link to="/competitions" className="flex-1">
          <Button
            variant="retro"
            size="md"
            icon={<Compass className="w-4 h-4" />}
            className="w-full justify-center !bg-white !text-black border-2 border-black shadow-[3px_3px_0px_#000000] hover:!bg-neutral-100"
          >
            Browse Events
          </Button>
        </Link>
      </div>

      {/* Bottom Stamp */}
      <div className="mt-4 pt-3 border-t border-black/20 flex items-center justify-between text-xs font-sans font-medium text-neutral-700">
        <span className="font-pixel text-xs text-amber-800">CERTIFIED SYNERGY ENGINE</span>
        <span>20+ SPECIALIZATIONS MATCHED</span>
      </div>
    </motion.div>
  );
}
