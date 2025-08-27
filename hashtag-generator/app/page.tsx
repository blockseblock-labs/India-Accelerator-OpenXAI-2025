"use client";

import { useState, useEffect } from "react";
import { Copy, Save, Download, Hash, FireIcon } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

type TabType = "generated" | "trending" | "saved";

export default function Home() {
  const [keyword, setKeyword] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [savedCollections, setSavedCollections] = useState<string[][]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("generated");

  // Load saved collections from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("collections");
    if (stored) setSavedCollections(JSON.parse(stored));
  }, []);

  // Save collections to localStorage
  useEffect(() => {
    localStorage.setItem("collections", JSON.stringify(savedCollections));
  }, [savedCollections]);

  // Generate hashtags (mock logic for now)
  const generateHashtags = () => {
    if (!keyword) {
      toast.error("Please enter a keyword");
      return;
    }
    const base = keyword.replace(/\s+/g, "").toLowerCase();
    const suggestions = [
      `#${base}`,
      `#${base}Life`,
      `#${base}Vibes`,
      `#${base}Goals`,
      `#${base}Trend`,
      `#${base}Inspo`,
      `#Love${base}`,
      `#${base}Daily`,
      `#${base}World`,
      `#${base}Community`,
    ];
    setHashtags(suggestions);
    toast.success("✨ Hashtags generated!");
  };

  // Copy hashtags
  const copyHashtags = (tags: string[]) => {
    navigator.clipboard.writeText(tags.join(" "));
    toast.success("✅ Hashtags copied!");
  };

  // Save hashtags
  const saveHashtags = () => {
    if (hashtags.length === 0) return;
    setSavedCollections([...savedCollections, hashtags]);
    toast.success("💾 Saved to collections!");
  };

  // Export hashtags as TXT
  const exportHashtags = (tags: string[]) => {
    const blob = new Blob([tags.join(" ")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hashtags.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("📂 Hashtags exported!");
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-6 bg-gray-50 dark:bg-gray-900 transition-colors">
      <Toaster position="top-center" />

      {/* Title */}
      <h1 className="text-4xl font-extrabold mt-10 mb-2 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent text-center">
        🚀 Hashtag Generator
      </h1>
      <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">
        Generate, Save & Export your perfect hashtags
      </p>

      {/* Input + Button */}
      <div className="flex gap-2 w-full max-w-md mb-6">
        <input
          type="text"
          placeholder="Enter a keyword (e.g. travel, fitness)"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="flex-grow p-2 border border-gray-300 rounded-lg placeholder-gray-400 text-blue-600 dark:bg-gray-800 dark:border-gray-700"
        />
        <button
          onClick={generateHashtags}
          className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition"
        >
          Generate
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("generated")}
          className={`px-4 py-2 rounded-lg ${
            activeTab === "generated"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
          }`}
        >
          Generated
        </button>
        <button
          onClick={() => setActiveTab("trending")}
          className={`px-4 py-2 rounded-lg ${
            activeTab === "trending"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
          }`}
        >
          Trending
        </button>
        <button
          onClick={() => setActiveTab("saved")}
          className={`px-4 py-2 rounded-lg ${
            activeTab === "saved"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
          }`}
        >
          Saved
        </button>
      </div>

      {/* Tab Content */}
      <div className="w-full max-w-2xl">
        {activeTab === "generated" && hashtags.length > 0 && (
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                {hashtags.length} Hashtags Generated
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => copyHashtags(hashtags)}
                  className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700 text-blue-600"
                >
                  <Copy size={16} /> Copy
                </button>
                <button
                  onClick={saveHashtags}
                  className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700 text-green-600"
                >
                  <Save size={16} /> Save
                </button>
                <button
                  onClick={() => exportHashtags(hashtags)}
                  className="flex items-center gap-1 px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700 text-purple-600"
                >
                  <Download size={16} /> Export
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm hover:bg-blue-200 transition-transform hover:scale-105"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {activeTab === "trending" && (
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow">
            <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">
              🔥 Trending Hashtags
            </h2>
            <div className="flex flex-wrap gap-2">
              {["#AI", "#NextJS", "#TailwindCSS", "#WebDev", "#TechTrends"].map(
                (tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm hover:bg-purple-200 transition"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
          </div>
        )}

        {activeTab === "saved" && (
          <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow">
            <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-gray-200">
              💾 Saved Collections
            </h2>
            {savedCollections.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">
                No saved collections yet.
              </p>
            ) : (
              savedCollections.map((collection, idx) => (
                <div
                  key={idx}
                  className="mb-4 p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
                >
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      Collection {idx + 1}
                    </span>
                    <button
                      onClick={() => copyHashtags(collection)}
                      className="flex items-center gap-1 px-2 py-1 text-blue-600 border border-gray-300 rounded hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700 text-sm"
                    >
                      <Copy size={14} /> Copy
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {collection.map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-12 text-sm text-gray-500 dark:text-gray-400">
        Made with ❤️ using Next.js + TailwindCSS
      </footer>
    </main>
  );
}
