export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface QuizRequest {
  topic: string;
  targetLevel: Difficulty;
  history: QuizTurn[];
}

export interface QuizTurn {
  questionId: string;
  chosenIndex: number;
  correctIndex: number;
  difficulty: Difficulty;
  timeMs?: number;
}

export interface AIQuestion {
  id: string;
  topic: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: Difficulty;
  tags?: string[];
}

export interface NextQuestionResponse {
  question: AIQuestion;
  newLevel: Difficulty;
  accuracyPct: number;
}