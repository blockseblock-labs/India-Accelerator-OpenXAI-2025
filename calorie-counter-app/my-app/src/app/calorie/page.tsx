"use client";

import { useState, useRef } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function CalorieCounter() {
  const [image, setImage] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setImage(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", image);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        // Convert suggestions array to string if needed
        if (Array.isArray(data.suggestions)) {
          data.suggestions = data.suggestions.join(" ");
        }
        setResult(data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to analyze image.");
    } finally {
      setLoading(false);
    }
  };

  const pieData = result
    ? {
        labels: ["Carbs", "Protein", "Fat", "Fiber"],
        datasets: [
          {
            data: [
              result.nutrients.carbs,
              result.nutrients.protein,
              result.nutrients.fat,
              result.nutrients.fiber,
            ],
            backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"],
          },
        ],
      }
    : null;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-bold text-green-600 text-center mb-8">NutriAI Calorie Counter</h1>
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center ${
            isDragging ? "border-green-500 bg-green-50" : "border-gray-300"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <p className="text-lg text-gray-700 mb-4">
            {isDragging ? "Drop your image here!" : "Drag or upload your meal image"}
          </p>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            Choose Image
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 text-center">
          <button
            type="submit"
            disabled={loading || !image}
            className="bg-orange-500 text-white px-6 py-3 rounded-full text-lg font-semibold hover:bg-orange-600 transition disabled:bg-gray-400"
          >
            {loading ? "Analyzing..." : "Analyze Image"}
          </button>
        </form>
        {error && <p className="text-red-500 text-center mt-4">{error}</p>}
        {result && (
          <div className="mt-8 animate-fade-in">
            <div className="bg-green-50 p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold text-green-600 mb-4">Calories: {result.calories}</h2>
              {pieData && (
                <div className="max-w-md mx-auto">
                  <Pie data={pieData} />
                </div>
              )}
              <h3 className="text-xl font-semibold text-green-600 mt-6">Suggestions:</h3>
              <p className="text-gray-700">{result.suggestions}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}