"use client";
import { useState } from "react";

export default function EmailForm() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult("");
    setError(null);

    if (!prompt.trim()) {
      setError("Please enter a prompt to generate the email.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const errorData = await res.text();
        throw new Error(`Error: ${res.status} - ${errorData}`);
      }

      const data = await res.json();
      setResult(data.email);
    } catch (err: any) {
      console.error(err);
      setError(`⚠️ Error generating email: ${err.message}`);
      setResult("");
    } finally {
      setLoading(false);
    }
  };
  
  const handleCopy = () => {
    if (result) {
      const textarea = document.createElement('textarea');
      textarea.value = result;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      alert('Email copied to clipboard!');
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      <h2 className="text-xl font-bold mb-2 text-center text-gray-300">
        Describe the email you want to write
      </h2>
      
      <form onSubmit={handleSubmit} className="flex flex-col space-y-6">
        <textarea
  value={prompt}
  onChange={(e) => setPrompt(e.target.value)}
  placeholder="e.g., Write a professional leave application for 5 days due to a family emergency."
  className="input-field"
  rows={5}
/>
        <button
  type="submit"
  disabled={loading}
  className={`btn-primary ${loading ? 'cursor-not-allowed opacity-70' : ''}`}
>
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </span>
          ) : (
            "Generate Email"
          )}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-4 rounded-lg bg-red-900 text-red-200 shadow-md">
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-6">
          <h3 className="text-lg font-bold mb-2 text-gray-300">
            Generated Email:
          </h3>
          <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg whitespace-pre-wrap shadow-inner max-h-[400px] overflow-y-auto scrollbar-thin">
            {result}
          </div>
         <button
  onClick={handleCopy}
  className="btn-secondary mt-4"
>
  Copy to Clipboard
</button>
        </div>
      )}
    </div>
  );
}