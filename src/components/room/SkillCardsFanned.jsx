import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sticker, Badge } from '../retro';
import { Sparkles, Layers, Cpu, Code2, Database, Palette } from 'lucide-react';

/**
 * SkillCardsFanned Component
 * Tech stack cards fanned out like playing cards on the desk.
 * Clicking routes to /teammates (Skill-Based Discovery).
 */
export default function SkillCardsFanned({ className = '', style = {} }) {
  const [isHovered, setIsHovered] = useState(false);

  const cards = [
    {
      label: 'React / Next.js',
      role: 'Frontend Ace',
      symbol: '♠',
      color: '#2563eb',
      icon: <Code2 className="w-3.5 h-3.5" />,
      rotation: isHovered ? -22 : -14,
      x: isHovered ? -35 : -18,
      y: isHovered ? -8 : -2,
    },
    {
      label: 'Django / FastAPI',
      role: 'Backend King',
      symbol: '♦',
      color: '#10b981',
      icon: <Database className="w-3.5 h-3.5" />,
      rotation: isHovered ? -9 : -6,
      x: isHovered ? -15 : -8,
      y: isHovered ? -12 : -5,
    },
    {
      label: 'AI / PyTorch',
      role: 'ML Queen',
      symbol: '♥',
      color: '#7c3aed',
      icon: <Cpu className="w-3.5 h-3.5" />,
      rotation: 0,
      x: 0,
      y: isHovered ? -18 : -8,
    },
    {
      label: 'ESP32 / Robotics',
      role: 'Hardware Jack',
      symbol: '♣',
      color: '#f59e0b',
      icon: <Layers className="w-3.5 h-3.5" />,
      rotation: isHovered ? 12 : 7,
      x: isHovered ? 18 : 8,
      y: isHovered ? -12 : -4,
    },
    {
      label: 'UI/UX Design',
      role: 'Design Joker',
      symbol: '★',
      color: '#ec4899',
      icon: <Palette className="w-3.5 h-3.5" />,
      rotation: isHovered ? 24 : 15,
      x: isHovered ? 38 : 18,
      y: isHovered ? -6 : -1,
    },
  ];

  return (
    <Link
      to="/teammates"
      aria-label="Skill-Based Discovery: Discover teammates by verified skills"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={style}
      className={`relative inline-block select-none group cursor-pointer ${className}`}
    >
      {/* Top Floating Badge */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap">
        <Sticker size="sm" color="#84cc16" textColor="#000000" tilt={-2} sparkle>
          SKILL-BASED DISCOVERY
        </Sticker>
      </div>

      {/* Cards Container */}
      <div className="relative w-64 h-48 flex items-center justify-center">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            animate={{
              rotate: card.rotation,
              x: card.x,
              y: card.y,
            }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="absolute w-36 h-48 bg-[#fffcf0] text-black border-2 border-black rounded-sm shadow-[4px_4px_0px_#000000] p-2 flex flex-col justify-between"
            style={{ zIndex: i + 1 }}
          >
            {/* Top Index Corner */}
            <div className="flex items-center justify-between text-xs font-bold font-mono">
              <span style={{ color: card.color }}>{card.symbol}</span>
              <span className="text-[8px] font-pixel text-neutral-500 uppercase">
                LVL {i + 1}
              </span>
            </div>

            {/* Center Graphic */}
            <div className="flex flex-col items-center justify-center text-center p-1 space-y-1">
              <div
                className="w-8 h-8 rounded-full border border-black flex items-center justify-center text-white shadow-sm"
                style={{ backgroundColor: card.color }}
              >
                {card.icon}
              </div>
              <span className="font-pixel text-[9px] text-neutral-900 leading-tight">
                {card.label}
              </span>
              <span className="text-[8px] font-mono text-neutral-600 block">
                {card.role}
              </span>
            </div>

            {/* Bottom Corner */}
            <div className="flex items-center justify-between text-xs font-bold font-mono rotate-180">
              <span style={{ color: card.color }}>{card.symbol}</span>
              <span className="text-[7px] font-pixel text-neutral-400">CREWX</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Caption footer */}
      <div className="text-center mt-2 font-sans font-bold text-xs text-amber-200 uppercase tracking-wide group-hover:text-accent transition-colors drop-shadow">
        ▶ Tap cards to find teammates by skill
      </div>
    </Link>
  );
}
