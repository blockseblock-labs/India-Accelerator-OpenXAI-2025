"use client";

import { Eraser, Copy } from "lucide-react";
import React, { useState, useEffect } from "react";

type SkillsGapReq = { targetRole: string };

export default function SkillsGap() {
  const [targetRole, setTargetRole] = useState("");
  const [skillsList, setSkillsList] = useState<string[]>([]);
  const [roadmap, setRoadmap] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [flowchart, setFlowchart] = useState<string | null>(null);

  async function postJSON(url: string, body: any) {
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`HTTP ${res.status}: ${txt}`);
      }

      return await res.json();
    } catch (err: any) {
      setStatus(err.message || "Request failed");
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }

  // Analyse Skills 
  async function analyzeSkillsGap() {
    if (!targetRole) {
      setStatus("Please enter a target role.");
      return;
    }
    setStatus("Analyzing skills...");
    const data = await postJSON("/api/skills-gap", { targetRole });
    if (data?.content) {
      setRoadmap(data.content);
      // Extract skills from content (assumes bullet points start with '-')
      const skillsMatch = data.content.match(/- (.+)/g);
      if (skillsMatch) {
        const parsedSkills = skillsMatch.map((skill: string) => skill.replace("- ", "").trim());
        setSkillsList(parsedSkills);
      } else {
        setSkillsList([]);
      }
      setStatus("Analysis complete!");
    } else {
      setStatus("No roadmap returned. Try again.");
    }
  }

  // Build flowchart
  async function buildFlowchart() {
    if (!roadmap) {
      setStatus("No roadmap to build flowchart from.");
      return;
    }
    setLoading(true);
    setStatus("Generating flowchart...");
    try {
      const res = await fetch("/api/generate-mermaid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roadmap }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status}: ${text}`);
      }
      const data = await res.json();
      if (!data.image) {
        throw new Error("No image returned from API");
      }
      setFlowchart(data.image);
      setStatus("Flowchart generated!");
    } catch (err: any) {
      setStatus(err.message || "Failed to generate flowchart");
    } finally {
      setLoading(false);
    }
  }

  // UI - Skills Route Analyser
  return (
    <div className="  rounded-2xl bg-gray-900/60 p-6 border border-gray-800 text-white">
      <h2 className="text-xl font-semibold">Analyze Skills</h2>
      <p className="text-sm text-gray-300"> Enter a target role to see essential skills and learning roadmap. </p>
      <div className="mt-4 grid grid-cols-1 gap-3">

        <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Target role (e.g., Senior Data Scientist)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400" />

        <div className="flex gap-2">
          {/* Analyze Button */}
          <button type="submit" onClick={analyzeSkillsGap} className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 text-white font-medium transition-all duration-300 hover:from-blue-900 hover:to-blue-700" disabled={loading}>{loading ? "Analyzing..." : "Analyze Skills"}
          </button>
          {/* Clear Button */}
          <button onClick={() => { setSkillsList([]); setTargetRole(""); setRoadmap(null); setStatus(null); }} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900/50 border border-white hover:bg-gray-900/10 transition-colors active:bg-white/10 duration-200">
            <Eraser size={16} className="text-white" />
          </button>
        </div>

        {status && <p className="text-sm text-blue-400">{status}</p>}

        {skillsList.length > 0 && (
          <div className="mt-3 rounded-xl p-4 bg-gray-900/50 border border-gray-800">
            <h3 className="font-semibold text-lg mb-3"> Required Skills for {targetRole}:</h3>
            <ul className="grid grid-cols-2 gap-2">
              {skillsList.map((skill, index) => (
                <li key={index} className="bg-gray-800 text-gray-100 rounded-lg px-3 py-2 text-sm flex justify-between items-center"> {skill}
                  <a href={`https://www.google.com/search?q=${encodeURIComponent(skill)}+course`} target="_blank" rel="noopener noreferrer" className="text-blue-400 text-xs hover:underline ml-2"> Learn </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {roadmap && (
          <div className="mmt-6 p-4 rounded-xl bg-gray-900/50 text-gray-200 border border-gray-700 whitespace-pre-line">
            <div className="flex justify-between items-start w-full mt-0">
              <h3 className="text-lg font-semibold text-white">Learning Roadmap:</h3>
              {/* buttons */}
              <div className="flex gap-2">
                {/* Flowchart button */}
                <button type="submit" onClick={buildFlowchart} className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 text-white font-medium transition-all duration-300 hover:from-blue-900 hover:to-blue-700"
                  disabled={loading}>
                  {loading ? "Building..." : "Flowchart"}
                </button>
                {/* copy button */}
                <button onClick={() => navigator.clipboard.writeText(roadmap)} className="px-3 py-3 rounded-lg bg-blue-800/80 hover:bg-green-500/70 active:bg-green-300/90 flex items-center gap-1">
                  <Copy size={14} />
                </button>
              </div>
            </div>
            {/* Flowchart */}
            {flowchart && (
              <div className="w-full mt-8">
                <div className="max-w-[800px] bg-gray-800 border border-white/70 rounded-xl p-5 md-2 mr-10 shadow-md overflow-x-auto ml-auto relative">
                  <h3 className="text-xl font-semibold mb-4 text-white text-center">Flowchart for <span className="text-blue-400">{targetRole}</span> </h3>
                  <div className="absolute top-5 right-5">
                    <button onClick={() => navigator.clipboard.writeText(flowchart)} className="px-3 py-3 rounded-lg bg-black/80 border border-white/70 hover:bg-gray-500/70 active:bg-green-600/50 flex items-center gap-1">
                      <Copy size={14} />
                    </button>
                  </div>
                  <div className="w-full overflow-x-auto">
                    <img src={flowchart} alt={`Flowchart for ${targetRole}`} className="max-w-full h-auto mx-auto rounded-md border border-gray-600"
                      style={{ maxWidth: "800px" }} />
                  </div>
                </div>
              </div>
            )}
            <p className="text-gray-200">{roadmap}</p>
          </div>
        )}
      </div>
    </div>
  );
}
