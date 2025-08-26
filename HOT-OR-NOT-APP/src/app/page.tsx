"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<{ verdict: string; description: string; fullResponse: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResult(null);
      setError(null);

      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze image");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="bg-white rounded-2xl shadow-xl p-10 max-w-lg w-full"
      >
        <h1 className="text-4xl font-extrabold text-center text-indigo-600 mb-8 tracking-tight">
          🔥 Hot or Not 🔥
        </h1>

        <div className="space-y-6">
          {/* Upload Box */}
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50 cursor-pointer relative">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="image-upload"
            />
            <label htmlFor="image-upload" className="cursor-pointer block">
              {!preview ? (
                <div>
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/685/685686.png"
                    alt="Upload Icon"
                    className="mx-auto h-16 w-16 opacity-70 mb-3"
                  />
                  <p className="text-lg font-semibold text-gray-600">
                    Drag & Drop or Click to Upload
                  </p>
                  <p className="text-sm text-gray-400">PNG, JPG, GIF (max 10MB)</p>
                </div>
              ) : (
                <div className="text-center">
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-w-full h-64 object-cover rounded-xl mx-auto shadow-md transition-transform hover:scale-105"
                  />
                  <p className="text-sm text-gray-600 mt-2">{selectedFile?.name}</p>
                </div>
              )}
            </label>
          </div>

          {/* Analyze Button */}
          {selectedFile && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg"
            >
              {loading ? "Analyzing..." : "✨ Analyze Image ✨"}
            </motion.button>
          )}

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center mt-6"
              >
                <div
                  className={`text-5xl font-extrabold mb-3 ${
                    result.verdict === "HOT" ? "text-pink-600" : "text-gray-500"
                  }`}
                >
                  {result.verdict === "HOT" ? "🔥 HOT 🔥" : "❌ NOT ❌"}
                </div>
                <div className="text-lg font-medium text-gray-700 mb-4">
                  {result.description}
                </div>
                <div className="bg-gray-100 p-4 rounded-xl shadow-sm text-left">
                  <p className="text-sm text-gray-600 mb-1">AI Full Response:</p>
                  <p className="font-medium text-sm">{result.fullResponse}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </main>
  );
}
