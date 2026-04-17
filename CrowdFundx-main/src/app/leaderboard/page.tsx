"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Loader2, Trophy, Medal, ShieldCheck, ChevronRight } from "lucide-react";
import { avatarSrc } from "@/lib/avatar";

type Row = {
  _id: string;
  name: string;
  image?: string;
  contentType?: string;
  channelName?: string;
  isVerified?: boolean;
  totalDonated: number;
  supporterCount: number;
};

function rankStyle(rank: number) {
  if (rank === 1)
    return "from-amber-400/30 to-yellow-600/10 border-amber-400/40 text-amber-700 dark:text-amber-300";
  if (rank === 2)
    return "from-slate-300/30 to-slate-500/10 border-slate-400/40 text-slate-700 dark:text-slate-300";
  if (rank === 3)
    return "from-orange-400/25 to-amber-800/10 border-orange-400/35 text-orange-800 dark:text-orange-300";
  return "from-gray-100 to-gray-50 dark:from-white/5 dark:to-white/[0.02] border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400";
}

export default function LeaderboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/leaderboard");
        const data = await res.json();
        if (res.ok && Array.isArray(data.leaderboard)) {
          setRows(data.leaderboard);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0B0E14]">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-[#00FFB2]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0E14] pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center sm:text-left"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-[#00FFB2]/10 border border-indigo-100 dark:border-[#00FFB2]/20 text-indigo-600 dark:text-[#00FFB2] text-[10px] font-black uppercase tracking-widest mb-4">
            <Trophy className="w-3.5 h-3.5" />
            Community wide
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white italic tracking-tight mb-2">
            TOP <span className="text-indigo-600 dark:text-[#00FFB2]">SUPPORTED</span> CREATORS
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm font-medium max-w-lg">
            Ranked by total support received across the platform (completed
            contributions). Updated when you load this page.
          </p>
        </motion.div>

        {rows.length === 0 ? (
          <div className="rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-[#121620] p-12 text-center">
            <Trophy className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              No contributions yet. Back a creator to see the leaderboard fill
              up.
            </p>
            <Link
              href="/creators"
              className="inline-flex items-center gap-2 mt-6 text-indigo-600 dark:text-[#00FFB2] font-bold text-sm hover:underline"
            >
              Explore creators <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <ol className="space-y-3">
            {rows.map((row, i) => {
              const rank = i + 1;
              return (
                <motion.li
                  key={String(row._id)}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.5) }}
                >
                  <Link
                    href={`/creators/${row._id}`}
                    className={`flex items-center gap-4 p-4 sm:p-5 rounded-2xl border bg-gradient-to-r transition-all hover:shadow-lg hover:scale-[1.01] ${rankStyle(rank)}`}
                  >
                    <div
                      className={`flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl font-black text-sm sm:text-base shrink-0 ${
                        rank <= 3
                          ? "bg-white/80 dark:bg-black/40 shadow-inner"
                          : "bg-white dark:bg-white/10"
                      }`}
                    >
                      {rank === 1 ? (
                        <Trophy className="w-5 h-5 text-amber-500" />
                      ) : rank === 2 ? (
                        <Medal className="w-5 h-5 text-slate-500" />
                      ) : rank === 3 ? (
                        <Medal className="w-5 h-5 text-orange-600" />
                      ) : (
                        <span className="text-gray-700 dark:text-gray-300 tabular-nums">
                          {rank}
                        </span>
                      )}
                    </div>
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-white/10 shadow-md shrink-0">
                      <img
                        src={avatarSrc(row.image)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-gray-900 dark:text-white truncate uppercase text-sm tracking-tight">
                          {row.name}
                        </span>
                        {row.isVerified && (
                          <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-[#00FFB2] shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-0.5">
                        {row.channelName || row.contentType || "Creator"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg sm:text-xl font-black text-indigo-600 dark:text-[#00FFB2] tabular-nums">
                        ${row.totalDonated.toLocaleString()}
                      </p>
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                        {row.supporterCount} backers
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 shrink-0 hidden sm:block" />
                  </Link>
                </motion.li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
