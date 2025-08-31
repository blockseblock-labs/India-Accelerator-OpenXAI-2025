
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase/client';

interface JournalEntry {
  id: number;
  content: string;
  mood: string;
  created_at: string;
  metadata: {
    sentiment_score: number;
    primary_emotion: string;
    key_topics: string[];
    highlighted_words: string[];
    confidence_score: number;
  };
}

export default function AiInsightsPage() {
  const [latestEntry, setLatestEntry] = useState<JournalEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLatestEntry = async () => {
      try {
        const { data, error } = await supabase
          .from('journal_entries')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (error) throw error;
        setLatestEntry(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLatestEntry();
  }, []);

  const renderHighlightedText = (text: string, highlightedWords: string[]) => {
    if (!highlightedWords || highlightedWords.length === 0) {
      return <p>{text}</p>;
    }
    const regex = new RegExp(`(${highlightedWords.join('|')})`, 'gi');
    const parts = text.split(regex);
    return (
      <p>
        {parts.map((part, i) =>
          highlightedWords.find(word => word.toLowerCase() === part.toLowerCase()) ? (
            <strong key={i} className="text-primary">{part}</strong>
          ) : (
            part
          )
        )}
      </p>
    );
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-background p-4">
      <div className="w-full max-w-4xl mx-auto pb-12">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">AI-Powered Insights</h1>
          <Link href="/journal" className="text-sm font-medium text-primary hover:underline">
            &larr; Back to Journal
          </Link>
        </header>

        <main className="space-y-8">
          {isLoading && <p>Loading insights...</p>}
          {error && <p className="text-red-500">Error: {error}</p>}
          {latestEntry && (
            <div className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Analysis of Your Last Entry</h2>
              <div className="mb-6">
                <p className="text-sm text-muted-foreground">{new Date(latestEntry.created_at).toLocaleString()}</p>
                <div className="mt-4 p-4 border border-border rounded-md bg-background">
                  {renderHighlightedText(latestEntry.content, latestEntry.metadata.highlighted_words)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-semibold">Sentiment Score</h3>
                  <p className="text-2xl font-bold">{latestEntry.metadata.sentiment_score.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">This score ranges from -1 (very negative) to 1 (very positive).</p>
                </div>
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-semibold">Primary Emotion</h3>
                  <p className="text-2xl font-bold">{latestEntry.metadata.primary_emotion}</p>
                </div>
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-semibold">Key Topics</h3>
                  <ul className="list-disc list-inside">
                    {latestEntry.metadata.key_topics.map(topic => <li key={topic}>{topic}</li>)}
                  </ul>
                </div>
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-semibold">AI Confidence</h3>
                  <p className="text-2xl font-bold">{(latestEntry.metadata.confidence_score * 100).toFixed(0)}%</p>
                  <p className="text-xs text-muted-foreground">How sure the AI is about its analysis.</p>
                </div>
              </div>
            </div>
          )}

          <div className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">How Our AI Works (Explainable AI)</h2>
            <div className="space-y-4 text-sm text-muted-foreground">
              <p>We believe in transparency. Our goal is to show you not just *what* the AI thinks, but *why* it thinks that. This is called Explainable AI (XAI).</p>
              <p><strong>1. Analysis:</strong> When you save a journal entry, we send the text to a powerful Large Language Model (LLM). We ask the model to act as a neutral, analytical assistant.</p>
              <p><strong>2. Structured Output:</strong> We instruct the model to provide its analysis in a specific JSON format. This includes the sentiment score, primary emotion, and key topics. We also ask it to identify the specific words or phrases that most influenced its conclusions.</p>
              <p><strong>3. Highlighting:</strong> We use the `highlighted_words` provided by the model to show you the exact parts of your text that led to the analysis. This allows you to see the connection between your words and the AI's interpretation.</p>
              <p><strong>4. Confidence Score:</strong> The confidence score is a measure of how certain the AI is about its analysis. A higher score means the AI is more confident in its findings. (For this demo, the confidence score is simulated).</p>
              <p>This approach helps ensure that the AI is a helpful tool, providing you with transparent and understandable insights into your own thoughts and feelings.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
