"use client";

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Link from 'next/link';

interface HistoryItem {
  created_at: string;
  mood: string;
}

interface Trigger {
    topic: string;
    avgScore: number;
    entries: { content: string; created_at: string }[];
}

interface TriggersData {
    positive: Trigger[];
    negative: Trigger[];
}

const moodToScore: { [key: string]: number } = {
  '😄': 5,
  '🙂': 4,
  '😐': 3,
  '🙁': 2,
  '😔': 1,
};

const scoreToMood: { [key: string]: string } = {
    '5': '😄',
    '4': '🙂',
    '3': '😐',
    '2': '🙁',
    '1': '😔',
  };

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [triggers, setTriggers] = useState<TriggersData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTrigger, setSelectedTrigger] = useState<Trigger | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyResponse, triggersResponse] = await Promise.all([
          fetch('/api/journal/history'),
          fetch('/api/journal/triggers')
        ]);

        if (!historyResponse.ok) throw new Error('Failed to fetch history');
        if (!triggersResponse.ok) throw new Error('Failed to fetch triggers');

        const { history: rawHistory } = await historyResponse.json();
        const { triggers: triggersData } = await triggersResponse.json();
        
        const formattedHistory = rawHistory.map((item: HistoryItem) => ({
          date: new Date(item.created_at).toLocaleDateString(),
          moodScore: moodToScore[item.mood] || 0,
        }));

        setHistory(formattedHistory);
        setTriggers(triggersData);

      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const score = payload[0].value;
      return (
<div className="p-2 bg-card border border-border rounded-md shadow-sm">
          <p className="label text-foreground">{`Date : ${label}`}</p>
          <p className="intro text-foreground">{`Mood : ${scoreToMood[score]} (${score})`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-background p-4">
      <div className="w-full max-w-4xl mx-auto pb-12">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">Your Mood History</h1>
          <Link href="/journal" className="text-sm font-medium text-primary hover:underline">
            &larr; Back to Journal
          </Link>
        </header>

        <main className="p-8 bg-card text-card-foreground rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Mood Trends</h2>
          {isLoading && <p>Loading your mood history...</p>}
          {error && <p className="text-red-500">Error: {error}</p>}
          {!isLoading && !error && history.length === 0 && (
            <p>You don't have any journal entries yet. Add a few entries with text to see your trends and triggers.</p>
          )}
          {!isLoading && !error && history.length > 0 && (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[1, 5]} tickFormatter={(tick) => scoreToMood[tick]} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="moodScore" stroke="hsl(var(--primary))" name="Mood Score" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </main>

        {triggers && (triggers.positive.length > 0 || triggers.negative.length > 0) && (
            <aside className="mt-8 p-8 bg-card text-card-foreground rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">Mood Triggers</h2>
                <p className="text-sm text-muted-foreground mb-6">Here are topics that seem to consistently correlate with your moods, based on entries where you've written about them at least 3 times.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-lg font-medium text-green-600">Positive Triggers</h3>
                        {triggers.positive.length > 0 ? (
                            <ul className="mt-2 space-y-1 list-disc list-inside">
                                {triggers.positive.map(t => <li key={t.topic}><button onClick={() => setSelectedTrigger(t)} className="text-primary hover:underline">{t.topic}</button></li>)}
                            </ul>
                        ) : <p className="text-sm text-muted-foreground mt-2">No consistent positive triggers found yet.</p>}
                    </div>
                    <div>
                        <h3 className="text-lg font-medium text-red-600">Negative Triggers</h3>
                        {triggers.negative.length > 0 ? (
                            <ul className="mt-2 space-y-1 list-disc list-inside">
                                {triggers.negative.map(t => <li key={t.topic}><button onClick={() => setSelectedTrigger(t)} className="text-primary hover:underline">{t.topic}</button></li>)}
                            </ul>
                        ) : <p className="text-sm text-muted-foreground mt-2">No consistent negative triggers found yet.</p>}
                    </div>
                </div>
            </aside>
        )}

        {selectedTrigger && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-card p-8 rounded-lg shadow-2xl max-w-2xl w-full">
                    <h2 className="text-xl font-bold mb-4">Entries for "{selectedTrigger.topic}"</h2>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                        {selectedTrigger.entries.map((entry, index) => (
                            <div key={index} className="p-4 border border-border rounded-md">
                                <p className="text-sm text-muted-foreground">{new Date(entry.created_at).toLocaleString()}</p>
                                <p className="mt-2">{entry.content}</p>
                            </div>
                        ))}
                    </div>
                    <button onClick={() => setSelectedTrigger(null)} className="mt-6 w-full py-2 px-4 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-primary/90">
                        Close
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}