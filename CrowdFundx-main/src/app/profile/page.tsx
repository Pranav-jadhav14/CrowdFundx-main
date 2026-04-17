"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { 
  Loader2, 
  Save, 
  Link as LinkIcon, 
  PlayCircle, 
  FileText, 
  Target, 
  Settings,
  Image as ImageIcon,
  LogOut,
  Plus,
  Trash2
} from "lucide-react";
import toast from "react-hot-toast";
import { avatarSrc } from "@/lib/avatar";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, login, logout } = useAuth();
  
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    image: "",
    bio: "",
    interests: [] as string[],
    channelName: "",
    channelLink: "",
    contentType: "",
    whySupportMe: "",
    socials: {
      twitter: "",
      instagram: "",
      youtube: "",
      linkedin: "",
      website: "",
    },
    portfolio: [] as any[],
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      setFormData({ 
        name: user.name || "",
        image: user.image || "",
        bio: (user as any).bio || "",
        interests: (user as any).interests || [],
        channelName: user.channelName || "",
        channelLink: user.channelLink || "",
        contentType: user.contentType || "",
        whySupportMe: user.whySupportMe || "",
        socials: (user as any).socials || { twitter: "", instagram: "", youtube: "", linkedin: "", website: "" },
        portfolio: (user as any).portfolio || [],
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to update profile");
      }

      login(data.user);
      toast.success("Profile updated successfully!", {
        icon: "✨",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-[#00FFB2]" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24 pt-32">
      {/* Visual Identity Header (Updates in real-time) */}
      <div className="relative bg-white dark:bg-[#121620] rounded-3xl border border-gray-200 dark:border-white/10 p-8 shadow-sm mb-8 overflow-hidden">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-32 h-32 rounded-full bg-gray-50 dark:bg-black/50 border-4 border-white dark:border-[#1A1F2B] overflow-hidden shadow-xl flex-shrink-0 flex items-center justify-center relative group">
             <img
               src={avatarSrc(formData.image)}
               alt="Avatar"
               className="w-full h-full object-cover"
             />
             <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white">
                <ImageIcon className="w-6 h-6 mb-1" />
                <span className="text-[8px] font-black uppercase tracking-widest">Change</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setFormData({ ...formData, image: reader.result as string });
                      reader.readAsDataURL(file);
                    }
                  }}
                />
             </label>
          </div>
          <div className="text-center md:text-left flex-1">
            <h1 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white mb-2 italic">
              {formData.name || "Your Name"}
            </h1>
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-[#00FFB2]/10 text-indigo-600 dark:text-[#00FFB2] text-xs font-black uppercase tracking-widest border border-indigo-100 dark:border-[#00FFB2]/20">
                {user.role}
              </span>
              {user.role === "creator" && formData.contentType && (
                <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 text-xs font-bold border border-gray-200 dark:border-white/10 uppercase tracking-tighter">
                  {formData.contentType}
                </span>
              )}
              {user.role === "supporter" && formData.interests.length > 0 && (
                <div className="flex gap-2">
                  {formData.interests.slice(0, 3).map((interest) => (
                    <span key={interest} className="px-2 py-1 rounded-md bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 text-[9px] font-black uppercase border border-indigo-100 dark:border-indigo-800">
                      {interest}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {formData.bio && (
              <p className="mt-4 text-gray-500 dark:text-gray-400 text-xs font-medium max-w-md line-clamp-2">
                {formData.bio}
              </p>
            )}
          </div>
        </div>
        
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Profile Settings Form */}
        <div className="bg-white dark:bg-[#121620] rounded-2xl border border-gray-200 dark:border-white/10 p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-8 text-gray-900 dark:text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-600 dark:text-[#00FFB2]" /> Account Information
          </h2>
          
          <div className="mb-8">
            <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Display Identity Name</label>
            <input
              type="text"
              required
              placeholder="e.g. MrBeast / Suyash Patil"
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium text-lg"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="mb-8">
            <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Short Bio / Tagline</label>
            <textarea
              rows={3}
              maxLength={200}
              placeholder="A short sentence about you..."
              className="w-full px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium text-base resize-none"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            />
          </div>

          {user.role === "supporter" && (
            <div className="mb-8">
              <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">What are you interested in supporting?</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {["Tech", "Art", "Education", "Software", "Environment", "Health", "Games"].map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => {
                      const newInterests = formData.interests.includes(interest)
                        ? formData.interests.filter(i => i !== interest)
                        : [...formData.interests, interest];
                      setFormData({ ...formData, interests: newInterests });
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                      formData.interests.includes(interest)
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-lg scale-105"
                        : "bg-gray-50 dark:bg-black/20 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:border-indigo-400"
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>
          )}

          {user.role === "creator" && (
            <div className="space-y-8 pt-8 border-t border-gray-100 dark:border-white/5">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Creator Channel / Brand Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <PlayCircle className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="e.g. AeroTech Labs"
                      className="w-full pl-11 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium"
                      value={formData.channelName}
                      onChange={(e) => setFormData({ ...formData, channelName: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Channel Portfolio URL / Link</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <LinkIcon className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="url"
                      placeholder="https://youtube.com/@creator"
                      className="w-full pl-11 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium"
                      value={formData.channelLink}
                      onChange={(e) => setFormData({ ...formData, channelLink: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Twitter / X URL</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <LinkIcon className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="url"
                      placeholder="https://twitter.com/username"
                      className="w-full pl-11 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium"
                      value={formData.socials.twitter}
                      onChange={(e) => setFormData({ ...formData, socials: { ...formData.socials, twitter: e.target.value } })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Instagram / Social URL</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <LinkIcon className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="url"
                      placeholder="https://instagram.com/username"
                      className="w-full pl-11 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium"
                      value={formData.socials.instagram}
                      onChange={(e) => setFormData({ ...formData, socials: { ...formData.socials, instagram: e.target.value } })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">YouTube Channel URL</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <LinkIcon className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="url"
                      placeholder="https://youtube.com/@handle"
                      className="w-full pl-11 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium"
                      value={formData.socials.youtube}
                      onChange={(e) => setFormData({ ...formData, socials: { ...formData.socials, youtube: e.target.value } })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Portfolio / Personal Website</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <LinkIcon className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="url"
                      placeholder="https://yourwebsite.com"
                      className="w-full pl-11 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium"
                      value={formData.socials.website}
                      onChange={(e) => setFormData({ ...formData, socials: { ...formData.socials, website: e.target.value } })}
                    />
                  </div>
                </div>

              {/* Portfolio Section */}
              <div className="pt-8 border-t border-gray-100 dark:border-white/5">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-black uppercase tracking-widest text-indigo-600 dark:text-[#00FFB2]">Recent Works (Portfolio)</h3>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, portfolio: [...formData.portfolio, { title: "", description: "", mediaUrl: "", category: "Other", completedDate: "" }] })}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-white/5 text-gray-500 hover:text-indigo-600 dark:hover:text-[#00FFB2] transition-all"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  {formData.portfolio.map((item, idx) => (
                    <div key={idx} className="p-6 rounded-3xl bg-gray-50 dark:bg-black/20 border border-gray-100 dark:border-white/5 relative group">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, portfolio: formData.portfolio.filter((_, i) => i !== idx) })}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all font-black"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Project Title"
                          className="w-full px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 outline-none text-sm font-bold"
                          value={item.title}
                          onChange={(e) => {
                            const newP = [...formData.portfolio];
                            newP[idx].title = e.target.value;
                            setFormData({ ...formData, portfolio: newP });
                          }}
                        />
                        <input
                          type="text"
                          placeholder="Media URL (Image/Video)"
                          className="w-full px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 outline-none text-sm font-medium"
                          value={item.mediaUrl}
                          onChange={(e) => {
                            const newP = [...formData.portfolio];
                            newP[idx].mediaUrl = e.target.value;
                            setFormData({ ...formData, portfolio: newP });
                          }}
                        />
                        <textarea
                          placeholder="Short description of the success..."
                          className="w-full md:col-span-2 px-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 outline-none text-xs font-medium resize-none"
                          value={item.description}
                          onChange={(e) => {
                            const newP = [...formData.portfolio];
                            newP[idx].description = e.target.value;
                            setFormData({ ...formData, portfolio: newP });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  {formData.portfolio.length === 0 && (
                    <div className="text-center py-6 border-2 border-dashed border-gray-100 dark:border-white/10 rounded-3xl">
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest italic">Add your past wins to build trust</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

              <div>
                <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Niche / Primary Industry</label>
                <div className="relative">
                   <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                       <Target className="h-4 w-4 text-gray-400" />
                    </div>
                  <select
                    className="w-full pl-11 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium appearance-none"
                    value={formData.contentType}
                    onChange={(e) => setFormData({ ...formData, contentType: e.target.value })}
                  >
                    <option value="">Select Category</option>
                    <option value="Hardware">Hardware & Tech</option>
                    <option value="Software">Open Source Software</option>
                    <option value="Video">Video Creation</option>
                    <option value="Art">Digital Art & Design</option>
                    <option value="Writing">Writing & Newsletters</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-3 uppercase tracking-wide text-gray-500 text-[10px]">Why Support You? (Short Catchy Pitch)</label>
                <textarea
                  rows={5}
                  maxLength={500}
                  placeholder="Tell backers why your vision matters..."
                  className="w-full px-6 py-6 rounded-3xl bg-gray-50 dark:bg-black/50 border border-gray-100 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] outline-none transition-all font-medium resize-none shadow-inner"
                  value={formData.whySupportMe}
                  onChange={(e) => setFormData({ ...formData, whySupportMe: e.target.value })}
                />
                <div className="text-right text-[10px] font-black tracking-widest text-gray-400 mt-2 uppercase">
                  {formData.whySupportMe.length} / 500 characters
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center pt-4 pb-20">
          <button
            onClick={() => { 
                logout(); 
                toast.success("Logged out successfully");
                router.push("/"); 
            }}
            type="button"
            className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-red-50 dark:bg-red-900/10 text-red-600 font-bold uppercase tracking-widest text-xs hover:bg-red-600 hover:text-white transition-all"
          >
            <LogOut className="w-5 h-5" />
            Logout Account
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-3 bg-gray-900 dark:bg-[#FBBF24] text-white dark:text-[#0B0E14] font-black px-12 py-5 rounded-full hover:scale-105 transition-all disabled:opacity-70 shadow-xl uppercase tracking-widest text-sm"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
