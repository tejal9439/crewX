import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import TaglineSheet from '../../components/room/TaglineSheet';
import LaptopItem from '../../components/room/LaptopItem';
import PinnedFlyers from '../../components/room/PinnedFlyers';
import SkillCardsFanned from '../../components/room/SkillCardsFanned';
import TrophyCertificate from '../../components/room/TrophyCertificate';
import {
  DeskNotebook,
  DeskEnvelope,
  DeskIDCard,
  DeskCoffeeMug,
  DeskStickyNotes,
  DeskPens,
} from '../../components/room/DeskProps';
import { Sticker, Badge } from '../../components/retro';
import { Sparkles, Compass, Users } from 'lucide-react';

/**
 * HomePage Component: The Room & Illustrated Top-Down Desk
 * 
 * Signature concept: Top-down illustrated wooden desk in a warm room
 * with interactive, clickable retro items:
 * - Tagline sheet (center) → Find Teammates & Browse Events
 * - Laptop (top-right) → Mini Kanban & Zoom to Dashboard / Login
 * - Pinned Flyers (top-left) → Browse Competitions (with live Closing Soon tag)
 * - Skill Cards (bottom-left) → Skill-Based Discovery
 * - Trophy & Certificate (mid-right) → Crew Score & History
 * - Notebook → About Us
 * - Envelope → Contact Us
 * - ID Card → Login / Register
 * - Coffee mug, sticky notes, pens
 * 
 * Responsive:
 * - Desktop: Freeform top-down desk with parallax floating and hover tilt
 * - Mobile: Clean vertically scrolling stack of desk papers
 */
