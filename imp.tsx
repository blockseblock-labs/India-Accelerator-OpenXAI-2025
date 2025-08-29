"use client";

import React, { useState, useRef } from "react";
import { Copy, Download, FileText, Edit3, Zap, Sparkles } from "lucide-react";

/**
 * - single-file React + TypeScript page
 * - Theme: black ↔ blue (dark)
 * - Functionality: Resume Builder, Cover Letter Generator, Skills Gap Analyzer
 * - API endpoints to implement server-side: /api/cover-letter, /api/resume, /api/skills-gap
 * - Uses Tailwind CSS for styling
 */

type CoverLetterReq = { resumeText: string; jobDescription: string; tone?: string };

type SkillsGapReq = { resumeText: string; targetRole: string };

export default function HackathonCareerSuite() {
  const [active, setActive] = useState<
    | "cover"
    | "resume"
    | "skills"
  >("cover");

  const [open, setOpen] = useState(false);

  // shared
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Cover letter
  const [resumeText, setResumeText] = useState<string>("");
  const [jobDescription, setJobDescription] = useState<string>("");
  const [coverLetter, setCoverLetter] = useState<string>("");
  const [tone, setTone] = useState<string>("Professional");

  // Resume builder
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [title, setTitle] = useState("");
  const [experience, setExperience] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState("");
  const [generatedResume, setGeneratedResume] = useState("");

  // Skills gap
  const [targetRole, setTargetRole] = useState("");
  const [skillsGapResult, setSkillsGapResult] = useState<string | null>(null);

  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  // Helpers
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

  // Cover letter generator
  async function generateCoverLetter() {
    if (!resumeText.trim() || !jobDescription.trim()) return setStatus("Provide resume and job description.");
    const body: CoverLetterReq = { resumeText, jobDescription, tone };
    const data = await postJSON("/api/cover-letter", body);
    if (data?.coverLetter) {
      setCoverLetter(data.coverLetter);
    }
  }

  // Resume builder (simple composition + optional AI rewrite)
  async function buildResume() {
    const base = `Name: ${name}\nContact: ${contact}\nTitle: ${title}\n\nExperience:\n${experience}\n\nEducation:\n${education}\n\nSkills:\n${skills}`;
    setGeneratedResume(base);
    // optional AI polish
    const data = await postJSON("/api/resume", { resumeDraft: base });
    if (data?.polished) setGeneratedResume(data.polished);
  }

  // Skills Gap Analyzer
  async function analyzeSkillsGap() {
    if (!generatedResume && !resumeText) return setStatus("Provide a resume or build one.");
    const source = generatedResume || resumeText;
    const body: SkillsGapReq = { resumeText: source, targetRole };
    const data = await postJSON("/api/skills-gap", body);
    if (data?.gapAnalysis) setSkillsGapResult(data.gapAnalysis);
  }

  // Download helpers
  const downloadText = (filename: string, text: string) => {
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const downloadPDF = (filename: string, text: string) => {
    const blob = new Blob([text], { type: "application/pdf" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const downloadWord = (filename: string, text: string) => {
    const blob = new Blob([text], { type: "application/msword" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  // UI
  return (
    <div className="min-h-screen text-gray-100 font-sans pt-10 animated-bg">
      <header className="flex flex-col items-center text-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-2xl border-2 border-blue-500 flex items-center justify-center">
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
            className={`px-4 py-2 rounded-xl text-sm ${active === "cover" ? "bg-blue-700/40" : "bg-gray-800/40"
              }`}
          >
            Cover Letter
          </button>
          <button
            onClick={() => setActive("resume")}
            className={`px-4 py-2 rounded-xl text-sm ${active === "resume" ? "bg-blue-700/40" : "bg-gray-800/40"
              }`}
          >
            Resume Builder
          </button>
          <button
            onClick={() => setActive("skills")}
            className={`px-4 py-2 rounded-xl text-sm ${active === "skills" ? "bg-blue-700/40" : "bg-gray-800/40"
              }`}
          >
            Skills Gap
          </button>
        </div>
      </header>


      <main className="max-w-[900px] w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-2 justify-center">
        {/* center column: main interaction */}
        <section className="lg:col-span-2 space-y-6">
          {active === "cover" && (
            <div className="panel rounded-2xl bg-gray-900/60 p-6 border border-gray-800">
              <h2 className="text-xl font-semibold">Cover Letter Generator</h2>
              <p className="text-sm text-gray-400">Provide your resume and the job description — we'll draft a tailored cover letter.</p>

              <div className="mt-4 grid grid-cols-1 gap-3">
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  rows={8}
                  placeholder="Paste your resume or a short bio..."
                  className="h-40 w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 resize-none text-gray-300 placeholder:text-gray-500"
                />

                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={6}
                  placeholder="Paste the job description here..."
                  className="h-40 w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 resize-none text-gray-300 placeholder:text-gray-500"
                />

                <div className="flex gap-2">
                  <button onClick={generateCoverLetter} disabled={loading} className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 text-white font-semibold transition-all duration-300 hover:from-blue-900 hover:to-blue-700 active:from-white-950 active:to-blue-800">
                    {loading ? 'Generating…' : 'Generate Cover Letter'}
                  </button>
                </div>

                {coverLetter && (
                  <div className="mt-3 rounded-xl p-4 bg-gray-500/10 border border-gray-800">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-semibold">Draft Cover Letter</h3>
                      <div className="flex gap-2">
                        <button onClick={() => navigator.clipboard.writeText(coverLetter)} className="px-2 py-2 rounded-lg bg-gray-900/50 text-white transition-colors duration-100 hover:bg-gray-900/70 active:bg-white"> <Copy size={14} /></button>
                        <button onClick={() => downloadText('cover_letter.txt', coverLetter)} className="px-3 py-1 rounded-lg bg-gray-800/40"> <Download size={14} /> Download</button>
                      </div>
                    </div>
                    <pre className="whitespace-pre-wrap mt-3 text-sm text-gray-100">{coverLetter}</pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {active === "resume" && (
            <div className="panel rounded-2xl bg-gray-900/60 p-6 border border-gray-800">
              <h2 className="text-xl font-semibold">Resume Builder</h2>
              <p className="text-sm text-gray-400">Quickly compose a structured resume and optionally ask the AI to polish it.</p>

              <div className="mt-4 grid grid-cols-1 gap-3">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500" />
                <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Contact (email or phone)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500" />
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Professional title" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500" />

                <textarea value={experience} onChange={(e) => setExperience(e.target.value)} rows={4} placeholder="Experience (bullet points)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 resize-none text-gray-300 placeholder:text-gray-500" />
                <input value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Education" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500" />
                <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills (comma separated)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500" />

                <div className="flex gap-2">
                  <button onClick={buildResume} className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 transition-all duration-300 hover:from-blue-900 hover:to-blue-700 active:from-white-950 active:to-blue-800">Build Resume</button>
                </div>

                {generatedResume && (
                  <div className="mt-3 p-4 bg-white text-black border border-gray-800">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-black">Generated Resume</h3>
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigator.clipboard.writeText(generatedResume)}
                          className="px-3 py-3 rounded-lg bg-gray-900/50 text-white transition-colors duration-100 hover:bg-gray-900/70 active:bg-white"
                        >
                          <Copy size={14} />
                        </button>
                        <div className="relative inline-block text-left" tabIndex={0} onBlur={() => setOpen(false)}>
                          <button
                            onClick={() => setOpen(!open)}
                            className="flex items-center px-3 py-3 rounded-lg bg-gray-900/50 text-white hover:bg-gray-900/70 transition-colors duration-200"
                          >
                            <Download size={16} className="mr-1" />
                          </button>

                          {open && (
                            <div className="absolute mt-2 w-36 bg-gray-900/70 text-white rounded-lg shadow-lg border border-white-700 z-50">
                              {["TXT", "Word", "PDF"].map((type) => (
                                <button
                                  key={type}
                                  onClick={() => {
                                    if (type === "TXT") downloadText("resume_polished.txt", generatedResume);
                                    if (type === "Word") downloadWord("resume_polished.doc", generatedResume);
                                    if (type === "PDF") downloadPDF("resume_polished.pdf", generatedResume);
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
                    <div className="mt-3 text-sm text-black leading-relaxed space-y-2">
                      {generatedResume.split("\n").map((line, index) => (
                        <p key={index}>{line}</p>
                      ))}
                    </div>
                  </div>

                )}
              </div>
            </div>
          )}

          {active === "skills" && (
            <div className="panel rounded-2xl bg-gray-900/60 p-6 border border-gray-800">
              <h2 className="text-xl font-semibold">Skills Gap Analyzer</h2>
              <p className="text-sm text-gray-400">Compare your resume to a target role and receive prioritized learning suggestions.</p>

              <div className="mt-4 grid grid-cols-1 gap-3">
                <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Target role (eg. Senior Data Scientist)" className="p-3 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500" />
                <div className="flex gap-2">
                  <button onClick={analyzeSkillsGap} className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 transition-all duration-300 hover:from-blue-900 hover:to-blue-700 active:from-white-950 active:to-blue-800">Analyze Gap</button>
                  <button onClick={() => { setSkillsGapResult(null); setTargetRole(''); }} className="px-4 py-2 rounded-xl bg-transparent text-white-200/20 transition-all duration-200 active:bg-gray-900/10">Clear</button>
                </div>

                {skillsGapResult && (
                  <div className="mt-3 rounded-xl p-4 bg-gray-900/50 border border-gray-800">
                    <h3 className="font-semibold">Gap Analysis</h3>
                    <pre className="whitespace-pre-wrap mt-3 text-sm text-gray-100">{skillsGapResult}</pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="max-w-6xl mx-auto p-6 text-center text-sm text-gray-300">
        <p>- AI-powered toolkit to accelerate your job application journey -</p>
      </footer>

      <a ref={downloadRef as any} style={{ display: "none" }} />
    </div>
  );
}



// api cover letter

import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { resumeText, jobDescription, tone } = await req.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: 'Missing resume or job description' },
        { status: 400 }
      );
    }

    const prompt = `
Generate a professional cover letter with the following details:
Resume: ${resumeText}
Job Description: ${jobDescription}
Tone: ${tone || 'Professional'}

Guidelines:
- Write 3-4 concise paragraphs
- Make it personalized and engaging
- Ensure it is ATS-friendly
`;

    // Call Ollama's local API
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama2', // You can change this to mistral or another model
        prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Ollama API Error: ${errText}`);
    }

    const data = await response.json();
    const coverLetter = data.response || '';

    return NextResponse.json({ coverLetter });
  } catch (err) {
    console.error('Error generating cover letter:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}




// cover-letter ui 

"use client";

import React, { useState } from "react";
import { Edit, Save, Copy, Download } from "lucide-react";
import { downloadPDF, downloadText, downloadWord } from "../utils/downloadUtils";

type CoverLetterReq = { resumeText: string; jobDescription: string; tone?: string };

export default function CoverLetter() {
    const [resumeText, setResumeText] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [tone, setTone] = useState("Professional");
    const [coverLetter, setCoverLetter] = useState("");
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [text, setText] = useState("This is your generated content...");

    // Helpers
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

    // Cover letter generator
    async function generateCoverLetter() {
        if (!resumeText.trim() || !jobDescription.trim()) return setStatus("Provide resume and job description.");
        const body: CoverLetterReq = { resumeText, jobDescription, tone };
        const data = await postJSON("/api/cover-letter", body);
        if (data?.coverLetter) {
            setCoverLetter(data.coverLetter);
        }
        setTimeout(() => {
            setCoverLetter("Here is your generated cover letter...");
            setLoading(false);
        }, 1500);
    }

    return (
        <div className="panel rounded-2xl bg-gray-900/60 p-6 border border-gray-800 ">
            <h2 className="text-xl font-semibold">Cover Letter Generator</h2>
            <p className="text-sm text-gray-400">Provide your resume and the job description — we'll draft a tailored cover letter.</p>

            <div className="mt-4 grid grid-cols-1 gap-3">
                <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    rows={8}
                    placeholder="Paste your resume or write a short bio..."
                    className="h-40 w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 resize-none text-gray-300 placeholder:text-gray-500 invisible-scrollbar overflow-auto"
                />

                <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    rows={6}
                    placeholder="Paste the job description here..."
                    className="h-40 w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 resize-none text-gray-300 placeholder:text-gray-500 invisible-scrollbar overflow-auto"
                />


                <div className="flex gap-2">
                    <button
                        onClick={generateCoverLetter}
                        disabled={loading}
                        className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 text-white font-semibold transition-all duration-300 hover:from-blue-900 hover:to-blue-700 active:from-white-950 active:to-blue-800"
                    >
                        {loading ? "Generating…" : "Generate Cover Letter"}
                    </button>
                    <button onClick={() => { setResumeText(''); setJobDescription(''); setTone('Professional'); setCoverLetter(''); setStatus(null); }} className="px-4 py-2 rounded-xl bg-transparent text-gray-300 border border-gray-600 transition-all duration-200 hover:bg-gray-800 active:bg-black">Clear</button>
                </div>

                {coverLetter && (
                    <div
                        className={`mt-6 p-4 rounded-xl bg-gray-900/50 text-gray-200 transition-opacity duration-700 ${coverLetter ? "opacity-100" : "opacity-0"
                            }`}
                    >
                        {coverLetter}
                        <div className="flex items-start justify-between gap-4">
                            <h3 className="font-semibold">Drafted Cover Letter</h3>
                            <div className="flex gap-2">
                                <div className="w-full max-w-xl mx-auto p-4 bg-gray-900/50 text-white rounded-xl">
                                    {isEditing ? (
                                        <textarea
                                            value={text}
                                            onChange={(e) => setText(e.target.value)}
                                            rows={6}
                                            className="w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500 resize-none invisible-scrollbar overflow-auto"
                                        />
                                    ) : (
                                        <p className="whitespace-pre-wrap text-gray-200">{text}</p>
                                    )}

                                    <div className="flex gap-3 mt-4">
                                        {isEditing ? (
                                            <button
                                                onClick={() => setIsEditing(false)}
                                                className="px-4 py-3 rounded-lg bg-green-600 hover:bg-green-700 transition-colors flex items-center gap-2"
                                            >
                                                <Save size={14} />
                                                Save
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => setIsEditing(true)}
                                                className="px-4 py-3 rounded-lg bg-gray-900/50 text-white transition-colors hover:bg-gray-900/70 active:bg-white/10 flex items-center gap-2"
                                            >
                                                <Edit size={14} />
                                                Edit
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigator.clipboard.writeText(coverLetter)}
                                    className="px-4 py-3 rounded-lg bg-gray-900/50 text-white transition-colors duration-100 hover:bg-gray-900/70 active:bg-white/10"
                                >
                                    <Copy size={14} />
                                </button>
                                <div className="relative inline-block text-left" tabIndex={0} onBlur={() => setOpen(false)}>
                                    <button
                                        onClick={() => setOpen(!open)}
                                        className="flex items-center px-3 py-3 rounded-lg bg-gray-900/50 text-white hover:bg-gray-900/70 transition-colors duration-200"
                                    >
                                        <Download size={16} className="mr-1" />
                                    </button>

                                    {open && (
                                        <div className="absolute mt-2 w-36 bg-gray-900/70 text-white rounded-lg shadow-lg border border-white-700 z-50">
                                            {["TXT", "Word", "PDF"].map((type) => (
                                                <button
                                                    key={type}
                                                    onClick={() => {
                                                        if (type === "TXT") downloadText("cover_letter.txt", coverLetter);
                                                        if (type === "Word") downloadWord("cover_letter.doc", coverLetter);
                                                        if (type === "PDF") downloadPDF("cover_letter.pdf", coverLetter);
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
                        <pre className="whitespace-pre-wrap mt-3 text-sm text-gray-100">{coverLetter}</pre>
                    </div>
                )}
            </div>
        </div>

    );
}  