"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Award } from "lucide-react";
import { avatarSrc } from "@/lib/avatar";

export type LeaderboardSupporter = {
  _id: string;
  name: string;
  image?: string;
  totalContributed: number;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  creatorName: string;
  supporters: LeaderboardSupporter[];
};

export default function SupportersLeaderboardModal({
  isOpen,
  onClose,
  creatorName,
  supporters,
}: Props) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.button
            type="button"
            aria-label="Close leaderboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[65]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leaderboard-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed left-1/2 top-1/2 z-[70] w-[min(100%,28rem)] max-h-[min(85vh,640px)] -translate-x-1/2 -translate-y-1/2 flex flex-col rounded-[28px] border border-gray-200 dark:border-white/10 bg-white dark:bg-[#121620] shadow-2xl overflow-hidden"
          >
            <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-gray-100 dark:border-white/10 bg-gray-900 dark:bg-[#0B0E14] text-white shrink-0">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-[#00FFB2] mb-1">
                  Supporters
                </p>
                <h2
                  id="leaderboard-title"
                  className="text-xl font-black italic tracking-tight flex items-center gap-2"
                >
                  <Award className="w-6 h-6 text-[#00FFB2] shrink-0" />
                  <span>
                    Top angels — <span className="text-[#00FFB2]">{creatorName}</span>
                  </span>
                </h2>
                <p className="text-xs text-gray-400 mt-2 font-medium">
                  Ranked by total support contributed.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-4 sm:p-6">
              {supporters.length > 0 ? (
                <ul className="space-y-2">
                  {supporters.map((supporter, i) => (
                    <li
                      key={supporter._id}
                      className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/10"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#00FFB2]/15 flex items-center justify-center text-[#00FFB2] font-black text-xs shrink-0">
                          #{i + 1}
                        </div>
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-800 shrink-0">
                          <img
                            src={avatarSrc(supporter.image)}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 dark:text-white truncate">
                            {supporter.name}
                          </p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                            Angel backer
                          </p>
                        </div>
                      </div>
                      <p className="font-black text-indigo-600 dark:text-[#00FFB2] shrink-0 tabular-nums">
                        ${supporter.totalContributed}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-12 italic">
                  No supporters yet. Be the first to back this creator.
                </p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