export default function HomePage() {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  // Scroll parallax effects for desktop
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY1 = useTransform(scrollYProgress, [0, 1], [0, -35]);
  const parallaxY2 = useTransform(scrollYProgress, [0, 1], [0, 30]);
  const parallaxRotate = useTransform(scrollYProgress, [0, 1], [0, 4]);

  return (
    <div
      ref={containerRef}
      data-theme="home"
      className="relative min-h-screen bg-[#2e190e] text-neutral-100 font-sans overflow-x-hidden selection:bg-amber-400 selection:text-black"
    >
      {/* 1. Warm Room Desk Background (SVG wood grain & lighting glow) */}
      <div
        className="fixed inset-0 pointer-events-none -z-10"
        style={{
          // Warm wooden desk surface gradients
          backgroundColor: '#27170c',
          backgroundImage: `
            radial-gradient(ellipse at 50% 20%, rgba(245, 158, 11, 0.25) 0%, transparent 65%),
            radial-gradient(ellipse at 80% 85%, rgba(244, 63, 94, 0.15) 0%, transparent 60%),
            repeating-linear-gradient(0deg, #2b180d, #2b180d 38px, #1f1109 38px, #1f1109 40px)
          `,
          backgroundBlendMode: 'normal, normal, normal',
        }}
      />

      {/* Desk Surface Subtle Lighting Glow from top-left Desk Lamp */}
      <div
        className="fixed inset-0 pointer-events-none -z-10 opacity-30"
        style={{
          background: 'radial-gradient(circle at 20% 15%, rgba(254, 243, 199, 0.4) 0%, transparent 70%)',
        }}
      />

      {/* 2. DESKTOP VIEWPORT LAYOUT (Visible on lg: >= 1024px) */}
      <div className="hidden lg:block relative min-h-[960px] max-w-7xl mx-auto p-8">
        {/* Top Header Floating Ribbon */}
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2">
            <Sticker size="sm" color="#f59e0b" textColor="#000000" tilt={-2} sparkle>
              THE WORKSPACE ROOM
            </Sticker>
            <span className="text-xs font-sans font-semibold text-amber-200 tracking-wide">
              CLICK ANY OBJECT ON THE DESK TO NAVIGATE
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-amber-500 text-black">
            SIH 2026 EDITION
          </Badge>
        </div>

        {/* The Freeform Top-Down Desk Canvas */}
        <div className="relative h-[860px] w-full">
          {/* Item 1: Pinned Flyers (Top-Left) */}
          <motion.div
            style={shouldReduceMotion ? {} : { y: parallaxY1 }}
            className="absolute top-4 left-4 z-20"
          >
            <PinnedFlyers />
          </motion.div>

          {/* Item 2: The Laptop (Top-Right) */}
          <motion.div
            style={shouldReduceMotion ? {} : { y: parallaxY2 }}
            className="absolute top-2 right-6 z-30"
          >
            <LaptopItem />
          </motion.div>

          {/* Item 3: Central Tagline Sheet (Center of desk) */}
          <motion.div
            style={shouldReduceMotion ? {} : { rotate: parallaxRotate }}
            className="absolute top-44 left-1/2 -translate-x-1/2 z-20"
          >
            <TaglineSheet />
          </motion.div>

          {/* Item 4: Fanned Skill Cards (Bottom-Left) */}
          <motion.div
            style={shouldReduceMotion ? {} : { y: parallaxY2 }}
            className="absolute bottom-6 left-8 z-25"
          >
            <SkillCardsFanned />
          </motion.div>

          {/* Item 5: Trophy & Certificate (Mid-Right) */}
          <motion.div
            style={shouldReduceMotion ? {} : { y: parallaxY1 }}
            className="absolute top-[370px] right-8 z-20"
          >
            <TrophyCertificate />
          </motion.div>

          {/* Item 6: Notebook (Bottom-Right) */}
          <div className="absolute bottom-10 right-72 z-20">
            <DeskNotebook />
          </div>

          {/* Item 7: Student ID Card (Far Bottom-Right) */}
          <div className="absolute bottom-6 right-8 z-20">
            <DeskIDCard />
          </div>

          {/* Item 8: Envelope (Bottom-Center-Left) */}
          <div className="absolute bottom-8 left-[380px] z-15">
            <DeskEnvelope />
          </div>

          {/* Item 9: Coffee Mug with Steam (Top-Mid-Left) */}
          <div className="absolute top-20 left-[340px] z-10">
            <DeskCoffeeMug />
          </div>

          {/* Item 10: Sticky Notes (Mid-Left) */}
          <div className="absolute top-[340px] left-8 z-10">
            <DeskStickyNotes />
          </div>

          {/* Item 11: Pens (Top-Mid-Right) */}
          <div className="absolute top-8 right-[430px] z-10">
            <DeskPens />
          </div>
        </div>
      </div>

      {/* 3. MOBILE VIEWPORT LAYOUT (Visible on screens < 1024px) */}
      {/* Converts the desk into an organized vertically scrolling stack of desk papers */}
      <div className="block lg:hidden px-4 py-6 space-y-6 max-w-lg mx-auto">
        {/* Mobile Header Banner */}
        <div className="text-center space-y-2 mb-4">
          <Sticker size="sm" color="#f59e0b" textColor="#000000" tilt={-2} sparkle>
            THE WORKSPACE ROOM
          </Sticker>
          <h2 className="font-pixel text-lg text-amber-200 leading-snug">
            Student Hackathon Desk (Mobile View)
          </h2>
          <p className="text-base text-slate-200 font-sans prose-measure mx-auto">
            Every sheet and prop below is an interactive portal to CrewX features.
          </p>
        </div>

        {/* 1. Tagline Sheet */}
        <TaglineSheet />

        {/* 2. Interactive Laptop */}
        <div className="flex justify-center">
          <LaptopItem />
        </div>

        {/* 3. Pinned Competitions Flyer */}
        <div className="flex justify-center">
          <PinnedFlyers />
        </div>

        {/* 4. Skill Cards */}
        <div className="flex justify-center pt-4">
          <SkillCardsFanned />
        </div>

        {/* 5. Trophy & Crew Score */}
        <div className="flex justify-center">
          <TrophyCertificate />
        </div>

        {/* 6. Desk Props Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <DeskNotebook className="w-full" />
          <DeskIDCard className="w-full" />
          <DeskEnvelope className="w-full" />
          <div className="p-4 bg-[#23150d] border-2 border-black flex items-center justify-around shadow-retro">
            <DeskCoffeeMug />
            <DeskStickyNotes className="scale-90" />
          </div>
        </div>
      </div>

      {/* Bottom Desk Edge */}
      <div className="w-full h-4 bg-[#180d07] border-t-2 border-black/80" />
    </div>
  );
}
