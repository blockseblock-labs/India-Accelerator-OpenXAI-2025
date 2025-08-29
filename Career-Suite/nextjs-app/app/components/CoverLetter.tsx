"use client";

import React, { useState } from "react";
import { Edit, Eraser, Save, Copy, Download, Mic } from "lucide-react";
import { downloadFormattedPDF, downloadText, downloadWord } from "../utils/downloadUtils";

type CoverLetterReq = { resumeText: string; jobDescription: string; tone?: string };

export default function CoverLetter() {
    const [resumeText, setResumeText] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [tone, setTone] = useState("Professional");
    const [coverLetter, setCoverLetter] = useState("");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [open, setOpen] = useState(false);

    // Post request helper
    async function postJSON(url: string, body: any) {
        setLoading(true);
        setStatus(null);
        try {
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
            return await res.json();
        } catch (err: any) {
            setStatus(err.message || "Request failed");
            return null;
        } finally {
            setLoading(false);
        }
    }

    // Generate Cover Letter
    async function generateCoverLetter() {
        if (!resumeText.trim() || !jobDescription.trim()) {
            return setStatus("Provide resume and job description.");
        }

        const body: CoverLetterReq = { resumeText, jobDescription, tone };
        const data = await postJSON("/api/cover-letter", body);
        if (data?.coverLetter) {
            setCoverLetter(data.coverLetter);
        } else {
            setCoverLetter("Here is your generated cover letter...");
        }
    }

    return (
        <div className="panel rounded-2xl bg-gray-900/60 p-5 border border-gray-800 text-white w-full">
            <h2 className="text-xl font-semibold">Cover Letter Generator</h2>
            <p className="text-sm text-gray-400 mb-4">
                Provide your resume and the job description — we'll draft a tailored cover letter.
            </p>

            {/* Textareas */}
            <div className="grid grid-cols-1 gap-4">
                <div className="relative w-full">
                    <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)} rows={8} placeholder="Paste your resume or write a short bio. (e.g. I am a software developer.)" className="h-40 w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400 resize-none invisible-scrollbar overflow-auto" />
                    {/* Mic Button - Bottom Right */}
                    <button className="absolute bottom-5 right-4 w-8 h-8 flex items-center justify-center rounded-full border border-white/10 bg-gray-300/10 text-white/40 hover:bg-black/20 hover:w-10 hover:h-10 hover:text-white/60 hover:border-white active:bg-gray-300/40 transition-colors duration-200 shadow-sm" aria-label="Start voice input">
                    <Mic size={16} />
                    </button>
                </div>
                <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} rows={6} placeholder="Paste the job description here..." className="h-40 w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-400 resize-none invisible-scrollbar overflow-auto" />
            </div>

            {/* Button */}
            <div className="flex gap-2 mt-4">
                <div className="flex gap-2">

                    {/* Generate cover letter */}
                    <button onClick={generateCoverLetter} disabled={loading} className="px-4 py-2 rounded-xl bg-gradient-to-br from-blue-800 to-blue-600 text-white font-semibold transition-all duration-300 hover:from-blue-900 hover:to-blue-700 active:from-white-950 active:to-blue-800 disabled:from-blue-800/50 disabled:to-blue-600/90 disabled:cursor-not-allowed min-w-[200px]">
                        {loading ? 'Generating…' : 'Generate Cover Letter'}
                    </button>

                    {/*Clear Button*/}
                    <button onClick={() => { setResumeText(''); setJobDescription(''); setTone('Professional'); setCoverLetter(''); setStatus(null); }} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900/50 border border-white hover:bg-gray-900/10 transition-colors active:bg-white/10 duration-200">
                        <Eraser size={16} className="text-white" />
                    </button>
                </div>
            </div>

            {/* Status Message */}
            {status && <p className="text-blue-400 text-sm mt-2">{status}</p>}

            {/* Generated Cover Letter */}
            {coverLetter && (
                <div className={`mt-6 p-4 rounded-xl bg-gray-900/50 text-gray-200 transition-opacity duration-700 ${coverLetter ? "opacity-100" : "opacity-0"}`} >
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-lg">Drafted Cover Letter</h3>

                        {/* Action Buttons on top-right */}

                        {/* Edit button */}
                        <div className="flex gap-2">
                            {isEditing ? (
                                <button onClick={() => setIsEditing(false)} className="px-3 py-2 border border-white/10 rounded-lg bg-green-600 hover:bg-green-700 flex items-center gap-1 transition-colors active:bg-white/10">
                                    <Save size={14} />
                                </button>
                            ) : (
                                <button onClick={() => setIsEditing(true)} className="px-3 py-2 border border-white/10 rounded-lg bg-gray-900/50 hover:bg-gray-500/70 flex items-center gap-1">
                                    <Edit size={14} />
                                </button>
                            )}

                            {/* Copy Button */}
                            <button onClick={() => navigator.clipboard.writeText(coverLetter)} className="px-3 py-2 border border-white/10 rounded-lg bg-gray-900/50 hover:bg-gray-500/70 active:bg-white/10 flex items-center gap-1">
                                <Copy size={14} />
                            </button>

                            {/* Download Options */}
                            <div className="relative inline-block text-left">
                                <button onClick={() => setOpen(!open)} className="px-3 py-3 border border-white/10 rounded-lg bg-gray-900/50 hover:bg-gray-500/70 flex items-center gap-1 active:bg-white/10">
                                    <Download size={14} />
                                </button>

                                {open && (
                                    <div className="absolute mt-2 w-36 border border-white/10 bg-gray-900/70 text-white rounded-lg shadow-lg border border-white-700 z-50" onMouseLeave={() => setOpen(false)}> {["TXT", "Word", "PDF"].map((type) => (
                                        <button key={type} onClick={() => {
                                            if (type === "TXT") downloadText("cover_letter.txt", coverLetter);
                                            if (type === "Word") downloadWord("cover_letter.doc", coverLetter);
                                            if (type === "PDF") downloadFormattedPDF("cover_letter.pdf", coverLetter);
                                            setOpen(false);
                                        }} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 hover:text-black transition-colors duration-200"> Download {type}
                                        </button>
                                    ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    {/* Cover Letter Content */}
                    {isEditing ? (
                        <textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={8} className="mt-3 w-full p-4 rounded-xl bg-gray-500/10 border border-gray-800 text-gray-300 placeholder:text-gray-500 resize-none invisible-scrollbar overflow-auto" />) : (
                        <p className="mt-3 whitespace-pre-wrap text-gray-200">{coverLetter}</p>
                    )}
                </div>
            )}
        </div>
    );
}
