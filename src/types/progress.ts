// Progress type definitions

export interface QuizAttempt {
  attempts: number;
  bestScore: number;
  completedAt: number;
}

export interface UserProgress {
  userId: string; // UUID
  lastStudyTime: number;
  completedModules: string[];
  quizScores: {
    [moduleId: string]: QuizAttempt;
  };
  currentModule?: string;
  totalStudyTime: number; // seconds
  achievements: string[];
  startedModules: string[];
}

export interface Achievement {
  id: string;
  icon: string;
  title: {
    zh: string;
    en: string;
  };
  description: {
    zh: string;
    en: string;
  };
  condition: (progress: UserProgress) => boolean;
}
