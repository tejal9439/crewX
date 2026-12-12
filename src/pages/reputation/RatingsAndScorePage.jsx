import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RetroWindow,
  Sticker,
  Badge,
  PixelDivider,
  Avatar,
  LoadingBar,
} from '../../components/retro';
import { Button, Modal } from '../../components/common';
import { useAuthStore } from '../../store/authStore';
import { useTeamStore } from '../../store/teamStore';
import { useNotificationStore } from '../../store/notificationStore';
import { reputationService } from '../../services/reputationService';
import {
  Star,
  Award,
  ShieldCheck,
  CheckCircle2,
  Users,
  Sparkles,
  TrendingUp,
  MessageSquare,
  ThumbsUp,
  Plus,
  Send,
  Zap,
} from 'lucide-react';

/**
 * RatingsAndScorePage Component
 * Palette: Gold Stars with Purple (#eab308 and #9333ea)
 * Crew Score showcase, trait progress bars, delivery reliability metrics,
 * verified peer endorsements, and interactive Rate-a-Teammate modal.
 */
export default function RatingsAndScorePage() {
  const { user } = useAuthStore();
  const { squads, fetchSquads } = useTeamStore();
  const { addNotification } = useNotificationStore();

  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [successToast, setSuccessToast] = useState(null);
  const [overallScore, setOverallScore] = useState(95);
  const [deliveryReliability, setDeliveryReliability] = useState(95);
  const [traits, setTraits] = useState([
    { name: 'Technical Depth & Architecture', score: 92, accent: '#eab308', icon: <Zap className="w-3.5 h-3.5 text-yellow-400" /> },
    { name: 'Delivery Reliability & Speed', score: 95, accent: '#10b981', icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> },
    { name: 'Team Collaboration & Teamwork', score: 94, accent: '#9333ea', icon: <Users className="w-3.5 h-3.5 text-purple-400" /> },
    { name: 'Communication & Leadership', score: 90, accent: '#06b6d4', icon: <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> },
  ]);
  const [peerReviews, setPeerReviews] = useState([]);
  const [ratableMembers, setRatableMembers] = useState([]);

  // Rate-a-Teammate Form State
  const [rateForm, setRateForm] = useState({
    rateeId: '',
    teamId: '',
    technicalRating: 5,
    deliveryRating: 5,
    collaborationRating: 5,
    comment: '',
  });

  useEffect(() => {
    if (squads.length === 0) fetchSquads();
  }, [squads.length, fetchSquads]);

  useEffect(() => {
    if (!user?.id || user.isGuest) return;
    let active = true;
    reputationService
      .getUserReputation(user.id)
      .then((rep) => {
        if (!active) return;
        const iconMap = {
          technical: <Zap className="w-3.5 h-3.5 text-yellow-400" />,
          delivery: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />,
          collaboration: <Users className="w-3.5 h-3.5 text-purple-400" />,
          communication: <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />,
        };
        setOverallScore(rep.overallScore);
        setDeliveryReliability(rep.deliveryReliability);
        setTraits(rep.traits.map((t) => ({ ...t, icon: iconMap[t.key] || iconMap.technical })));
        setPeerReviews(rep.recentRatings);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, [user?.id, user?.isGuest]);

  useEffect(() => {
    const targetTeamId = rateForm.teamId || squads[0]?.id;
    if (!targetTeamId) return;
    if (!rateForm.teamId) {
      setRateForm((prev) => ({ ...prev, teamId: String(targetTeamId) }));
    }
    let active = true;
    reputationService
      .getRatableMembers(targetTeamId)
      .then((members) => {
        if (!active) return;
        setRatableMembers(members);
        if (members.length > 0 && !members.some((m) => String(m.user_id) === String(rateForm.rateeId))) {
          setRateForm((prev) => ({ ...prev, rateeId: String(members[0].user_id) }));
        }
      })
      .catch(() => setRatableMembers([]));
    return () => {
      active = false;
    };
  }, [rateForm.teamId, squads]);

  const handleRateSubmit = async (e) => {
    e.preventDefault();
    if (!rateForm.comment.trim() || !rateForm.rateeId || !rateForm.teamId) return;

    try {
      const created = await reputationService.submitRating(rateForm);
      const selectedMember = ratableMembers.find(
        (m) => String(m.user_id) === String(rateForm.rateeId)
      );
      setPeerReviews((prev) => [created, ...prev]);
      setRateModalOpen(false);

      addNotification({
        type: 'rating',
        title: 'Peer Evaluation Recorded',
        message: `Your verified rating for ${selectedMember?.full_name || 'teammate'} was logged to the reputation graph.`,
        priority: 'normal',
      });

      setSuccessToast(`Peer evaluation recorded for ${selectedMember?.full_name || 'teammate'}!`);
      setTimeout(() => setSuccessToast(null), 4000);

      setRateForm((prev) => ({
        ...prev,
        technicalRating: 5,
        deliveryRating: 5,
        collaborationRating: 5,
        comment: '',
      }));
    } catch (err) {
      setSuccessToast(err.message || 'Could not submit evaluation.');
      setTimeout(() => setSuccessToast(null), 4000);
    }
  };

  return (
    <div
      data-theme="ratings-score"
      className="min-h-screen bg-surface-dark text-neutral-100 p-4 md:p-8 font-sans transition-colors duration-200"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-sans pb-2 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <Link to="/home" className="text-slate-300 hover:text-white">
              Home
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-accent font-pixel uppercase font-bold">
              Crew Score & Peer Reputation
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="accent" size="sm" className="bg-[#eab308] text-black font-bold">
              THEME: GOLD STARS & PURPLE
            </Badge>

            <Button
              variant="primary"
              size="sm"
              icon={<Star className="w-3.5 h-3.5" />}
              onClick={() => setRateModalOpen(true)}
              className="bg-[#eab308] text-black hover:bg-yellow-300 font-bold"
            >
              Rate a Teammate
            </Button>
          </div>
        </div>

        {/* Success Toast */}
        {successToast && (
          <div
            role="status"
            className="p-3 bg-yellow-950 border-3 border-yellow-500 text-yellow-200 font-pixel text-xs shadow-retro flex items-center justify-between animate-fade-in"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-yellow-400" />
              <span>{successToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessToast(null)}
              className="text-yellow-400 font-mono text-xs px-2 hover:bg-yellow-900"
            >
              ✕
            </button>
          </div>
        )}

        {/* ==============================================================
            MAIN RETRO WINDOW
           ============================================================== */}
        <RetroWindow
          title="Crew Score Reputation Matrix: Verified Hackathon Track Record"
          tabLabel="SCORE.EXE"
          address="crewx.app/reputation"
          accent="#eab308"
          status="Algorithmic Reputation Graph • Peer-Evaluated Delivery Rate: 98%"
          className="shadow-retro-xl"
        >
          <div className="space-y-8 select-text">
            {/* 1. Hero Score Banner */}
            <div className="p-6 bg-gradient-to-r from-yellow-950/60 via-surface-card to-purple-950/60 backdrop-blur-sm border-3 border-amber-400 shadow-retro-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                {/* Big Score Badge */}
                <div className="relative p-2 bg-surface-sunken border-3 border-amber-400 text-center shadow-retro w-28 h-28 flex flex-col items-center justify-center flex-shrink-0">
                  <span className="font-sans font-bold text-xs text-slate-300 block">
                    CREW SCORE
                  </span>
                  <span className="font-pixel text-3xl text-yellow-300 font-bold leading-none my-1">
                    {overallScore}
                  </span>
                  <span className="text-xs font-sans text-emerald-300 font-bold">
                    TOP 1% RANK
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-pixel text-lg md:text-xl text-white">
                      {user?.name || 'Tejal Sharma'}
                    </h2>
                    <Sticker size="sm" color="#eab308" textColor="#000000" tilt={-2} sparkle>
                      VERIFIED ELITE BUILDER
                    </Sticker>
                  </div>

                  <p className="font-sans text-base text-sky-300 font-medium">
                    {user?.role || 'Full Stack & Lead Architect'} • Bangalore University
                  </p>

                  <p className="font-sans text-base text-slate-200 leading-relaxed prose-measure">
                    Computed from 5 verified national hackathons with multi-dimensional peer evaluations for technical depth, sprint delivery reliability, and team leadership.
                  </p>
                </div>
              </div>

              {/* Quick Metrics Pillar */}
              <div className="grid grid-cols-2 gap-3 w-full md:w-auto font-sans text-sm text-center flex-shrink-0">
                <div className="p-3 bg-surface-sunken border border-neutral-800">
                  <span className="font-sans font-bold text-xs text-slate-300 block">DELIVERY RATE</span>
                  <span className="font-pixel text-lg text-emerald-300 font-bold">{deliveryReliability}%</span>
                </div>
                <div className="p-3 bg-surface-sunken border border-neutral-800">
                  <span className="font-sans font-bold text-xs text-slate-300 block">HACKATHONS</span>
                  <span className="font-pixel text-lg text-white font-bold">5 Played</span>
                </div>
                <div className="p-3 bg-surface-sunken border border-neutral-800">
                  <span className="font-sans font-bold text-xs text-slate-300 block">PODIUM FINISHES</span>
                  <span className="font-pixel text-lg text-yellow-300 font-bold">3 Wins 🏆</span>
                </div>
                <div className="p-3 bg-surface-sunken border border-neutral-800">
                  <span className="font-sans font-bold text-xs text-slate-300 block">ABANDONED ROSTERS</span>
                  <span className="font-pixel text-lg text-emerald-300 font-bold">0 (Zero)</span>
                </div>
              </div>
            </div>

            {/* 2. Trait Progress Bars */}
            <div className="space-y-4">
              <div>
                <h3 className="font-pixel text-sm md:text-base text-yellow-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  EVALUATED TECHNICAL & COLLABORATION TRAIT BARS
                </h3>
                <p className="text-sm font-sans text-slate-300 mt-1">
                  Quantified peer evaluations aggregated across sprint teammates.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {traits.map((trait) => (
                  <div
                    key={trait.name}
                    className="p-4 bg-surface-sunken border-2 border-black space-y-2 shadow-retro-sm"
                  >
                    <div className="flex items-center justify-between text-sm font-sans">
                      <span className="flex items-center gap-2 font-bold text-white">
                        {trait.icon}
                        <span>{trait.name}</span>
                      </span>
                      <span className="font-pixel text-sm text-yellow-300">
                        {trait.score}%
                      </span>
                    </div>

                    {/* Retro Segmented Bar */}
                    <div className="h-3 w-full bg-neutral-900 border border-neutral-800 p-0.5 flex gap-1">
                      {[...Array(20)].map((_, i) => {
                        const isFilled = i < Math.round((trait.score / 100) * 20);
                        return (
                          <span
                            key={i}
                            className="flex-1 h-full transition-all"
                            style={{
                              backgroundColor: isFilled ? trait.accent : '#262626',
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <PixelDivider variant="mixed" count={9} />

            {/* 3. Verified Peer Reviews Roster */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-pixel text-sm md:text-base text-purple-300 flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-300" />
                    VERIFIED TEAMMATE ENDORSEMENTS & REVIEWS
                  </h3>
                  <p className="text-sm font-sans text-slate-300 mt-1">
                    Peer evaluations submitted upon hackathon sprint completion.
                  </p>
                </div>

                <Badge variant="accent" size="sm">
                  {peerReviews.length} Verified Endorsements
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {peerReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 bg-surface-sunken border-2 border-black space-y-3 shadow-retro-sm flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar name={rev.author} size={34} sparkles showFrame={false} />
                          <div>
                            <h4 className="font-pixel text-sm text-white">
                              {rev.author}
                            </h4>
                            <p className="text-xs font-sans text-sky-300">
                              {rev.authorRole}
                            </p>
                          </div>
                        </div>

                        {/* Star Rating */}
                        <div className="flex items-center text-yellow-300" title={`${rev.stars} / 5 Stars`}>
                          {[...Array(rev.stars)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" />
                          ))}
                        </div>
                      </div>

                      <p className="font-sans text-base text-slate-100 italic leading-relaxed pt-1">
                        "{rev.comment}"
                      </p>
                    </div>

                    <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-xs font-sans text-slate-300">
                      <span>{rev.event}</span>
                      <span>{rev.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </RetroWindow>

        {/* ==============================================================
            RATE-A-TEAMMATE INTERACTIVE MODAL
           ============================================================== */}
        {rateModalOpen && (
          <Modal
            isOpen={rateModalOpen}
            onClose={() => setRateModalOpen(false)}
            title="Submit Verified Peer Evaluation"
            accent="#eab308"
            size="md"
          >
            <form onSubmit={handleRateSubmit} className="space-y-4 font-sans text-base">
              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  TEAMMATE TO EVALUATE:
                </label>
                <select
                  value={rateForm.rateeId}
                  onChange={(e) =>
                    setRateForm({ ...rateForm, rateeId: e.target.value })
                  }
                  className="w-full bg-surface-sunken border-2 border-black p-2.5 text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  {ratableMembers.map((m) => (
                    <option key={m.user_id} value={m.user_id} disabled={m.already_rated}>
                      {m.full_name} ({m.role}) {m.already_rated ? '— Already Rated' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  SQUAD / COMPETITION:
                </label>
                <select
                  value={rateForm.teamId}
                  onChange={(e) =>
                    setRateForm({ ...rateForm, teamId: e.target.value, rateeId: '' })
                  }
                  className="w-full bg-surface-sunken border-2 border-black p-2.5 text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                >
                  {squads.map((sq) => (
                    <option key={sq.id} value={sq.id}>
                      {sq.name} — {sq.competitionTitle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Star Rating Selectors */}
              <div className="space-y-2.5 p-3.5 bg-surface-sunken border border-neutral-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white font-medium">Technical Depth:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setRateForm({ ...rateForm, technicalRating: star })
                        }
                        className="p-0.5 hover:scale-125 transition-transform"
                      >
                        <Star
                          className={`w-4 h-4 ${star <= rateForm.technicalRating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-slate-500'
                            }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-white font-medium">Delivery Reliability:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setRateForm({ ...rateForm, deliveryRating: star })
                        }
                        className="p-0.5 hover:scale-125 transition-transform"
                      >
                        <Star
                          className={`w-4 h-4 ${star <= rateForm.deliveryRating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-slate-500'
                            }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-white font-medium">Team Collaboration:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setRateForm({ ...rateForm, collaborationRating: star })
                        }
                        className="p-0.5 hover:scale-125 transition-transform"
                      >
                        <Star
                          className={`w-4 h-4 ${star <= rateForm.collaborationRating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-slate-500'
                            }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Endorsement Note */}
              <div className="space-y-1.5">
                <label className="font-sans font-semibold text-sm text-slate-200 block">
                  WRITTEN ENDORSEMENT / REVIEW *
                </label>
                <textarea
                  rows={3}
                  value={rateForm.comment}
                  onChange={(e) =>
                    setRateForm({ ...rateForm, comment: e.target.value })
                  }
                  placeholder="Share details on sprint velocity, problem-solving, and communication..."
                  className="w-full bg-surface-sunken border-2 border-black p-2.5 text-base text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
                <Button
                  type="button"
                  variant="retro"
                  size="sm"
                  onClick={() => setRateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Send className="w-3.5 h-3.5" />}
                  className="bg-amber-400 text-black hover:bg-yellow-300 font-bold"
                >
                  Publish Verified Evaluation
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}
