"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, ExternalLink, ShieldCheck, Heart, Globe } from "lucide-react";
import { avatarSrc } from "@/lib/avatar";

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
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

type Creator = {
  _id: string;
  name: string;
  image?: string;
  contentType?: string;
  channelName?: string;
  bio?: string;
  socials?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    website?: string;
  };
  channelLink?: string;
};

export default function FavoritesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function fetchFavorites() {
      try {
        const res = await fetch("/api/favorites");
        const data = await res.json();
        if (res.ok) {
          setFavorites(data.favorites);
        }
      } catch (err) {
        console.error("Failed to fetch favorites", err);
      } finally {
        setLoading(false);
      }
    }
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0B0E14]">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-[#00FFB2]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0E14] pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-[#FF2D55] border border-pink-100 dark:border-[#FF2D55]/20">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <span className="text-xs font-black uppercase tracking-widest text-pink-600 dark:text-[#FF2D55]">Your Collection</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white mb-4 italic tracking-tight"
          >
            FAVORITE <span className="text-indigo-600 dark:text-[#00FFB2]">CREATORS</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-600 dark:text-gray-400 max-w-2xl font-medium"
          >
            A curated list of visionaries you're following. Stay updated with their latest milestones and roadmaps.
          </motion.p>
        </div>

        {/* Favorites Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {favorites.length > 0 ? (
            favorites.map((creator, idx) => (
              <motion.div
                key={creator._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group bg-white dark:bg-[#121620] rounded-3xl border border-gray-200 dark:border-white/10 p-6 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative overflow-hidden flex flex-col items-center text-center"
              >
                {/* Visual Accent */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-pink-600 dark:via-[#FF2D55] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Avatar */}
                <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-black/50 border-4 border-white dark:border-[#1A1F2B] overflow-hidden shadow-lg mb-6 relative group-hover:ring-4 ring-pink-600/20 dark:ring-[#FF2D55]/20 transition-all">
                  <img
                    src={avatarSrc(creator.image)}
                    alt={creator.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-white dark:bg-[#121620] p-1.5 rounded-full shadow-md border border-gray-100 dark:border-white/10">
                    <ShieldCheck className="w-4 h-4 text-pink-600 dark:text-[#FF2D55]" />
                  </div>
                </div>

                {/* Info */}
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-1 group-hover:text-pink-600 dark:group-hover:text-[#FF2D55] transition-colors uppercase tracking-tight">
                  {creator.name}
                </h3>
                {creator.channelName && (
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 tracking-widest uppercase">
                    {creator.channelName}
                  </p>
                )}
                
                <span className="px-3 py-1 rounded-full bg-pink-50 dark:bg-[#FF2D55]/10 text-pink-600 dark:text-[#FF2D55] text-[10px] font-black uppercase border border-pink-100 dark:border-[#FF2D55]/20 mb-4">
                  {creator.contentType || "Creator"}
                </span>

                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 line-clamp-3 font-medium px-2 italic">
                  "{creator.bio || "Building the next big thing on CrowdFundx."}"
                </p>

                {/* Social Handles */}
                <div className="flex items-center gap-3 mb-6">
                  {creator.socials?.twitter && (
                    <Link href={creator.socials.twitter as string} target="_blank" className="p-2 rounded-lg bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-[#1DA1F2] transition-colors">
                      <TwitterIcon className="w-4 h-4" />
                    </Link>
                  )}
                  {creator.socials?.instagram && (
                    <Link href={creator.socials.instagram as string} target="_blank" className="p-2 rounded-lg bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-[#E4405F] transition-colors">
                      <InstagramIcon className="w-4 h-4" />
                    </Link>
                  )}
                  {(creator.socials?.youtube || (creator as any).channelLink) && (
                    <Link href={(creator.socials?.youtube || (creator as any).channelLink) as string} target="_blank" className="p-2 rounded-lg bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-[#FF0000] transition-colors">
                      <YoutubeIcon className="w-4 h-4" />
                    </Link>
                  )}
                  {creator.socials?.linkedin && (
                    <Link href={creator.socials.linkedin as string} target="_blank" className="p-2 rounded-lg bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-[#0A66C2] transition-colors">
                      <LinkedinIcon className="w-4 h-4" />
                    </Link>
                  )}
                  {creator.socials?.website && (
                    <Link href={creator.socials.website as string} target="_blank" className="p-2 rounded-lg bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-indigo-600 dark:hover:text-[#00FFB2] transition-colors">
                      <Globe className="w-4 h-4" />
                    </Link>
                  )}
                </div>

                {/* Action */}
                <div className="mt-auto w-full pt-4 border-t border-gray-50 dark:border-white/5">
                  <Link 
                    href={`/creators/${creator._id}`}
                    className="w-full py-3 rounded-2xl bg-gray-900 dark:bg-white/5 dark:hover:bg-white/10 text-white dark:text-white font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 group-hover:bg-pink-600 dark:group-hover:bg-[#FF2D55] dark:group-hover:text-white"
                  >
                    View Roadmap
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-white dark:bg-[#121620] rounded-[40px] border border-dashed border-gray-200 dark:border-white/10">
              <Heart className="w-12 h-12 text-gray-200 dark:text-white/5 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-sm mb-6">Your favorites list is empty.</p>
              <Link href="/creators" className="px-8 py-4 rounded-2xl bg-indigo-600 dark:bg-[#00FFB2] text-white dark:text-black font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl">
                 Discover Creators
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
