"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { avatarSrc, imageSrc } from "@/lib/avatar";
import StripeCheckout from "@/components/ui/StripeCheckout";
import SupportersLeaderboardModal from "@/components/ui/SupportersLeaderboardModal";
import React from "react";
import { 
  Loader2, 
  ExternalLink, 
  Target, 
  Calendar, 
  ShieldCheck, 
  Heart,
  ChevronRight,
  TrendingUp,
  Award,
  Gamepad2,
  Video,
  Cpu,
  Palette,
  FileText,
  Tent,
  GraduationCap,
  Camera,
  Music,
  Plane,
  Globe
} from "lucide-react";

// Brand-accurate SVG Icons
const TwitterIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.045 4.126H5.078z"/>
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.454C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

type Creator = {
  _id: string;
  name: string;
  image?: string;
  contentType?: string;
  channelName?: string;
  channelLink?: string;
  bio?: string;
  whySupportMe?: string;
  upcomingContent: any[];
  socials?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    website?: string;
  };
  portfolio?: any[];
  isVerified?: boolean;
};

function getRemainingToGoalUsd(item: {
  fundingGoal?: number;
  raised?: number;
}): number {
  const goal = Number(item.fundingGoal) || 0;
  const raised = Number(item.raised) || 0;
  return Math.round(Math.max(0, goal - raised) * 100) / 100;
}

const CategoryIcons: Record<string, any> = {
  Gaming: Gamepad2,
  Video: Video,
  Hardware: Cpu,
  Software: Cpu,
  Tech: Cpu,
  Art: Palette,
  Writing: FileText,
  Event: Tent,
  Tutorials: GraduationCap,
  Vlogging: Camera,
  Music: Music,
  Travel: Plane,
  Other: Globe
};

