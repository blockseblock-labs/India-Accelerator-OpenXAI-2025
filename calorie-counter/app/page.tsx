"use client";
import { useState } from 'react';

export default function Home() {
  const [content, setContent] = useState<string>("");
  const [cid, setCid] = useState<string>("");

  const handleUpload = async () => {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    const data = await res.json();
    if (data.cid) setCid(data.cid);
    else alert(data.error || 'Upload failed');
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Upload Data to Local IPFS (TypeScript)</h1>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={5}
        cols={50}
        placeholder="Enter your content here"
      />
      <br />
      <button onClick={handleUpload} style={{ marginTop: '1rem' }}>
        Upload
      </button>
      {cid && (
        <p>
          Uploaded! CID: <strong>{cid}</strong>
        </p>
      )}
    </div>
  );
}
