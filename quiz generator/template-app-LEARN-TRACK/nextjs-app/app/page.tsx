'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { AIQuestion, Difficulty, NextQuestionResponse, QuizRequest, QuizTurn } from '@/lib/types';

const diffNames: Record<Difficulty, string> = { 
  1: '🐣 Easy', 
  2: '📘 Beginner', 
  3: '🧠 Intermediate', 
  4: '🔥 Advanced', 
  5: '🏆 Expert' 
};

export default function Page() {
  const [topic, setTopic] = useState('Data Structures — Arrays & Hashmaps');
  const [level, setLevel] = useState<Difficulty>(2);
  const [history, setHistory] = useState<QuizTurn[]>([]);
  const [question, setQuestion] = useState<AIQuestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [acc, setAcc] = useState(0);
  const [currentLevel, setCurrentLevel] = useState<Difficulty>(2);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => { startTimeRef.current = performance.now(); }, [question?.id]);

  async function nextQuestion(nextLevel?: Difficulty) {
    setLoading(true);
    try {
      const payload: QuizRequest = { topic, targetLevel: nextLevel ?? level, history };
      const res = await fetch('/api/quiz', { method: 'POST', body: JSON.stringify(payload) });
      const data = (await res.json()) as NextQuestionResponse & { error?: string };
      if ('error' in data && data.error) throw new Error(data.error);
      setQuestion(data.question); 
      setAcc(data.accuracyPct); 
      setCurrentLevel(data.newLevel); 
      startTimeRef.current = performance.now();
    } catch (e: any) { 
      alert(e.message ?? 'Failed'); 
    } finally { 
      setLoading(false); 
    }
  }

  function answer(idx: number) {
    if (!question) return;
    const elapsed = startTimeRef.current ? performance.now() - startTimeRef.current : undefined;
    const turn: QuizTurn = { 
      questionId: question.id, 
      chosenIndex: idx, 
      correctIndex: question.correctIndex, 
      difficulty: question.difficulty, 
      timeMs: elapsed 
    };
    setHistory([...history, turn]);
  }

  const lastTurn = history.at(-1);
  const lastWasCorrect = lastTurn ? lastTurn.chosenIndex === lastTurn.correctIndex : undefined;

  useEffect(() => { 
    if (history.length && question) { 
      const answeredCurrent = history.some(h => h.questionId === question.id); 
      if (answeredCurrent) nextQuestion(currentLevel); 
    } 
  }, [history]);

  const progress = useMemo(() => Math.min(100, Math.round((history.length / 20) * 100)), [history.length]);

  return (
    <main className="space-y-8">
      {/* Banner (without image) */}
      <div className="text-center">
        <h1 className="text-3xl font-extrabold mt-2">🚀 Smart Quiz Platform</h1>
        <p className="text-slate-600">Sharpen your skills one question at a time ✨</p>
      </div>

      {/* Settings */}
      <section className="card p-6">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">📚 Topic</label>
            <input className="input" value={topic} onChange={e => setTopic(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">🎯 Start Level</label>
            <select className="input" value={level} onChange={e => setLevel(Number(e.target.value) as Difficulty)}>
              <option value={1}>1 — Easy</option>
              <option value={2}>2 — Beginner</option>
              <option value={3}>3 — Intermediate</option>
              <option value={4}>4 — Advanced</option>
              <option value={5}>5 — Expert</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <button 
            className="btn-primary" 
            onClick={() => nextQuestion()} 
            disabled={loading}
          >
            {question ? '✨ New Question' : '▶️ Start Quiz'}
          </button>
          <button 
            className="btn-outline" 
            onClick={() => { setHistory([]); setQuestion(null); setAcc(0); setCurrentLevel(level); }}
          >
            🔄 Reset
          </button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="badge-success">Level: <strong className="ml-1">{diffNames[currentLevel]}</strong></span>
            <span className="badge-warning">Accuracy: <strong className="ml-1">{acc}%</strong></span>
            <span className="badge-error">Progress: <strong className="ml-1">{progress}%</strong></span>
          </div>
        </div>
      </section>

      {/* Question */}
      {question && (
        <section className="card p-6">
          <h2 className="text-xl font-semibold mb-4">❓ {question.text}</h2>
          <div className="grid gap-3">
            {question.options.map((opt, i) => {
              const chosen = history.find(h => h.questionId === question.id)?.chosenIndex;
              const answered = chosen !== undefined;
              const correct = question.correctIndex === i;
              const isUser = chosen === i;

              let btnClass = "btn text-left";
              if (answered && isUser) {
                btnClass += correct ? " bg-green-100 border-green-500 text-green-700" : " bg-red-100 border-red-500 text-red-700";
              } else if (answered && correct) {
                btnClass += " bg-green-50 border-green-400 text-green-600";
              }

              return (
                <button 
                  key={i} 
                  onClick={() => answer(i)} 
                  disabled={answered} 
                  className={btnClass}
                >
                  <span className="mr-2 font-medium">{String.fromCharCode(65 + i)}.</span> {opt}
                </button>
              );
            })}
          </div>
          {history.find(h => h.questionId === question.id) && (
            <div className="mt-4 p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
              <div className="font-medium mb-1">💡 Explanation</div>
              <p className="text-slate-700">{question.explanation}</p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
