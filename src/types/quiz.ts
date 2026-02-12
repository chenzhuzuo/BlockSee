// Quiz type definitions

export type QuestionType = 'single' | 'multiple' | 'boolean';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string; // i18n key
  options?: string[]; // i18n keys
  correctAnswer: string | string[]; // i18n key(s)
  explanation: string; // i18n key
  difficulty: Difficulty;
}

export interface ModuleQuiz {
  moduleId: string;
  title: string; // i18n key
  passingScore: number; // percentage (0-100)
  questions: QuizQuestion[];
  timeLimit?: number; // seconds
}

export interface QuizResult {
  moduleId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  passed: boolean;
  timeSpent: number;
  answers: Map<string, string | string[]>;
  timestamp: number;
}

export interface QuizAttempt {
  score: number;
  completedAt: number;
  attempts: number;
}
