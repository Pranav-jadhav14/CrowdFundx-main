"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { avatarSrc } from "@/lib/avatar";
import { 
  Loader2, 
  Users, 
  TrendingUp, 
  ShieldAlert, 
  DollarSign, 
  UserCheck, 
  MoreHorizontal,
  LayoutDashboard,
  LogOut,
  ShieldCheck as ShieldVerified,
  AlertTriangle,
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
import { motion } from "framer-motion";
import Link from "next/link";

export default function AdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview"); // "overview", "content", "reports"

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const fetchAdminStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to fetch admin stats", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchAdminStats();
    }
  }, [user]);

  const handleUserAction = async (userId: string, actionData: any) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(actionData),
      });

      if (!res.ok) throw new Error("Failed to update user");
      
      // Refresh stats to show updated list
      fetchAdminStats();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0B0E14]">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-[#00FFB2]" />
      </div>
    );
  }

  if (!user || user.role !== "admin" || !stats) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0E14] flex">
      {/* Sidebar Placeholder (Built inline for single-page dashboard) */}
      <aside className="w-64 bg-white dark:bg-[#121620] border-r border-gray-200 dark:border-white/5 hidden lg:flex flex-col p-6 pt-32">
        <div className="space-y-4">
          <button 
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === "overview" ? "bg-indigo-50 dark:bg-[#00FFB2]/10 text-indigo-600 dark:text-[#00FFB2]" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5"}`}
          >
            <LayoutDashboard className="w-4 h-4" /> Overview
          </button>
          <button 
            onClick={() => setActiveTab("content")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === "content" ? "bg-indigo-50 dark:bg-[#00FFB2]/10 text-indigo-600 dark:text-[#00FFB2]" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5"}`}
          >
            <Users className="w-4 h-4" /> Content Mod
          </button>
          <button 
            onClick={() => setActiveTab("reports")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === "reports" ? "bg-indigo-50 dark:bg-[#00FFB2]/10 text-indigo-600 dark:text-[#00FFB2]" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-white/5"}`}
          >
            <ShieldAlert className="w-4 h-4" /> Reports
          </button>
        </div>
        <div className="mt-auto">
          <button 
            onClick={() => { logout(); router.push("/"); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-500 font-bold text-xs uppercase tracking-widest hover:bg-red-50 dark:hover:bg-red-900/10 transition-all"
          >
            <LogOut className="w-4 h-4" /> Exit
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-12 pt-32 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-4xl font-black text-gray-900 dark:text-white italic tracking-tight mb-2">
                ADMIN <span className="text-indigo-600 dark:text-[#00FFB2]">TERMINAL</span>
              </h1>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Platform-wide overview and operational metrics.</p>
            </div>
            <div className="px-5 py-2 rounded-full bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest shadow-xl">
              Platform Status: Online
            </div>
          </div>

          {activeTab === "overview" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                <div className="bg-white dark:bg-[#121620] p-8 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-sm relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                      <DollarSign className="w-12 h-12 text-indigo-600 dark:text-[#00FFB2]" />
                   </div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Gross Revenue</p>
                   <h3 className="text-3xl font-black text-gray-900 dark:text-white">${stats.revenue.toLocaleString()}</h3>
                </div>
                <div className="bg-white dark:bg-[#121620] p-8 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-sm relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                      <Users className="w-12 h-12 text-indigo-600 dark:text-[#00FFB2]" />
                   </div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Active Creators</p>
                   <h3 className="text-3xl font-black text-gray-900 dark:text-white">{stats.users.creators}</h3>
                </div>
                <div className="bg-white dark:bg-[#121620] p-8 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-sm relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                      <UserCheck className="w-12 h-12 text-indigo-600 dark:text-[#00FFB2]" />
                   </div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Total Supporters</p>
                   <h3 className="text-3xl font-black text-gray-900 dark:text-white">{stats.users.supporters}</h3>
                </div>
                <div className="bg-white dark:bg-[#121620] p-8 rounded-[40px] border border-gray-200 dark:border-white/10 shadow-sm relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                      <TrendingUp className="w-12 h-12 text-indigo-600 dark:text-[#00FFB2]" />
                   </div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Conversion Rate</p>
                   <h3 className="text-3xl font-black text-gray-900 dark:text-white">
                     {stats.users.total > 0 ? ((stats.users.supporters / stats.users.total) * 100).toFixed(1) : "0"}%
                   </h3>
                </div>
              </div>

              {/* User Moderation List */}
              <section className="bg-white dark:bg-[#121620] rounded-[48px] border border-gray-200 dark:border-white/10 shadow-sm overflow-hidden mb-12">
                <div className="p-8 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
                   <h2 className="text-xl font-black text-gray-900 dark:text-white italic uppercase tracking-tight">Recent User Registrations</h2>
                   <button className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] hover:underline">View All Users</button>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                      <thead>
                         <tr className="bg-gray-50 dark:bg-black/20">
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Identity</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Role</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Joined Date</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Action</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                         {stats.recentUsers.map((u: any) => (
                           <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                              <td className="px-8 py-4">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-black/40 overflow-hidden">
                                       <img
                                         src={avatarSrc(u.image)}
                                         alt=""
                                         className="w-full h-full object-cover"
                                       />
                                    </div>
                                    <div>
                                       <div className="flex items-center gap-2">
                                          <p className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-tight">{u.name}</p>
                                          {u.isVerified && <ShieldVerified className="w-3 h-3 text-indigo-600 dark:text-[#00FFB2]" />}
                                          {u.status === "banned" && <AlertTriangle className="w-3 h-3 text-red-500" />}
                                       </div>
                                       <div className="flex items-center gap-1.5 mt-0.5">
                                          {u.socials?.twitter && <TwitterIcon className="w-2.5 h-2.5 text-[#1DA1F2]" />}
                                          {u.socials?.instagram && <InstagramIcon className="w-2.5 h-2.5 text-[#E4405F]" />}
                                          {(u.socials?.youtube || u.channelLink) && <YoutubeIcon className="w-2.5 h-2.5 text-[#FF0000]" />}
                                          {u.socials?.linkedin && <LinkedinIcon className="w-2.5 h-2.5 text-[#0A66C2]" />}
                                          <p className="text-[10px] text-gray-400 font-medium ml-1">{u.email}</p>
                                       </div>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-8 py-4">
                                 <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                   u.status === "banned" ? "bg-red-50 dark:bg-red-900/20 text-red-600 border-red-100" :
                                   u.role === "creator" ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-800" : u.role === "admin" ? "bg-red-50 dark:bg-red-900/10 text-red-600 border-red-100" : "bg-gray-50 dark:bg-black/40 text-gray-500 border-gray-200 dark:border-white/5"
                                 }`}>
                                    {u.status === "banned" ? "Banned" : u.role}
                                 </span>
                              </td>
                              <td className="px-8 py-4 text-xs font-medium text-gray-500">
                                 {new Date(u.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-8 py-4 relative group/menu">
                                 <button className="p-2 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-400 hover:text-indigo-600 transition-all">
                                    <MoreHorizontal className="w-5 h-5" />
                                 </button>
                                 <div className="absolute right-8 top-0 w-40 bg-white dark:bg-[#1A1F2B] border border-gray-200 dark:border-white/10 rounded-xl shadow-xl py-2 hidden group-hover/menu:block z-20 overflow-hidden">
                                    <button 
                                      onClick={() => handleUserAction(u._id, { isVerified: !u.isVerified })}
                                      className="w-full text-left px-4 py-2 text-[10px] font-black uppercase text-gray-400 hover:text-indigo-600 dark:hover:text-[#00FFB2] hover:bg-gray-50 dark:hover:bg-white/5 italic border-b border-gray-100 dark:border-white/5"
                                    >
                                       {u.isVerified ? "Unverify User" : "Verify User"}
                                    </button>
                                    {u.status === "banned" ? (
                                      <button 
                                        onClick={() => handleUserAction(u._id, { status: "active" })}
                                        className="w-full text-left px-4 py-2 text-[10px] font-black uppercase text-[#00FFB2] hover:bg-[#00FFB2]/10 italic"
                                      >
                                         Unban User
                                      </button>
                                    ) : (
                                      <button 
                                        onClick={() => handleUserAction(u._id, { status: "banned" })}
                                        className="w-full text-left px-4 py-2 text-[10px] font-black uppercase text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 italic"
                                      >
                                         Flag / Ban User
                                      </button>
                                    )}
                                 </div>
                              </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === "content" && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="py-20 text-center">
               <div className="w-20 h-20 bg-indigo-50 dark:bg-[#00FFB2]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <LayoutDashboard className="w-10 h-10 text-indigo-600 dark:text-[#00FFB2]" />
               </div>
               <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tight mb-4">Content Moderation Queue</h2>
               <p className="text-gray-500 max-w-md mx-auto font-medium">No projects currently require review. All creator content is meeting platform guidelines.</p>
            </motion.div>
          )}

          {activeTab === "reports" && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="py-20 text-center">
               <div className="w-20 h-20 bg-red-50 dark:bg-red-900/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldAlert className="w-10 h-10 text-red-600" />
               </div>
               <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase italic tracking-tight mb-4">System Alerts & Reports</h2>
               <p className="text-gray-500 max-w-md mx-auto font-medium">You're all caught up! There are 0 active reports from supporters at this time.</p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
