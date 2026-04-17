import Link from "next/link";
import { Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white py-12 border-t border-slate-50">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-indigo-600 flex items-center justify-center">
              <Globe className="text-white h-3 w-3" />
            </div>
            <span className="text-lg font-black text-slate-900 tracking-tighter">
              Crowd<span className="text-indigo-600">Fundx</span>
            </span>
          </Link>
          <p className="text-slate-400 text-xs font-bold">
            © 2026 CrowdFundx Inc. Clean & Minimal.
          </p>
          <div className="flex gap-8">
            <Link href="#" className="text-slate-400 hover:text-slate-900 text-xs font-bold transition-colors">Privacy</Link>
            <Link href="#" className="text-slate-400 hover:text-slate-900 text-xs font-bold transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
