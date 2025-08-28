"use client";

import { useState } from "react";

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
      
      // Create preview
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
    <main className="min-h-screen bg-[#1A1D4E] flex items-center justify-center p-4">
      <div className="bg-white/20 rounded-lg shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-center text-white mb-6">
          🔥 HOT or NOT 🔥
        </h1>
        
        <div className="space-y-6">
          {/* File Upload */}
          {/* <div className="border-2 border-dashed rounded-lg p-6 text-center" style={{
  borderColor: '#3D74B6',
  boxShadow: '0 0 20px rgba(255, 255, 255, 0.6), 0 0 40px rgba(61, 116, 182, 0.4), 0 0 60px rgba(255, 255, 255, 0.3)',
  background: 'rgba(61, 116, 182, 0.1)'
  }}> */}
  {/* breathing effect */}
  {/* <div className="absolute inset-0 rounded-lg animate-pulse" style={{
    background: 'linear-gradient(45deg, #00ffff, #ff00ff, #ffff00, #ff4500)',
    filter: 'blur(8px)',
    opacity: 0.7
  }}></div>
  <div className="relative border-2 border-dashed rounded-lg p-6 text-center" style={{
    borderColor: 'rgba(255, 255, 255, 0.3)',
    background: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(10px)'
  }}> */}
  <div className="border-2 border-dashed rounded-lg p-6 text-center" style={{
  borderImage: 'linear-gradient(45deg, #00ffff, #ff00ff, #ffff00, #ff4500) 1',
  borderImageSlice: 1,
  animation: 'rainbow-border 3s linear infinite',
  background: 'transparent'
}}>

  
              <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="cursor-pointer block"
            >
              <div className="text-white">
                <svg className="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-lg font-medium">Click to upload an image</p>
                <p className="text-sm text-white">PNG, JPG, GIF up to 10MB</p>
              </div>
            </label>
          </div>

          {/* Image Preview */}
          {preview && (
            <div className="text-center">
              <img
                src={preview}
                alt="Preview"
                className="max-w-full h-64 object-cover rounded-lg mx-auto"
              />
              <p className="text-sm text-gray-600 mt-2">{selectedFile?.name}</p>
            </div>
          )}

          {/* Analyze Button */}
          {selectedFile && (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? "Analyzing..." : "🔥 Analyze Image 🔥"}
            </button>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="text-center">
              <div className={`text-6xl font-bold mb-2 ${
                result.verdict === "HOT" ? "text-red-600" : "text-gray-600"
              }`}>
                {result.verdict === "HOT" ? "🔥 HOT 🔥" : "❌ NOT ❌"}
              </div>
              <div className="text-lg font-medium text-gray-700 mb-4">
                {result.description}
              </div>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Full AI Response:</p>
                <p className="font-medium text-sm">{result.fullResponse}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