export default function CreatorDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user: currentUser, login } = useAuth();
  const [creator, setCreator] = useState<Creator | null>(null);
  const [topSupporters, setTopSupporters] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ totalRaised: 0, supporterCount: 0 });
  const [loading, setLoading] = useState(true);
  const [isFunding, setIsFunding] = useState<string | null>(null);
  const [fundAmount, setFundAmount] = useState(10);
  
  // Stripe state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  
  // Favorites state
  const [isFavoriting, setIsFavoriting] = useState(false);
  const isOwnProfile =
    currentUser != null && String(currentUser.id) === String(id);
  const isFavorited =
    !isOwnProfile &&
    (currentUser?.favorites?.includes(id as string) || false);

  useEffect(() => {
    async function fetchCreatorDetails() {
      try {
        const res = await fetch(`/api/creators/${id}`);
        const data = await res.json();
        if (res.ok) {
          setCreator(data.creator);
          setTopSupporters(data.topSupporters);
          setStats(data.stats);
        } else {
          router.push("/creators");
        }
      } catch (err) {
        console.error("Failed to fetch creator details", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCreatorDetails();
  }, [id, router]);

  useEffect(() => {
    if (!leaderboardOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLeaderboardOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [leaderboardOpen]);

  const initiateFunding = (item: any) => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    const remaining = getRemainingToGoalUsd(item);
    if (remaining <= 0) {
      toast.error("This goal is already fully funded.");
      return;
    }
    setSelectedContent(item);
    setFundAmount((prev) => Math.min(prev, remaining));
    setIsCheckoutOpen(true);
  };

  const handleFundSuccess = async () => {
    if (!selectedContent || !creator) return;

    try {
      const res = await fetch("/api/contribute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: creator._id,
          amount: fundAmount,
          category: selectedContent.category,
          contentId: selectedContent._id
        }),
      });

      if (res.ok) {
        toast.success(`Successfully funded $${fundAmount}!`, {
          icon: "🚀",
        });
        // Optimistic update
        setCreator(prev => {
          if (!prev) return null;
          const updatedRoadmap = prev.upcomingContent.map(item => 
            item._id === selectedContent._id ? { ...item, raised: item.raised + fundAmount } : item
          );
          return { ...prev, upcomingContent: updatedRoadmap };
        });
      } else {
        let message = "Funding failed. Please try again.";
        try {
          const data = await res.json();
          if (typeof data?.error === "string") message = data.error;
        } catch {
          /* ignore */
        }
        toast.error(message);
      }
    } catch (err) {
      console.error("Funding failed", err);
      toast.error("An error occurred during funding");
    }
  };

  const toggleFavorite = async () => {
    if (!currentUser) {
      router.push("/login");
      return;
    }
    if (String(currentUser.id) === String(id)) {
      return;
    }

    setIsFavoriting(true);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ creatorId: id }),
      });
      const data = await res.json();
      if (res.ok) {
        // Update local auth context
        login({ ...currentUser, favorites: data.favorites });
        const isNowFavorited = data.favorites.some(
          (fid: string) => String(fid) === String(id)
        );
        toast.success(isNowFavorited ? "Added to favorites!" : "Removed from favorites", {
          icon: isNowFavorited ? "💖" : "💔",
        });
      } else {
        const msg =
          typeof data?.error === "string"
            ? data.error
            : "Failed to update favorites";
        toast.error(msg);
      }
    } catch (err) {
      console.error("Failed to toggle favorite", err);
      toast.error("An error occurred");
    } finally {
      setIsFavoriting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-[#00FFB2]" />
      </div>
    );
  }

  if (!creator) return null;

  const leaderboardPreview = topSupporters.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0E14] pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Card */}
        <div className="bg-white dark:bg-[#121620] rounded-[48px] border border-gray-200 dark:border-white/10 p-8 md:p-12 shadow-2xl mb-12 relative overflow-hidden">
           {/* Decorative Background */}
           <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/5 dark:bg-[#00FFB2]/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
           
           <div className="flex flex-col lg:flex-row items-center lg:items-start gap-12 relative z-10">
              <div className="relative group">
                 <div className="w-48 h-48 rounded-full bg-gray-100 dark:bg-black/50 border-8 border-white dark:border-[#1A1F2B] overflow-hidden shadow-2xl relative">
                    <img
                      src={avatarSrc(creator.image)}
                      alt={creator.name}
                      className="w-full h-full object-cover"
                    />
                 </div>
                 <div className="absolute -bottom-2 -right-2 bg-indigo-600 dark:bg-[#00FFB2] p-4 rounded-full shadow-xl border-4 border-white dark:border-[#121620]">
                    <ShieldCheck className="w-8 h-8 text-white dark:text-black" />
                 </div>
              </div>

              <div className="flex-1 text-center lg:text-left">
                 <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mb-4">
                    <span className="px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-[#00FFB2]/10 text-indigo-600 dark:text-[#00FFB2] text-xs font-black uppercase tracking-widest border border-indigo-100 dark:border-[#00FFB2]/20">
                       {creator.contentType || "Creator"}
                    </span>
                    <span className="text-gray-400 font-bold uppercase tracking-tighter text-xs">Joined CrowdFundx 2026</span>
                 </div>
                 <div className="flex items-center justify-center lg:justify-start gap-3 mb-2">
                  <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white uppercase italic tracking-tighter">
                    {creator.name}
                  </h1>
                  {creator.isVerified && (
                    <ShieldCheck className="w-8 h-8 text-indigo-600 dark:text-[#00FFB2] drop-shadow-[0_0_10px_rgba(0,255,178,0.3)]" />
                  )}
                </div>
                 <p className="text-xl text-indigo-600 dark:text-[#00FFB2] font-black uppercase tracking-widest mb-4 border-b-2 border-indigo-100 dark:border-[#00FFB2]/20 inline-block">
                    {creator.channelName || "Independent Studio"}
                 </p>

                 {/* Social Handles Row */}
                 <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-8">
                    {(creator.socials?.youtube || creator.channelLink) && (
                      <Link href={(creator.socials?.youtube || creator.channelLink) as string} target="_blank" className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FF0000]/10 border border-[#FF0000]/20 text-[#FF0000] hover:bg-[#FF0000] hover:text-white transition-all shadow-sm" title="YouTube Channel">
                         <YoutubeIcon className="w-5 h-5" />
                         <span className="text-[10px] font-black uppercase tracking-widest">YouTube</span>
                      </Link>
                    )}
                    {creator.socials?.linkedin && (
                      <Link href={creator.socials.linkedin as string} target="_blank" className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 hover:text-[#0A66C2] hover:border-[#0A66C2] transition-all shadow-sm" title="LinkedIn">
                         <LinkedinIcon className="w-5 h-5" />
                         <span className="text-[10px] font-black uppercase tracking-widest">LinkedIn</span>
                      </Link>
                    )}
                    {creator.socials?.twitter && (
                      <Link href={creator.socials.twitter as string} target="_blank" className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 hover:text-[#1DA1F2] hover:border-[#1DA1F2] transition-all" title="Twitter">
                         <TwitterIcon className="w-5 h-5" />
                         <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Twitter</span>
                      </Link>
                    )}
                 </div>
                 <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl font-medium leading-relaxed italic mb-8">
                    "{creator.bio || "Building the next generation of digital experiences."}"
                 </p>
                 
                 <div className="flex flex-wrap justify-center lg:justify-start gap-6">
                    {!isOwnProfile && (
                      <button
                        type="button"
                        onClick={toggleFavorite}
                        disabled={isFavoriting}
                        className={`px-10 py-5 rounded-full font-black text-sm uppercase tracking-widest shadow-2xl hover:scale-105 transition-all flex items-center gap-3 ${
                          isFavorited
                            ? "bg-pink-600 text-white"
                            : "bg-gray-900 dark:bg-[#00FFB2] text-white dark:text-black"
                        }`}
                      >
                        {isFavoriting ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Heart
                            className={`w-5 h-5 ${isFavorited ? "fill-current" : ""}`}
                          />
                        )}
                        {isFavorited ? "Favorited" : "Add to Favorites"}
                      </button>
                    )}
                 </div>
              </div>
           </div>
        </div>

        {/* Content Tabs / Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
           {/* Left: About & Vision */}
           <div className="lg:col-span-2 space-y-12">
              <section className="bg-white dark:bg-[#121620] p-10 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-sm">
                 <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-8 italic flex items-center gap-3">
                    <TrendingUp className="w-8 h-8 text-indigo-600 dark:text-[#00FFB2]" /> THE <span className="text-indigo-600 dark:text-[#00FFB2]">VISION</span>
                 </h2>
                 <p className="text-lg text-gray-600 dark:text-gray-400 font-medium leading-relaxed whitespace-pre-wrap">
                    {creator.whySupportMe || "No detailed pitch available for this creator."}
                 </p>
              </section>

              {/* Portfolio Section */}
              {creator.portfolio && creator.portfolio.length > 0 && (
                <section>
                  <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-8 italic flex items-center gap-3">
                     <Award className="w-8 h-8 text-indigo-600 dark:text-[#00FFB2]" /> RECENT <span className="text-indigo-600 dark:text-[#00FFB2]">SUCCESSES</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {creator.portfolio.map((item: any, i: number) => (
                       <motion.div 
                         key={i}
                         initial={{ opacity: 0, y: 20 }}
                         whileInView={{ opacity: 1, y: 0 }}
                         className="group bg-white dark:bg-[#121620] rounded-[32px] border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm hover:shadow-xl transition-all"
                       >
                          <div className="h-48 w-full overflow-hidden bg-gray-100 dark:bg-black/40">
                            <img
                              src={imageSrc(item.mediaUrl)}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          </div>
                          <div className="p-6">
                             <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tight">{item.title}</h3>
                             <p className="text-sm text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                                {item.description}
                             </p>
                          </div>
                       </motion.div>
                     ))}
                  </div>
                </section>
              )}

              <section>
                 <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-8 italic flex items-center gap-3">
                    <Calendar className="w-8 h-8 text-indigo-600 dark:text-[#00FFB2]" /> UPCOMING <span className="text-indigo-600 dark:text-[#00FFB2]">ROADMAP</span>
                 </h2>
                 <div className="space-y-6">
                    {creator.upcomingContent && creator.upcomingContent.length > 0 ? (
                      creator.upcomingContent.map((item, i) => (
                        <motion.div 
                          key={item._id || i}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          className="group bg-white dark:bg-[#121620] p-8 rounded-[32px] border border-gray-200 dark:border-white/10 shadow-sm hover:shadow-xl transition-all"
                        >
                           <div className="flex flex-col md:flex-row justify-between gap-8">
                              <div className="flex-1">
                                 <div className="flex items-center gap-3 mb-4">
                                    <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-black/40 text-[9px] font-black text-gray-600 dark:text-gray-400 uppercase tracking-widest border border-gray-200 dark:border-white/5 flex items-center gap-2">
                                       {CategoryIcons[item.category] && React.createElement(CategoryIcons[item.category], { className: "w-3 h-3" })}
                                       {item.category}
                                    </span>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase">{item.status} • {item.targetDate}</span>
                                 </div>
                                 <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">{item.title}</h3>
                                 <p className="text-gray-600 dark:text-gray-400 font-medium mb-6">
                                    {item.description}
                                 </p>
                                 
                                 {/* Funding Bar */}
                                 <div className="bg-gray-50 dark:bg-black/20 p-6 rounded-2xl border border-gray-100 dark:border-white/5">
                                    <div className="flex justify-between items-end mb-3">
                                       <div>
                                          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2]">Gathering Support</p>
                                          <p className="text-2xl font-black text-gray-900 dark:text-white">${item.raised} <span className="text-sm text-gray-400 font-medium">/ ${item.fundingGoal}</span></p>
                                       </div>
                                       <p className="text-sm font-black text-indigo-600 dark:text-[#00FFB2]">
                                          {Math.round((item.raised / (item.fundingGoal || 1)) * 100)}% Funded
                                       </p>
                                    </div>
                                    <div className="h-4 w-full bg-white dark:bg-white/5 rounded-full overflow-hidden border border-gray-100 dark:border-white/10">
                                       <motion.div 
                                          initial={{ width: 0 }}
                                          whileInView={{ width: `${Math.min((item.raised / (item.fundingGoal || 1)) * 100, 100)}%` }}
                                          className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-[#00FFB2] dark:to-cyan-400" 
                                       />
                                    </div>
                                 </div>
                              </div>

                              <div className="md:w-64 flex flex-col justify-center gap-4">
                                 <div className="bg-gray-50 dark:bg-black p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                                    <p className="text-[10px] font-black uppercase text-gray-400 mb-3 text-center">Support Amount</p>
                                    <div className="flex justify-center gap-2 mb-4">
                                       {[5, 10, 25, 50].map(amt => {
                                          const remaining = getRemainingToGoalUsd(item);
                                          const effectiveAmt = Math.min(amt, remaining);
                                          const disabled = remaining <= 0;
                                          return (
                                          <button 
                                            key={amt}
                                            type="button"
                                            disabled={disabled}
                                            onClick={() => setFundAmount(effectiveAmt)}
                                            className={`w-10 h-10 rounded-lg text-[10px] font-black transition-all border ${
                                              fundAmount === effectiveAmt ? "bg-indigo-600 text-white border-indigo-600" : "bg-white dark:bg-white/5 text-gray-500 border-gray-200 dark:border-white/10"
                                            } ${disabled ? "opacity-40 pointer-events-none" : ""}`}
                                          >
                                             ${amt}
                                          </button>
                                       );})}
                                    </div>
                                    <button 
                                      type="button"
                                      disabled={getRemainingToGoalUsd(item) <= 0}
                                      onClick={() => initiateFunding(item)}
                                      className="w-full py-4 rounded-xl bg-gray-900 dark:bg-white/10 hover:bg-indigo-600 dark:hover:bg-[#00FFB2] text-white dark:text-white dark:hover:text-black font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                                    >
                                       {getRemainingToGoalUsd(item) <= 0 ? "Goal met" : "Fuel This Idea"}
                                       <ChevronRight className="w-4 h-4" />
                                    </button>
                                 </div>
                              </div>
                           </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="py-20 text-center bg-white dark:bg-[#121620] rounded-[32px] border border-gray-200 dark:border-white/10">
                         <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">No roadmap items listed yet.</p>
                      </div>
                    )}
                 </div>
              </section>

              {/* Stripe Checkout Mock */}
              <StripeCheckout 
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
                onSuccess={handleFundSuccess}
                amount={fundAmount}
                onAmountChange={setFundAmount}
                itemName={selectedContent?.title || "Upcoming Content"}
                creatorName={creator.name}
                maxContributionUsd={
                  selectedContent
                    ? getRemainingToGoalUsd(selectedContent)
                    : undefined
                }
              />
           </div>

           {/* Right: Leaderboard & Stats */}
           <div className="space-y-8">
              <section className="bg-gray-900 dark:bg-[#121620] p-8 rounded-[40px] text-white border border-white/5 shadow-2xl">
                 <h2 className="text-xl font-black mb-8 italic border-b border-white/10 pb-4">
                    <Award className="w-6 h-6 inline mr-2 text-[#00FFB2]" /> TOP <span className="text-[#00FFB2]">ANGELS</span>
                 </h2>
                 <div className="space-y-4">
                    {leaderboardPreview.length > 0 ? leaderboardPreview.map((supporter, i) => (
                      <div key={supporter._id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:border-[#00FFB2]/30 transition-colors">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#00FFB2]/20 flex items-center justify-center text-[#00FFB2] font-black text-xs">
                               #{i + 1}
                            </div>
                            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-800">
                              <img
                                src={avatarSrc(supporter.image)}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                               <p className="text-sm font-bold group-hover:text-[#00FFB2] transition-colors">{supporter.name}</p>
                               <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Angel Backer</p>
                            </div>
                         </div>
                         <p className="font-black text-[#00FFB2]">${supporter.totalContributed}</p>
                      </div>
                    )) : (
                      <p className="text-xs text-center text-gray-500 py-4 italic">No angels yet. Be the first!</p>
                    )}
                 </div>
                 <button
                    type="button"
                    onClick={() => setLeaderboardOpen(true)}
                    className="w-full mt-8 py-4 rounded-2xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-[#00FFB2] transition-colors"
                  >
                    View Leaderboard
                  </button>
              </section>

              <section className="bg-white dark:bg-[#121620] p-8 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-sm">
                 <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6 italic">
                    <Target className="w-6 h-6 inline mr-2 text-indigo-600 dark:text-[#00FFB2]" /> STATS
                 </h2>
                 <div className="space-y-6">
                    <div>
                       <div className="flex justify-between text-[10px] font-black uppercase text-gray-400 mb-1">
                          <span>Global Support</span>
                          <span>{Math.round((stats.totalRaised / 10000) * 100)}% to Milestone</span>
                       </div>
                       <div className="h-2 w-full bg-gray-100 dark:bg-black rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-indigo-600 dark:bg-[#00FFB2]" 
                            style={{ width: `${Math.min((stats.totalRaised / 10000) * 100, 100)}%` }}
                          />
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-2xl bg-gray-50 dark:bg-black/20 text-center">
                          <p className="text-2xl font-black text-gray-900 dark:text-white">${stats.totalRaised}</p>
                          <p className="text-[10px] font-black tracking-widest text-gray-400 uppercase">Total Gifted</p>
                       </div>
                       <div className="p-4 rounded-2xl bg-gray-50 dark:bg-black/20 text-center">
                          <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.supporterCount}</p>
                          <p className="text-[10px] font-black tracking-widest text-gray-400 uppercase">Backers</p>
                       </div>
                    </div>
                 </div>
              </section>
           </div>
        </div>
      </div>

      <SupportersLeaderboardModal
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        creatorName={creator.name}
        supporters={topSupporters}
      />
    </div>
  );
}
