"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, ExternalLink, ShieldCheck, Search, Filter, TrendingUp, Globe } from "lucide-react";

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
import { avatarSrc } from "@/lib/avatar";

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
  isVerified?: boolean;
};

export default function CreatorsPage() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [trending, setTrending] = useState<Creator[]>([]);
  const [recommended, setRecommended] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    async function fetchDiscovery() {
      try {
        const [creatorsRes, discoveryRes] = await Promise.all([
          fetch("/api/creators"),
          fetch("/api/discovery"),
        ]);

        if (creatorsRes.ok) {
          const creatorsData = await creatorsRes.json();
          setCreators(creatorsData.creators);
        }

        if (discoveryRes.ok) {
          const discoveryData = await discoveryRes.json();
          setTrending(discoveryData.trending ?? []);
          setRecommended(discoveryData.recommended ?? []);
        }
      } catch (err) {
        console.error("Failed to fetch page data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDiscovery();
  }, []);

  const categories = ["All", ...Array.from(new Set(creators.map(c => c.contentType).filter((c): c is string => !!c)))];

  const filteredCreators = creators.filter(creator => {
    const matchesSearch = creator.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (creator.channelName && creator.channelName.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || creator.contentType === selectedCategory;
    return matchesSearch && matchesCategory;
  }) as Creator[];

  if (loading) {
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
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white mb-4 italic tracking-tight"
          >
            MEET THE <span className="text-indigo-600 dark:text-[#00FFB2]">CREATORS</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-600 dark:text-gray-400 max-w-2xl font-medium"
          >
            Discover the visionaries, builders, and artists pushing the boundaries of what's possible.
          </motion.p>
        </div>

        {/* Discovery Sections */}
        <div className="space-y-16 mb-20">
           {recommended.length > 0 && searchQuery === "" && selectedCategory === "All" && (
             <section>
                <div className="flex items-center justify-between mb-8">
                   <h2 className="text-2xl font-black text-gray-900 dark:text-white italic tracking-tight">
                      RECOMMENDED <span className="text-indigo-600 dark:text-[#00FFB2]">FOR YOU</span>
                   </h2>
                   <div className="h-px flex-1 bg-gray-200 dark:bg-white/5 mx-6" />
                </div>
                <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide -mx-4 px-4">
                   {recommended.map((creator, idx) => (
                     <Link key={creator._id} href={`/creators/${creator._id}`} className="min-w-[280px] group">
                        <div className="bg-white dark:bg-[#121620] rounded-[32px] p-6 border border-gray-200 dark:border-white/10 hover:shadow-2xl transition-all">
                           <div className="flex items-center gap-4 mb-4">
                              <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-black/40 overflow-hidden ring-2 ring-indigo-600/20">
                                 <img
                                   src={avatarSrc(creator.image)}
                                   alt=""
                                   className="w-full h-full object-cover"
                                 />
                              </div>
                              <div>
                                 <div className="flex items-center gap-1.5 mb-0.5">
                                    <h3 className="font-black text-gray-900 dark:text-white uppercase text-sm tracking-tight group-hover:text-indigo-600 dark:group-hover:text-[#00FFB2] line-clamp-1">{creator.name}</h3>
                                    {creator.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-[#00FFB2]" />}
                                 </div>
                                 <span className="text-[10px] font-bold text-gray-500 uppercase">{creator.contentType}</span>
                              </div>
                           </div>
                           <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 font-medium italic mb-4">"{creator.bio}"</p>
                              <div className="flex items-center gap-2">
                                 {creator.socials?.twitter && <TwitterIcon className="w-4 h-4 text-gray-400 hover:text-[#1DA1F2] transition-colors" />}
                                 {creator.socials?.instagram && <InstagramIcon className="w-4 h-4 text-gray-400 hover:text-[#E4405F] transition-colors" />}
                                 {(creator.socials?.youtube || (creator as any).channelLink) && <YoutubeIcon className="w-4 h-4 text-[#FF0000] opacity-70 hover:opacity-100 transition-opacity" />}
                                 {creator.socials?.linkedin && <LinkedinIcon className="w-4 h-4 text-[#0A66C2] opacity-70 hover:opacity-100 transition-opacity" />}
                                 {creator.socials?.website && <Globe className="w-4 h-4 text-gray-400 hover:text-indigo-600 transition-colors" />}
                              </div>
                        </div>
                     </Link>
                   ))}
                </div>
             </section>
           )}

           {trending.length > 0 && searchQuery === "" && selectedCategory === "All" && (
             <section>
                <div className="flex items-center justify-between mb-8">
                   <h2 className="text-2xl font-black text-gray-900 dark:text-white italic tracking-tight">
                      TRENDING <span className="text-indigo-600 dark:text-[#00FFB2]">NOW</span>
                   </h2>
                   <div className="h-px flex-1 bg-gray-200 dark:bg-white/5 mx-6" />
                </div>
                <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide -mx-4 px-4 text-white">
                   {trending.map((creator, idx) => (
                     <Link key={creator._id} href={`/creators/${creator._id}`} className="min-w-[320px] group relative">
                        <div className="absolute top-0 right-0 p-4 z-10">
                           <TrendingUp className="w-5 h-5 text-[#00FFB2]" />
                        </div>
                        <div className="bg-gray-900 dark:bg-[#1A1F2B] rounded-[40px] p-8 border border-white/5 group-hover:shadow-[0_0_40px_-10px_rgba(0,255,178,0.3)] transition-all overflow-hidden relative">
                           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00FFB2] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                           <div className="relative z-10">
                              <span className="text-[10px] font-black tracking-widest text-[#00FFB2]/60 uppercase mb-4 block">Crowd Favorite</span>
                              <div className="flex items-center gap-2 mb-1">
                                 <h3 className="text-xl font-black group-hover:text-[#00FFB2] transition-colors uppercase italic">{creator.name}</h3>
                                 {creator.isVerified && <ShieldCheck className="w-4 h-4 text-[#00FFB2]" />}
                              </div>
                              <p className="text-xs text-gray-400 mb-6 font-bold uppercase tracking-tighter">{creator.channelName}</p>
                              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                 <div className="flex items-center gap-3">
                                    {creator.socials?.twitter && <TwitterIcon className="w-4 h-4 text-[#00FFB2]/50 hover:text-[#00FFB2] transition-colors" />}
                                    {creator.socials?.instagram && <InstagramIcon className="w-4 h-4 text-[#00FFB2]/50 hover:text-[#00FFB2] transition-colors" />}
                                 </div>
                                 <span className="text-[10px] font-black text-[#00FFB2] uppercase tracking-widest">{creator.contentType || "Visionary"}</span>
                              </div>
                           </div>
                        </div>
                     </Link>
                   ))}
                </div>
             </section>
           )}
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-6 mb-12 items-center justify-between bg-white dark:bg-[#121620] p-6 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text"
              placeholder="Search by name or channel..."
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                  selectedCategory === cat 
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-lg" 
                    : "bg-gray-100 dark:bg-white/5 border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Creators Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredCreators.length > 0 ? (
            filteredCreators.map((creator, idx) => (
              <motion.div
                key={creator._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="group bg-white dark:bg-[#121620] rounded-3xl border border-gray-200 dark:border-white/10 p-6 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative overflow-hidden flex flex-col items-center text-center"
              >
                {/* Visual Accent */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-indigo-600 dark:via-[#00FFB2] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Avatar */}
                <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-black/50 border-4 border-white dark:border-[#1A1F2B] overflow-hidden shadow-lg mb-6 relative group-hover:ring-4 ring-indigo-600/20 dark:ring-[#00FFB2]/20 transition-all">
                  <img
                    src={avatarSrc(creator.image)}
                    alt={creator.name}
                    className="w-full h-full object-cover"
                  />
                  {creator.contentType && (
                    <div className="absolute -bottom-1 -right-1 bg-white dark:bg-[#121620] p-1.5 rounded-full shadow-md border border-gray-100 dark:border-white/10">
                      <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-[#00FFB2]" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex items-center justify-center gap-2 mb-1">
                   <h3 className="text-xl font-black text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-[#00FFB2] transition-colors uppercase tracking-tight">
                     {creator.name}
                   </h3>
                   {creator.isVerified && <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-[#00FFB2]" />}
                </div>
                {creator.channelName && (
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 tracking-widest uppercase">
                    {creator.channelName}
                  </p>
                )}
                
                <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-[#00FFB2]/10 text-indigo-600 dark:text-[#00FFB2] text-[10px] font-black uppercase border border-indigo-100 dark:border-[#00FFB2]/20 mb-4">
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
                    className="w-full py-3 rounded-2xl bg-gray-900 dark:bg-white/5 dark:hover:bg-white/10 text-white dark:text-white font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 group-hover:bg-indigo-600 dark:group-hover:bg-[#00FFB2] dark:group-hover:text-black"
                  >
                    View Vision
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center">
              <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest text-sm">No creators found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
