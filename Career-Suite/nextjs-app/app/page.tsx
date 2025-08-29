"use client";

import React, { useState, useRef } from "react";
import CoverLetter from "./components/CoverLetter";
import ResumeBuilder from "./components/ResumeBuilder";
import SkillsGap from "./components/SkillsGap";
import { Sparkles } from "lucide-react";

export default function Page() {
  const [active, setActive] = useState<"cover" | "resume" | "skills">("cover");
  const downloadRef = useRef<HTMLAnchorElement>(null);

  return (
    <div className="min-h-screen text-gray-100 font-sans pt-10 animated-bg">

      {/* Header */}
      <header className="flex flex-col items-center text-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-2xl border-2 border-blue-400 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl md:text-5xl font-bold tracking-tight">
            Career Suite
          </h1>
        </div>
        <p className="text-sm text-gray-300">
          Your AI Career Companion to Create, Analyze, and Impress!
        </p>

        {/* Tab Buttons */}
        <div className="flex gap-3 mt-2">
          <button
            onClick={() => setActive("cover")}
            className={` h-10 px-4 py-2 rounded-xl text-sm transition-colors duration-200 border ${active === "cover" ? "bg-black/80 border-white/90":"bg-gray-800/40 border-white hover:bg-white/30 hover:border-white"}`} > Cover Letter
          </button>
          <button
            onClick={() => setActive("skills")}
            className={` h-10 px-4 py-2 rounded-xl text-sm transition-colors duration-200 border ${active === "skills" ? "bg-black/80 border-white/90":"bg-gray-800/40 border-white hover:bg-white/30 hover:border-white"}`} > Skill Route 
          </button>
          <button
            onClick={() => setActive("resume")}
            className={` h-10 px-4 py-2 rounded-xl text-sm transition-colors duration-200 border ${active === "resume" ? "bg-black/80 border-white/90":"bg-gray-800/40 border-white hover:bg-white/30 hover:border-white"}`} > Resume Builder
          </button>
        </div>
      </header>

      <main className="max-w-[1100px] w-full mx-auto p-5 py-10 grid grid-cols-1 lg:grid-cols-2 gap-2 justify-center">
        {/* center column: main interaction */}
        <section className="lg:col-span-2 space-y-6">
          {active === "cover" && <CoverLetter />}
          {active === "resume" && <ResumeBuilder />}
          {active === "skills" && <SkillsGap />}
        </section>
      </main>

      <footer className="max-w-6xl mx-auto p-6 text-center text-sm text-gray-300">
        <p>- AI-powered toolkit to accelerate your job application journey -</p>
      </footer>

      <a ref={downloadRef as any} style={{ display: "none" }} />
    </div>
  );
}
