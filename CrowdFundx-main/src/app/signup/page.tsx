"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "supporter",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Signup failed");
      }

      login(data.user);
      router.push("/");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#121620] rounded-2xl border border-gray-200 dark:border-white/10 p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-2">Create an account</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8 text-sm">
          Join CrowdFundx back the future.
        </p>

        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] focus:border-transparent outline-none transition-all"
              placeholder="Elon Musk"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email Address</label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] focus:border-transparent outline-none transition-all"
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">I want to...</label>
            <div className="grid grid-cols-3 gap-3">
              <label className={`cursor-pointer border rounded-xl p-3 text-center transition-all ${formData.role === "supporter" ? "border-indigo-600 dark:border-[#00FFB2] bg-indigo-50 dark:bg-[#00FFB2]/10 ring-1 ring-indigo-600 dark:ring-[#00FFB2]" : "border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20"}`}>
                <input
                  type="radio"
                  className="hidden"
                  value="supporter"
                  checked={formData.role === "supporter"}
                  onChange={() => setFormData({ ...formData, role: "supporter" })}
                />
                <div className="font-bold mb-1 text-xs">Supporter</div>
              </label>

              <label className={`cursor-pointer border rounded-xl p-3 text-center transition-all ${formData.role === "creator" ? "border-indigo-600 dark:border-[#00FFB2] bg-indigo-50 dark:bg-[#00FFB2]/10 ring-1 ring-indigo-600 dark:ring-[#00FFB2]" : "border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20"}`}>
                <input
                  type="radio"
                  className="hidden"
                  value="creator"
                  checked={formData.role === "creator"}
                  onChange={() => setFormData({ ...formData, role: "creator" })}
                />
                <div className="font-bold mb-1 text-xs">Creator</div>
              </label>

              <label className={`cursor-pointer border rounded-xl p-3 text-center transition-all ${formData.role === "admin" ? "border-red-600 dark:border-red-400 bg-red-50 dark:bg-red-900/10 ring-1 ring-red-600 dark:ring-red-400" : "border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20"}`}>
                <input
                  type="radio"
                  className="hidden"
                  value="admin"
                  checked={formData.role === "admin"}
                  onChange={() => setFormData({ ...formData, role: "admin" })}
                />
                <div className="font-bold mb-1 text-xs">Admin</div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gray-900 dark:bg-[#FBBF24] text-white dark:text-[#0B0E14] font-bold py-3.5 rounded-full hover:bg-gray-800 dark:hover:bg-[#FBBF24]/90 transition-all disabled:opacity-70 mt-6"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign Up"}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-600 dark:text-[#00FFB2] font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
