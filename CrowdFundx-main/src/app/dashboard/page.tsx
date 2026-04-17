"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  Loader2, 
  TrendingUp, 
  Users, 
  Plus, 
  Trash2, 
  Calendar, 
  BarChart3, 
  ChevronRight,
  Target,
  LayoutDashboard,
  CheckCircle2,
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
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { avatarSrc } from "@/lib/avatar";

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

type RoadmapItem = {
  _id?: string;
  title: string;
  description: string;
  category: "Video" | "Hardware" | "Software" | "Art" | "Writing" | "Event" | "Tutorials" | "Vlogging" | "Gaming" | "Tech" | "Music" | "Other";
  fundingGoal: number;
  raised: number;
  targetDate: string;
  status: "Planning" | "In Progress" | "Coming Soon" | "Launched";
};

type DashboardStats = {
  summary: { totalRaised: number; supporterCount: number };
  categoryBreakdown: { title: string; category: string; amount: number }[];
  topSupporters: { name: string; image?: string; totalContributed: number }[];
  recentContributions: any[];
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>([]);
  const [isUpdatingRoadmap, setIsUpdatingRoadmap] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItem, setNewItem] = useState<RoadmapItem>({
    title: "",
    description: "",
    category: "Other",
    fundingGoal: 0,
    raised: 0,
    targetDate: "",
    status: "Planning"
  });

  useEffect(() => {
    if (!loading && (!user || (user.role !== "creator" && user.role !== "admin"))) {
      router.push("/profile");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user?.role === "creator" || user?.role === "admin") {
      fetchStats();
      setRoadmap(user.upcomingContent || []);
    }
  }, [user]);

  async function fetchStats() {
    try {
      const res = await fetch("/api/dashboard/stats");
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch (err) {
      console.error("Failed to fetch dashboard stats", err);
    }
  }

  const handleUpdateRoadmap = async (updatedRoadmap: RoadmapItem[]) => {
    setIsUpdatingRoadmap(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upcomingContent: updatedRoadmap }),
      });
      const data = await res.json();
      if (res.ok) {
        login(data.user);
        setRoadmap(data.user.upcomingContent);
        setIsAddingItem(false);
        setNewItem({ title: "", description: "", category: "Other", fundingGoal: 0, raised: 0, targetDate: "", status: "Planning" });
      }
    } catch (err) {
      console.error("Failed to update roadmap", err);
    } finally {
      setIsUpdatingRoadmap(false);
    }
  };

  const addItem = () => {
    if (!newItem.title) return;
    handleUpdateRoadmap([...roadmap, newItem]);
  };

  const removeItem = (index: number) => {
    const updated = roadmap.filter((_, i) => i !== index);
    handleUpdateRoadmap(updated);
  };

  if (loading || !user || (user.role !== "creator" && user.role !== "admin")) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-[#00FFB2]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0E14] pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-indigo-600 dark:bg-[#00FFB2]/20 text-white dark:text-[#00FFB2]">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <span className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2]">Creator Console</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight italic">
              DASHBOARD <span className="text-indigo-600 dark:text-[#00FFB2]">ANALYTICS</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4 bg-white dark:bg-[#121620] p-4 rounded-2xl border border-gray-200 dark:border-white/10 shadow-sm">
             <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-indigo-600 dark:border-[#00FFB2]">
                <img src={avatarSrc(user.image)} alt="" className="w-full h-full object-cover" />
             </div>
             <div>
                <p className="font-bold text-gray-900 dark:text-white">{user.name}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Status: Verified Creator</p>
             </div>
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { label: "Total Funding", value: `$${stats?.summary.totalRaised || 0}`, icon: TrendingUp, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/10" },
            { label: "Total Backers", value: stats?.summary.supporterCount || 0, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-900/10" },
            { label: "Roadmap Items", value: roadmap.length, icon: Target, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/10" },
            { label: "Global Presence", value: "Level 1", icon: BarChart3, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/10" },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-[#121620] p-6 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Analytics Breakdown */}
          <div className="lg:col-span-1 space-y-8">
             <div className="bg-white dark:bg-[#121620] p-8 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm h-full">
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white mb-8 flex items-center gap-2">
                   <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-[#00FFB2]" /> Funding by Category
                </h3>
                <div className="space-y-6">
                   {stats?.categoryBreakdown.length ? stats.categoryBreakdown.map((item, i) => (
                     <div key={i}>
                        <div className="flex justify-between items-center mb-2">
                           <div className="flex flex-col">
                              <span className="text-xs font-black text-gray-900 dark:text-white uppercase tracking-tight">{item.title}</span>
                              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                                 {CategoryIcons[item.category] && React.createElement(CategoryIcons[item.category], { className: "w-2.5 h-2.5" })}
                                 {item.category}
                              </span>
                           </div>
                           <span className="text-xs font-black text-indigo-600 dark:text-[#00FFB2]">${item.amount}</span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                           <motion.div 
                             initial={{ width: 0 }}
                             animate={{ width: `${(item.amount / (stats.summary.totalRaised || 1)) * 100}%` }}
                             className="h-full bg-indigo-600 dark:bg-[#00FFB2]" 
                           />
                        </div>
                     </div>
                   )) : (
                     <p className="text-xs text-gray-400 italic">No category data yet.</p>
                   )}
                </div>
             </div>
          </div>

          {/* Top Supporters */}
          <div className="lg:col-span-2">
             <div className="bg-white dark:bg-[#121620] p-8 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm h-full">
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white mb-8 flex items-center gap-2">
                   <Users className="w-4 h-4 text-indigo-600 dark:text-[#00FFB2]" /> Top Supporters
                </h3>
                <div className="space-y-4">
                   {stats?.topSupporters.length ? stats.topSupporters.map((supporter, i) => (
                     <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5">
                        <div className="flex items-center gap-4">
                           <div className="w-6 h-6 rounded-full bg-indigo-600 dark:bg-[#00FFB2] text-white dark:text-black flex items-center justify-center text-[10px] font-black">
                              {i + 1}
                           </div>
                           <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
                              <img
                                src={avatarSrc(supporter.image)}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                           </div>
                           <div>
                              <p className="text-sm font-bold text-gray-900 dark:text-white">{supporter.name}</p>
                              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Angel Backer</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-sm font-black text-indigo-600 dark:text-[#00FFB2]">${supporter.totalContributed}</p>
                           <p className="text-[10px] font-medium text-gray-400">Total Gifted</p>
                        </div>
                     </div>
                   )) : (
                     <div className="py-10 text-center">
                        <p className="text-xs text-gray-400 uppercase tracking-widest">No donors found yet. Share your profile!</p>
                     </div>
                   )}
                </div>
             </div>
          </div>
        </div>

        {/* Roadmap Manager */}
        <div className="bg-white dark:bg-[#121620] p-8 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm overflow-hidden">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
              <h3 className="text-xl font-black uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3 italic">
                 <Calendar className="w-6 h-6 text-indigo-600 dark:text-[#00FFB2]" /> Content <span className="text-indigo-600 dark:text-[#00FFB2]">Roadmap</span>
              </h3>
              <button 
                onClick={() => setIsAddingItem(true)}
                className="px-6 py-3 rounded-2xl bg-indigo-600 dark:bg-[#00FFB2] text-white dark:text-black font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all shadow-lg"
              >
                 <Plus className="w-4 h-4" /> Add Milestone
              </button>
           </div>

           <div className="space-y-6">
              <AnimatePresence mode="popLayout">
              {roadmap.map((item, i) => (
                <motion.div 
                  key={item._id || i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group relative p-6 rounded-3xl bg-gray-50/50 dark:bg-white/5 border border-gray-100 dark:border-white/5 flex flex-col md:flex-row md:items-center gap-8 group hover:border-indigo-600 dark:hover:border-[#00FFB2] transition-colors"
                >
                   <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                         <span className="px-3 py-1 rounded-full bg-white dark:bg-black/40 text-[9px] font-black uppercase tracking-widest border border-gray-100 dark:border-white/10">
                            {item.category}
                         </span>
                         <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                           item.status === "Launched" ? "bg-green-50 dark:bg-[#00FFB2]/10 text-green-600 dark:text-[#00FFB2] border-green-100 dark:border-[#00FFB2]/20" : "bg-blue-50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900"
                         }`}>
                            {item.status}
                         </span>
                         <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {item.targetDate || "No target date"}
                         </span>
                      </div>
                      <h4 className="text-lg font-black text-gray-900 dark:text-white mb-2 tracking-tight">{item.title}</h4>
                      <p className="text-xs text-gray-500 font-medium line-clamp-2 max-w-2xl">{item.description}</p>
                   </div>

                   <div className="md:w-64 space-y-3">
                      <div className="flex justify-between items-end">
                         <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Funding Progress</p>
                         <p className="text-sm font-black text-gray-900 dark:text-white">${item.raised} / ${item.fundingGoal}</p>
                      </div>
                      <div className="h-3 w-full bg-white dark:bg-black/40 rounded-full border border-gray-100 dark:border-white/5 overflow-hidden">
                         <div 
                           className="h-full bg-indigo-600 dark:bg-[#00FFB2] rounded-full" 
                           style={{ width: `${Math.min((item.raised / (item.fundingGoal || 1)) * 100, 100)}%` }}
                         />
                      </div>
                   </div>

                   <button 
                     onClick={() => removeItem(i)}
                     className="md:opacity-0 group-hover:opacity-100 p-3 rounded-xl bg-red-50 dark:bg-red-900/10 text-red-600 hover:bg-red-600 hover:text-white transition-all absolute top-4 right-4 md:static"
                   >
                      <Trash2 className="w-4 h-4" />
                   </button>
                </motion.div>
              ))}
              </AnimatePresence>

              {roadmap.length === 0 && !isAddingItem && (
                <div className="py-20 text-center border-2 border-dashed border-gray-100 dark:border-white/5 rounded-3xl">
                   <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Your roadmap is empty. Start your first milestone.</p>
                </div>
              )}

              {isAddingItem && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 rounded-3xl bg-indigo-50/30 dark:bg-black/40 border-2 border-indigo-600 dark:border-[#00FFB2] border-dashed"
                >
                   <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] block mb-2">Milestone Title</label>
                         <input 
                           className="w-full px-5 py-3 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2]" 
                           value={newItem.title}
                           onChange={(e) => setNewItem({...newItem, title: e.target.value})}
                           placeholder="e.g. 8K Camera Kit"
                         />
                      </div>
                      <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] block mb-2">Category</label>
                         <select 
                           className="w-full px-5 py-3 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2]" 
                           value={newItem.category}
                           onChange={(e) => setNewItem({...newItem, category: e.target.value as any})}
                         >
                            <option value="Video">Video</option>
                            <option value="Hardware">Hardware</option>
                            <option value="Software">Software</option>
                            <option value="Art">Art</option>
                            <option value="Writing">Writing</option>
                            <option value="Event">Event</option>
                            <option value="Tutorials">Tutorials</option>
                            <option value="Vlogging">Vlogging</option>
                            <option value="Gaming">Gaming</option>
                            <option value="Tech">Tech</option>
                            <option value="Music">Music</option>
                            <option value="Other">Other</option>
                         </select>
                      </div>
                   </div>
                   
                   <div className="mb-6">
                      <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] block mb-2">Detailed Vision</label>
                      <textarea 
                        className="w-full px-5 py-3 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] resize-none" 
                        rows={3}
                        value={newItem.description}
                        onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                        placeholder="Explain how this funding will help your content..."
                      />
                   </div>

                   <div className="grid md:grid-cols-3 gap-6 mb-8">
                       <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] block mb-2">Funding Goal ($)</label>
                         <input 
                           type="number"
                           className="w-full px-5 py-3 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2]" 
                           value={newItem.fundingGoal}
                           onChange={(e) => setNewItem({...newItem, fundingGoal: Number(e.target.value)})}
                         />
                      </div>
                      <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] block mb-2">Target Completion</label>
                         <input 
                           type="text"
                           className="w-full px-5 py-3 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2]" 
                           value={newItem.targetDate}
                           onChange={(e) => setNewItem({...newItem, targetDate: e.target.value})}
                           placeholder="e.g. June 2026"
                         />
                      </div>
                      <div>
                         <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2] block mb-2">Current Phase</label>
                         <select 
                           className="w-full px-5 py-3 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2]" 
                           value={newItem.status}
                           onChange={(e) => setNewItem({...newItem, status: e.target.value as any})}
                         >
                            <option value="Planning">Planning</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Coming Soon">Coming Soon</option>
                            <option value="Launched">Launched</option>
                         </select>
                      </div>
                   </div>

                   <div className="flex justify-end gap-3">
                      <button onClick={() => setIsAddingItem(false)} className="px-6 py-3 rounded-xl bg-gray-200 dark:bg-white/5 text-gray-600 dark:text-gray-400 font-bold text-xs uppercase tracking-widest">Cancel</button>
                      <button 
                        onClick={addItem}
                        disabled={isUpdatingRoadmap}
                        className="px-8 py-3 rounded-xl bg-indigo-600 dark:bg-[#00FFB2] text-white dark:text-black font-black text-xs uppercase tracking-widest flex items-center gap-2"
                      >
                         {isUpdatingRoadmap ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                         Deploy Milestone
                      </button>
                   </div>
                </motion.div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}
