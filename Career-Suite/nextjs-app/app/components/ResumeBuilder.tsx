"use client";

import React, { useState } from "react";
import { Copy, Download, Eraser } from "lucide-react";
import { downloadText, downloadFormattedPDF, downloadWord } from "../utils/downloadUtils";

// Resume builder request type
type ResumeBuilderReq = { name: string; contact: string; title: string; experience: string; education: string; skills: string; };

export default function ResumeBuilder() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [title, setTitle] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState("");
  const [generatedResume, setGeneratedResume] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Helpers
  async function postJSON(url: string, body: ResumeBuilderReq) {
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
        throw new Error(`${res.status} ${txt}`);
      }
      const data = await res.json();
      return data;
    } catch (err: any) {
      setStatus(err.message || "Request failed");
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }

  // Resume builder
  async function buildResume() {
    const base = `Name: ${name}\nContact: ${contact}\nTitle: ${title}\nExperience:\n${experience}\nEducation:\n${education}\nSkills:\n${skills}`;
    setGeneratedResume(base);
    const data = await postJSON("/api/resume", { name, contact, title, experience, education, skills });
    if (data?.polished) setGeneratedResume(data.polished);
  }

  // UI - Resume Builder
  return (
    <div className="panel rounded-2xl bg-gray-900/60 p-6 border border-gray-800">
      <h2 className="text-xl font-semibold">Resume Builder</h2>
      <p className="text-sm text-gray-400">Quickly compose a structured resume and optionally ask the AI to polish it.</p>

      <div className="mt-4 grid grid-cols-1 gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400" />
        <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Contact (email or phone)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Professional title" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400" />

        <textarea value={experience} onChange={(e) => setExperience(e.target.value)} rows={4} placeholder="Experience (bullet points)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 resize-none text-gray-300 placeholder:text-gray-400" />
        <input value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Education" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400" />
        <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills (comma separated)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400" />

        <div className="flex gap-2">
          <button onClick={buildResume} className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 transition-all duration-300 hover:from-blue-900 hover:to-blue-700 active:from-white-950 active:to-blue-800">Build Resume</button>
          <button onClick={() => {setName(''); setContact(''); setTitle('Professional'); setExperience(''); setEducation(''); setSkills(''); setGeneratedResume(''); setStatus(null);}} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900/50 border border-white hover:bg-gray-900/10 transition-colors active:bg-white/10 duration-200">
          <Eraser size={16} className="text-white" /></button>
        </div>

        {/* {status && <p className="text-sm text-blue-400">{status}</p>} */}

        {generatedResume && (
          <div className="mt-6 p-4 rounded-xl bg-gray-900/50 text-white transition-opacity duration-700">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-white">Generated Resume</h3>
              <div className="flex gap-2">
                <button onClick={() => navigator.clipboard.writeText(generatedResume)} className="px-3 py-2 border border-white/10 rounded-lg bg-gray-900/50 hover:bg-gray-500/70 active:bg-white/10 flex items-center gap-1">
                  <Copy size={14} />
                </button>

                <div className="relative inline-block text-left">
                  <button onClick={() => setOpen(!open)} className="px-3 py-3 border border-white/10 rounded-lg bg-gray-900/50 hover:bg-gray-500/70 flex items-center gap-1 active:bg-white/10">
                  <Download size={14} />
                  </button>

                  {open && (
                    <div className="absolute mt-2 w-36 bg-gray-900/70 text-white rounded-lg shadow-lg border border-white-700 z-50" onMouseLeave={() => setOpen(false)}>
                      {["TXT", "Word", "PDF"].map((type) => (
                        <button
                          key={type}
                          onClick={() => {
                            if (type === "TXT") downloadText("cover_letter.txt", generatedResume);
                            if (type === "Word") downloadWord("cover_letter.doc", generatedResume);
                            if (type === "PDF") downloadFormattedPDF("cover_letter.pdf", generatedResume);
                            setOpen(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 hover:text-black transition-colors duration-200"
                        >
                          Download {type}
                        </button>
                      ))}
                    </div>

                  )}
                </div>
              </div>
            </div>

            {/* Resume Preview */}
            <div className="mt-3 text-sm text-white leading-relaxed space-y-2">
              {generatedResume.split("\n").map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          </div>

        )}
      </div>
    </div>
  );
}
