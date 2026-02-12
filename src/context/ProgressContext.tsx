import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { UserProgress } from '../types/progress';
import { getOrInitializeProgress, markModuleStarted as storageMarkStarted, markModuleCompleted as storageMarkCompleted, saveQuizScore as storageSaveScore } from '../utils/storage';

interface ProgressContextType {
  progress: UserProgress;
  markModuleStarted: (moduleId: string) => void;
  markModuleCompleted: (moduleId: string) => void;
  saveQuizScore: (moduleId: string, score: number) => void;
  updateStudyTime: (seconds: number) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextType | null>(null);

interface ProgressProviderProps {
  children: ReactNode;
}

/**
 * Provider component for progress management
 */
export function ProgressProvider({ children }: ProgressProviderProps) {
  const [progress, setProgress] = useState<UserProgress>(() => {
    // Initialize from localStorage on mount
    return getOrInitializeProgress();
  });

  // Load progress from localStorage on mount
  useEffect(() => {
    const loadProgress = () => {
      const savedProgress = getOrInitializeProgress();
      setProgress(savedProgress);
    };
    loadProgress();
  }, []);

  // Mark module as started
  const markModuleStarted = useCallback((moduleId: string) => {
    setProgress(prev => {
      const updated = { ...prev };

      if (!updated.startedModules.includes(moduleId)) {
        updated.startedModules = [...updated.startedModules, moduleId];
      }

      updated.currentModule = moduleId;
      updated.lastStudyTime = Date.now();

      // Save to localStorage
      storageMarkStarted(moduleId);

      return updated;
    });
  }, []);

  // Mark module as completed
  const markModuleCompleted = useCallback((moduleId: string) => {
    setProgress(prev => {
      const updated = { ...prev };

      if (!updated.completedModules.includes(moduleId)) {
        updated.completedModules = [...updated.completedModules, moduleId];
      }

      updated.lastStudyTime = Date.now();

      // Save to localStorage
      storageMarkCompleted(moduleId);

      return updated;
    });
  }, []);

  // Save quiz score
  const saveQuizScore = useCallback((moduleId: string, score: number) => {
    setProgress(prev => {
      const updated = { ...prev };
      const now = Date.now();

      if (!updated.quizScores[moduleId]) {
        updated.quizScores[moduleId] = {
          attempts: 0,
          bestScore: 0,
          completedAt: 0
        };
      }

      const attempt = updated.quizScores[moduleId];
      attempt.attempts++;
      attempt.completedAt = now;

      if (score > attempt.bestScore) {
        attempt.bestScore = score;
      }

      updated.lastStudyTime = now;

      // Save to localStorage
      storageSaveScore(moduleId, score);

      return updated;
    });
  }, []);

  // Update study time
  const updateStudyTime = useCallback((seconds: number) => {
    setProgress(prev => {
      const updated = { ...prev };
      updated.totalStudyTime += seconds;
      updated.lastStudyTime = Date.now();
      return updated;
    });
  }, []);

  // Reset progress
  const resetProgress = useCallback(() => {
    const newProgress = getOrInitializeProgress();
    setProgress(newProgress);
  }, []);

  const value: ProgressContextType = {
    progress,
    markModuleStarted,
    markModuleCompleted,
    saveQuizScore,
    updateStudyTime,
    resetProgress
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

/**
 * Hook to use progress context
 * @returns Progress context value
 */
export function useProgressContext() {
  const context = useContext(ProgressContext);

  if (!context) {
    throw new Error('useProgressContext must be used within a ProgressProvider');
  }

  return context;
}

export { ProgressContext };
