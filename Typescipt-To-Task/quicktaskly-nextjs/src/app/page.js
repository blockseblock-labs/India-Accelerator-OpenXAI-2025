"use client";

import React, { useState, useRef } from "react";
import Head from "next/head";
import {
  Upload,
  FileText,
  Users,
  Calendar,
  Filter,
  Download,
  Share2,
  Edit3,
  Trash2,
  Plus,
  Check,
  X,
  Search,
  Clock,
  AlertCircle,
} from "lucide-react";

const QuickTaskly = () => {
  const [activeTab, setActiveTab] = useState("upload");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [transcriptText, setTranscriptText] = useState("");
  const [tasks, setTasks] = useState([
    {
      id: 1,
      task: "Prepare quarterly report",
      owner: "Sarah",
      deadline: "12 Sept",
      priority: "High",
      status: "pending",
      isEditing: false,
    },
    {
      id: 2,
      task: "Draft marketing campaign plan",
      owner: "James",
      deadline: "20 Sept",
      priority: "Medium",
      status: "pending",
      isEditing: false,
    },
  ]);

  const [decisions, setDecisions] = useState([
    "Approved budget increase for Q4 marketing initiatives",
    "Decided to postpone product launch to Q1 2025",
    "Selected vendor A for new CRM system implementation",
  ]);

  const [filterOwner, setFilterOwner] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadedFile(file);
      setTimeout(() => {
        setActiveTab("results");
      }, 1500);
    }
  };

  const handleTranscriptSubmit = () => {
    if (transcriptText.trim()) {
      setTimeout(() => {
        setActiveTab("results");
      }, 1500);
    }
  };

  return (
    <>
      <Head>
        <title>QuickTaskly - Meeting Task Manager</title>
        <meta
          name="description"
          content="Transform meeting transcripts into actionable tasks instantly"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div
        className="min-h-screen"
        style={{
          background:
            "linear-gradient(135deg, #ffb3d1 0%, #ffc4dd 20%, #ffe0cc 50%, #fff0e6 100%)",
        }}
      >
        {/* Header */}
        <div className="pt-12 pb-8">
          <div className="max-w-6xl mx-auto px-8">
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl"
                  style={{ backgroundColor: "#4285f4" }}
                >
                  Q
                </div>
                <div
                  className="absolute -top-1 -right-1 w-8 h-2 rounded-full transform rotate-45"
                  style={{ backgroundColor: "#34a853" }}
                ></div>
                <div
                  className="absolute top-2 -right-1 w-6 h-2 rounded-full transform rotate-45"
                  style={{ backgroundColor: "#34a853" }}
                ></div>
              </div>
              <h1 className="text-5xl font-bold" style={{ color: "#4285f4" }}>
                QuickTaskly
              </h1>
            </div>
            <p className="text-gray-700 text-xl max-w-2xl">
              Transform meeting transcripts into actionable tasks instantly
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-8">
          {/* Main Content Area */}
          {activeTab === "upload" && (
            <div className="space-y-8">
              {/* Large Central Upload Card */}
              <div className="flex justify-center">
                <div
                  className="rounded-2xl p-12 text-center shadow-lg max-w-2xl w-full"
                  style={{ backgroundColor: "#6c7b95", color: "#f0d77e" }}
                >
                  <h2 className="text-3xl font-semibold mb-8">
                    Paste Text or upload transcript document
                  </h2>

                  {/* File Upload Area */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-12 mb-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50/10 transition-colors"
                  >
                    <Upload size={64} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-xl mb-2">
                      Drop files here or click to browse
                    </p>
                    <p className="text-lg opacity-75">
                      Supports: TXT, DOCX, PDF
                    </p>
                    {uploadedFile && (
                      <div className="mt-6 p-4 bg-blue-500/20 rounded-lg">
                        <div className="flex items-center justify-center space-x-3">
                          <FileText size={24} className="text-blue-300" />
                          <span className="text-blue-200 font-medium text-lg">
                            {uploadedFile.name}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.docx,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  {/* Text Area */}
                  <textarea
                    value={transcriptText}
                    onChange={(e) => setTranscriptText(e.target.value)}
                    placeholder="Paste your meeting transcript here..."
                    className="w-full h-32 p-4 rounded-lg border border-gray-300 bg-white/90 text-gray-800 placeholder-gray-500 text-lg mb-6"
                  />

                  <button
                    onClick={handleTranscriptSubmit}
                    disabled={!transcriptText.trim()}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-lg font-semibold"
                  >
                    Process Transcript
                  </button>
                </div>
              </div>

              {/* Integration Options */}
              <div className="grid md:grid-cols-3 gap-6 mt-12">
                <div className="text-center p-8 bg-white/80 backdrop-blur rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-white/90 transition-all cursor-pointer shadow-md">
                  <div className="w-16 h-16 bg-blue-100 rounded-xl mx-auto mb-6 flex items-center justify-center">
                    <FileText size={32} className="text-blue-600" />
                  </div>
                  <h3 className="font-bold text-xl text-gray-900 mb-3">Zoom</h3>
                  <p className="text-gray-600">
                    Auto-import from Zoom meetings
                  </p>
                </div>
                <div className="text-center p-8 bg-white/80 backdrop-blur rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-white/90 transition-all cursor-pointer shadow-md">
                  <div className="w-16 h-16 bg-green-100 rounded-xl mx-auto mb-6 flex items-center justify-center">
                    <FileText size={32} className="text-green-600" />
                  </div>
                  <h3 className="font-bold text-xl text-gray-900 mb-3">
                    Google Meet
                  </h3>
                  <p className="text-gray-600">Connect with Google Meet</p>
                </div>
                <div className="text-center p-8 bg-white/80 backdrop-blur rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-white/90 transition-all cursor-pointer shadow-md">
                  <div className="w-16 h-16 bg-orange-100 rounded-xl mx-auto mb-6 flex items-center justify-center">
                    <FileText size={32} className="text-orange-600" />
                  </div>
                  <h3 className="font-bold text-xl text-gray-900 mb-3">
                    MS Teams
                  </h3>
                  <p className="text-gray-600">
                    Integrate with Microsoft Teams
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "results" && (
            <div className="space-y-8">
              {/* Task Count Header */}
              <div
                className="rounded-2xl p-6 text-center shadow-lg"
                style={{ backgroundColor: "#d4a574" }}
              >
                <h2 className="text-2xl font-bold text-gray-800">
                  Total No. of Task: {tasks.length}
                </h2>
              </div>

              {/* Task Cards */}
              <div
                className="rounded-2xl p-8 shadow-lg space-y-6"
                style={{ backgroundColor: "#f4dbb4" }}
              >
                {tasks.map((task, index) => (
                  <div
                    key={task.id}
                    className="rounded-xl p-6 shadow-md"
                    style={{ backgroundColor: "#c8d5b9" }}
                  >
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                          Task: {task.task}
                        </h3>
                        <p className="text-gray-700">
                          Deadline: {task.deadline}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-800 mb-2">
                          Owner: {task.owner}
                        </p>
                        <div className="flex justify-end items-center space-x-2">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              task.priority === "High"
                                ? "bg-red-100 text-red-700"
                                : task.priority === "Medium"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            Priority: {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => setActiveTab("upload")}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  Upload New Transcript
                </button>
                <button className="px-8 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-semibold">
                  Export Tasks
                </button>
              </div>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2">
            <div className="flex space-x-2 bg-white/80 backdrop-blur rounded-full p-2 shadow-lg">
              <button
                onClick={() => setActiveTab("upload")}
                className={`px-6 py-3 rounded-full font-medium transition-all ${
                  activeTab === "upload"
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Upload & Process
              </button>
              <button
                onClick={() => setActiveTab("results")}
                className={`px-6 py-3 rounded-full font-medium transition-all ${
                  activeTab === "results"
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Tasks & Results
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QuickTaskly;
