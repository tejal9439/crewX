import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RetroWindow, Sticker, Badge, PixelDivider } from '../../components/retro';
import { Button } from '../../components/common';
import { contactService } from '../../services/contactService';
import {
  Mail,
  Send,
  MessageSquare,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MapPin,
  Clock,
  Terminal,
} from 'lucide-react';

/**
 * ContactUsPage Component
 * Palette: Orange (#ea580c) and Sunflower (#eab308)
 * Desk airmail envelope styling, validation, dispatch confirmation receipt, and direct channels.
 */
export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Competition Partnership',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState(null);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Please provide your name.';
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = 'Please provide a valid email address.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errs.message = 'Message must be at least 10 characters.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const saved = await contactService.submitContact(formData);
      setSubmittedReceipt({
        id: `CWX-DISPATCH-${saved.id || Date.now()}`,
        timestamp: new Date(saved.created_at || Date.now()).toLocaleTimeString(),
        name: saved.name || formData.name,
        subject: saved.subject || formData.subject,
      });
      setFormData({
        name: '',
        email: '',
        subject: 'Competition Partnership',
        message: '',
      });
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        ...(err.fields || {}),
        message: err.fields?.message || err.message || 'Failed to send message.',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-theme="contact"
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
              Contact Dispatch
            </span>
          </div>

          <Badge variant="accent" size="sm" className="bg-[#ea580c] text-white">
            THEME: ORANGE & SUNFLOWER
          </Badge>
        </div>

        {/* Main Retro Window Container */}
        <RetroWindow
          title="Airmail Dispatch Terminal: Contact CrewX HQ"
          tabLabel="DISPATCH.TXT"
          address="crewx.app/contact"
          accent="#ea580c"
          status="Channel Active • Bangalore HQ Response < 12h"
          className="shadow-retro-xl"
        >
          <div className="space-y-6 select-text">
            {/* Airmail Envelope Header Motif */}
            <div className="p-5 bg-surface-sunken border-2 border-black space-y-2.5 relative overflow-hidden shadow-inner">
              {/* Airmail diagonal stripes bar */}
              <div
                className="h-2 w-full mb-2"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, #ef4444, #ef4444 10px, #3b82f6 10px, #3b82f6 20px, #ffffff 20px, #ffffff 30px)',
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <Sticker size="sm" color="#ea580c" textColor="#ffffff" tilt={-2} sparkle>
                  AIRMAIL ENVELOPE
                </Sticker>
                <span className="font-sans font-bold text-xs text-amber-300">
                  PRIORITY TRANSMISSION
                </span>
              </div>

              <h1 className="font-pixel text-xl md:text-2xl text-white leading-tight">
                Dispatch an Inquiry to CrewX Support
              </h1>
              <p className="text-base text-slate-200 font-sans prose-measure leading-relaxed">
                Have questions regarding hackathon partner integrations, team formation rules,
                or college student community partnerships? Our dispatch desk is monitored daily.
              </p>
            </div>

            {/* Success Receipt State */}
            {submittedReceipt && (
              <div className="p-4 bg-emerald-950/60 border-2 border-emerald-400 space-y-3 shadow-retro">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-300 flex-shrink-0" />
                  <h3 className="font-pixel text-sm text-emerald-200 uppercase">
                    Transmission Dispatched Successfully!
                  </h3>
                </div>
                <div className="p-3 bg-surface-dark border border-black font-mono text-sm text-slate-200 space-y-1">
                  <div>DISPATCH_TRACKING_ID: <span className="text-emerald-300 font-bold">{submittedReceipt.id}</span></div>
                  <div>SENDER: {submittedReceipt.name}</div>
                  <div>SUBJECT: {submittedReceipt.subject}</div>
                  <div>TIMESTAMP: {submittedReceipt.timestamp}</div>
                </div>
                <p className="text-sm font-sans text-slate-300">
                  Our core team in Bangalore will respond to your registered email address within 12 hours.
                </p>
                <Button
                  variant="retro"
                  size="sm"
                  onClick={() => setSubmittedReceipt(null)}
                >
                  Send Another Dispatch
                </Button>
              </div>
            )}

            {/* 2-Column Grid: Form on Left, Direct Channels on Right */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Form Column (2/3 width) */}
              <form onSubmit={handleSubmit} className="md:col-span-2 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-sans font-semibold text-slate-200">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Tejal Sharma"
                      className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-orange-400 shadow-inner"
                    />
                    {errors.name && (
                      <span className="text-xs text-rose-300 font-sans block">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-sans font-semibold text-slate-200">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="tejal@university.edu"
                      className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-orange-400 shadow-inner"
                    />
                    {errors.email && (
                      <span className="text-xs text-rose-300 font-sans block">
                        {errors.email}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-sans font-semibold text-slate-200">
                    Inquiry Category *
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white focus:outline-none focus:border-orange-400 shadow-inner"
                  >
                    <option value="Competition Partnership">Competition Partnership / Problem Statements</option>
                    <option value="Squad Quota Question">Smart India Hackathon Quota Guidelines</option>
                    <option value="Campus Ambassador">Campus Ambassador / College GDSC Club</option>
                    <option value="Technical Issue">Bug Report / Real-Time WebSocket Issue</option>
                    <option value="General Inquiry">General Feedback & Suggestions</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-sans font-semibold text-slate-200">
                    Detailed Message *
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your inquiry or competition details..."
                    className="w-full px-3 py-2 bg-surface-sunken border-2 border-black text-base font-sans text-white placeholder-slate-400 focus:outline-none focus:border-orange-400 shadow-inner leading-relaxed"
                  />
                  {errors.message && (
                    <span className="text-xs text-rose-300 font-sans block">
                      {errors.message}
                    </span>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  icon={<Send className="w-4 h-4" />}
                  className="!bg-[#ea580c] !text-white font-bold shadow-retro-sm"
                >
                  Transmit Dispatch
                </Button>
              </form>

              {/* Direct Channels Column (1/3 width) */}
              <div className="p-4 bg-surface-elevated border-2 border-black space-y-4 shadow-retro-sm font-sans text-sm">
                <div className="border-b border-black pb-2">
                  <h3 className="font-pixel text-sm text-amber-300 uppercase">
                    Direct Channels
                  </h3>
                  <span className="text-xs text-slate-300">
                    Live Community Desks
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <span className="font-bold text-white block">Discord Developer HQ</span>
                    <span className="text-slate-300 text-xs block">
                      #team-formation & #sih-announcements
                    </span>
                    <a
                      href="https://discord.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-orange-300 hover:underline font-sans font-bold text-xs inline-block"
                    >
                      Join Discord →
                    </a>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-white block">Bangalore Nodal Center</span>
                    <div className="text-slate-300 text-xs flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-300 flex-shrink-0" />
                      <span>Koramangala, Bangalore, India</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="font-bold text-white block">Operating Hours</span>
                    <div className="text-slate-300 text-xs flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                      <span>Mon - Sat: 9:00 AM - 9:00 PM IST</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-700 text-xs text-slate-300 leading-relaxed">
                  Emergency hackathon weekend hotline active 24/7 during SIH Grand Finale.
                </div>
              </div>
            </div>
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
