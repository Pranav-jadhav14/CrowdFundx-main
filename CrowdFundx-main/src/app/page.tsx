"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronRight, Zap, Rocket } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const projects = [
    {
      title: "Nebula: Autonomous Drone Platform",
      creator: "AeroTech Labs",
      description: "Next-generation drone technology for environmental mapping and search & rescue.",
      raised: 1250000,
      goal: 1500000,
      image: "https://images.unsplash.com/photo-1508614589041-895b88991e3e?q=80&w=2000&auto=format&fit=crop",
      category: "Hardware",
      daysLeft: 12,
    },
    {
      title: "Prism: AI Assisted Code Editor",
      creator: "DevTools Inc",
      description: "An incredibly fast, native code editor designed explicitly for modern web workflows.",
      raised: 450000,
      goal: 500000,
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2000&auto=format&fit=crop",
      category: "Software",
      daysLeft: 5,
    },
    {
      title: "Lumina: Sustainable Home Lighting",
      creator: "EcoSpace",
      description: "Beautiful, minimal lighting fixtures built entirely from recycled aerospace aluminum.",
      raised: 890000,
      goal: 1000000,
      image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=2000&auto=format&fit=crop",
      category: "Design",
      daysLeft: 3,
    }
  ];

  return (
    <main className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-20 pb-24 md:pt-32 md:pb-32 max-w-7xl mx-auto w-full flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm font-medium text-gray-800 dark:text-gray-300 mb-8">
            <Zap className="w-4 h-4 text-indigo-600 dark:text-[#00FFB2]" />
            <span>CrowdFundx platform is now in Beta</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-gray-900 dark:text-white mb-8 text-balance">
            Fund the future of <br className="hidden md:block" />
            <span className="text-indigo-600 dark:text-[#00FFB2]">human ingenuity.</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed text-balance">
            The premium crowdfunding platform for creators who defy expectations.
            Launch your project, reach global backers, and build without limits.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">

            <Link href="/creators" className="w-full sm:w-auto px-8 py-4 rounded-full bg-gray-900 dark:bg-[#FBBF24] text-white dark:text-[#0B0E14] font-bold text-lg hover:bg-gray-800 dark:hover:bg-[#FBBF24]/90 transition-all shadow-lg flex items-center justify-center gap-2 group">Explore Creators<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></Link>

          </div>
        </motion.div>
      </section>



      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0B0E14] py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-gray-900 dark:text-white" />
            <span className="font-bold text-gray-900 dark:text-white">CrowdFundx</span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
            © 2026 CrowdFundx Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
