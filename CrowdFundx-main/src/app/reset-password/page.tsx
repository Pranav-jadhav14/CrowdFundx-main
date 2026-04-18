"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Missing reset token. Use the link from your email.");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not reset password");
      }

      router.push("/login?reset=success");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="w-full max-w-md bg-white dark:bg-[#121620] rounded-2xl border border-gray-200 dark:border-white/10 p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-2">Invalid link</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
          This page needs a valid reset token. Open the link from your password
          reset email, or request a new link.
        </p>
        <Link
          href="/forgot-password"
          className="text-indigo-600 dark:text-[#00FFB2] font-semibold hover:underline text-sm"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-white dark:bg-[#121620] rounded-2xl border border-gray-200 dark:border-white/10 p-8 shadow-sm">
      <h2 className="text-2xl font-bold mb-2">Set a new password</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8 text-sm">
        Choose a new password for your CrowdFundx account.
      </p>

      {error && (
        <div className="mb-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2">New password</label>
          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] focus:border-transparent outline-none transition-all"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Confirm password</label>
          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black/50 border border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-indigo-600 dark:focus:ring-[#00FFB2] focus:border-transparent outline-none transition-all"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gray-900 dark:bg-[#FBBF24] text-white dark:text-[#0B0E14] font-bold py-3.5 rounded-full hover:bg-gray-800 dark:hover:bg-[#FBBF24]/90 transition-all disabled:opacity-70 mt-2"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Update password"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
        <Link
          href="/login"
          className="inline-flex items-center gap-1 text-indigo-600 dark:text-[#00FFB2] font-semibold hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to log in
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-4">
      <Suspense
        fallback={
          <div className="w-full max-w-md flex justify-center py-16">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-[#00FFB2]" />
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
