"use client";

import { useState } from "react";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [article, setArticle] = useState("");
  const [loading, setLoading] = useState(false);

  const generateArticle = async () => {
    setLoading(true);
    setArticle("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });

      const data = await res.json();
      setArticle(data.article);
    } catch (err) {
      setArticle("❌ Something went wrong.");
    }

    setLoading(false);
  };

  return (
    <main style={{ padding: "2rem" }}>
      <h1>📝 Article Generator</h1>
      <input
        type="text"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Enter a topic..."
        style={{ padding: "0.5rem", marginRight: "1rem" }}
      />
      <button onClick={generateArticle} disabled={loading}>
        {loading ? "Generating..." : "Generate"}
      </button>

      {article && (
        <div style={{ marginTop: "2rem", whiteSpace: "pre-wrap" }}>
          <h2>Generated Article:</h2>
          <p>{article}</p>
        </div>
      )}
    </main>
  );
}






