import { Difficulty, QuizTurn } from './types';

export function updateLevel(current: Difficulty, wasCorrect: boolean, timeMs?: number): Difficulty {
  const K = 0.6;
  const timeAdj = timeMs ? Math.max(-0.2, Math.min(0.2, (20000 - timeMs) / 100000)) : 0;
  let raw = current + (wasCorrect ? K : -K) + timeAdj;
  const clamped = Math.max(1, Math.min(5, Math.round(raw)));
  return clamped as Difficulty;
}

export function rollingAccuracy(history: QuizTurn[]): number {
  if (!history.length) return 0;
  const correct = history.filter(h => h.chosenIndex === h.correctIndex).length;
  return Math.round((correct / history.length) * 100);
}

export const uid = () => Math.random().toString(36).slice(2);