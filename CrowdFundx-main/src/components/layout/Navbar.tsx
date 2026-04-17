"use client";

import Link from "next/link";
import { Menu, Rocket, X, LogOut, Heart, Trophy } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { avatarSrc } from "@/lib/avatar";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, loading } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0B0E14]/80 backdrop-blur-md border-b border-gray-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-[#00FFB2] flex items-center justify-center">
                <Rocket className="w-5 h-5 text-white dark:text-[#0B0E14]" />
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">
                CrowdFundx
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-[#00FFB2] transition-colors">
              Home
            </Link>
            <Link href="/creators" className="text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-[#00FFB2] transition-colors">
              Explore Creators
            </Link>
            <Link
              href="/leaderboard"
              className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <Trophy className="w-4 h-4" />
              Leaderboard
            </Link>
            {user && (
              <Link href="/favorites" className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 hover:text-pink-600 dark:hover:text-[#FF2D55] transition-colors">
                <Heart className="w-4 h-4" /> Favorites
              </Link>
            )}
            {!loading && (
              user ? (
                 <div className="flex items-center gap-6">
                   {user.role === "creator" && (
                     <Link href="/dashboard" className="px-5 py-2.5 rounded-2xl bg-indigo-50 dark:bg-[#00FFB2]/10 text-indigo-600 dark:text-[#00FFB2] text-xs font-black uppercase tracking-widest border border-indigo-100 dark:border-[#00FFB2]/20 hover:bg-indigo-600 hover:text-white dark:hover:bg-[#00FFB2] dark:hover:text-black transition-all shadow-sm">
                        Console
                     </Link>
                   )}
                   
                   <div className="flex items-center gap-4 pl-6 border-l border-gray-100 dark:border-white/5">
                      <div className="flex flex-col items-end text-right">
                         <span className="text-sm font-black text-gray-900 dark:text-white leading-none mb-1">{user.name}</span>
                         <div className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-white/5 text-[8px] font-black uppercase tracking-widest text-gray-400">
                            {user.role}
                         </div>
                      </div>

                      <Link href="/profile" className="flex items-center justify-center w-11 h-11 rounded-full bg-gray-50 dark:bg-white/10 overflow-hidden border-2 border-white dark:border-[#121620] shadow-xl hover:scale-110 transition-transform cursor-pointer ring-1 ring-gray-200 dark:ring-white/10">
                        <img
                          src={avatarSrc(user.image)}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      <button
                        onClick={logout}
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-900/10 text-red-600 hover:bg-red-600 hover:text-white transition-all group"
                        title="Logout"
                      >
                        <LogOut className="w-5 h-5" />
                      </button>
                   </div>
                 </div>
              ) : (
                <>
                  <Link href="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">
                    Log in
                  </Link>
                  <Link href="/signup" className="px-4 py-2 rounded-full bg-gray-900 dark:bg-[#FBBF24] text-white dark:text-[#0B0E14] text-sm font-medium hover:bg-gray-800 dark:hover:bg-[#FBBF24]/90 transition-colors shadow-sm">
                    Sign up
                  </Link>
                </>
              )
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white dark:bg-[#0B0E14] border-b border-gray-200 dark:border-white/10 px-4 pt-4 pb-4 space-y-4">
          <Link href="/" onClick={() => setIsOpen(false)} className="block w-full text-left text-base font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400 py-2 px-2 border-b border-gray-100 dark:border-white/5">
            Home
          </Link>
          <Link href="/creators" onClick={() => setIsOpen(false)} className="block w-full text-left text-base font-bold uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] py-2 px-2 border-b border-gray-100 dark:border-white/5">
            Explore Creators
          </Link>
          <Link
            href="/leaderboard"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 w-full text-left text-base font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 py-2 px-2 border-b border-gray-100 dark:border-white/5"
          >
            <Trophy className="w-5 h-5" />
            Leaderboard
          </Link>
          {user && (
            <Link href="/favorites" onClick={() => setIsOpen(false)} className="block w-full text-left text-base font-bold uppercase tracking-widest text-pink-600 dark:text-[#FF2D55] py-2 px-2 border-b border-gray-100 dark:border-white/5 flex items-center gap-2">
              <Heart className="w-5 h-5 fill-current" /> Favorites
            </Link>
          )}
          {!loading && user ? (
            <div className="flex flex-col gap-3">
              <div className="py-2 px-2">
                <div className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</div>
                <div className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2]">{user.role}</div>
              </div>
              {user.role === "creator" && (
                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="block w-full text-left text-base font-medium text-indigo-600 dark:text-[#00FFB2] py-2 px-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg flex items-center justify-between">
                  Creator Dashboard
                  <span className="text-[10px] bg-indigo-50 dark:bg-[#00FFB2]/10 px-2 py-0.5 rounded-full">New</span>
                </Link>
              )}
              <Link href="/profile" onClick={() => setIsOpen(false)} className="block w-full text-left text-base font-medium text-gray-900 dark:text-white py-2 px-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg">
                Profile Settings
              </Link>
              <button onClick={() => { logout(); setIsOpen(false); }} className="block w-full text-left text-base font-medium text-red-600 dark:text-red-400 py-2 px-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="block text-base font-medium text-gray-900 dark:text-white py-2 px-2">
                Log in
              </Link>
              <Link href="/signup" className="block text-center w-full px-4 py-2 rounded-lg bg-gray-900 dark:bg-[#FBBF24] text-white dark:text-[#0B0E14] text-base font-medium">
                Sign up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
