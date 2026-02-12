import { useContext, useCallback } from 'react';
import { ProgressContext } from '../context/ProgressContext';
import { UserProgress } from '../types/progress';

/**
 * Hook to access and manage user progress
 * @returns Progress context value
 */
export function useProgress() {
  const context = useContext(ProgressContext);

  // Default progress values for when context is not available
  const defaultProgress: UserProgress = {
    userId: '',
    lastStudyTime: 0,
    completedModules: [],
    startedModules: [],
    quizScores: {},
    totalStudyTime: 0,
    achievements: []
  };

  const progress = context?.progress ?? defaultProgress;

  // Safe functions that handle missing context
  const markModuleStarted = context?.markModuleStarted ?? (() => {});
  const markModuleCompleted = context?.markModuleCompleted ?? (() => {});
  const saveQuizScore = context?.saveQuizScore ?? (() => {});
  const updateStudyTime = context?.updateStudyTime ?? (() => {});

  // Get module progress
  const getModuleProgress = useCallback((moduleId: string) => {
    // Check if progress exists and has the property
    if (!progress) {
      return {
        completion: 0,
        quizScore: null,
        attempts: 0,
        isCompleted: false,
        isStarted: false
      };
    }

    const completedModules = progress.completedModules || [];
    const startedModules = progress.startedModules || [];
    const quizScores = progress.quizScores || {};

    return {
      completion: completedModules.includes(moduleId) ? 100 : startedModules.includes(moduleId) ? 50 : 0,
      quizScore: quizScores[moduleId]?.bestScore ?? null,
      attempts: quizScores[moduleId]?.attempts ?? 0,
      isCompleted: completedModules.includes(moduleId),
      isStarted: startedModules.includes(moduleId)
    };
  }, [progress]);

  // Get overall progress
  const getOverallProgress = useCallback(() => {
    if (!progress) {
      return {
        completedModules: 0,
        startedModules: 0,
        totalModules: 0,
        completionRate: 0,
        totalStudyTime: 0,
        achievements: []
      };
    }

    const completedModules = progress.completedModules || [];
    const startedModules = progress.startedModules || [];
    const totalModules = Math.max(startedModules.length, completedModules.length);
    const completionRate = totalModules > 0
      ? (completedModules.length / totalModules) * 100
      : 0;

    return {
      completedModules: completedModules.length,
      startedModules: startedModules.length,
      totalModules,
      completionRate,
      totalStudyTime: progress.totalStudyTime || 0,
      achievements: progress.achievements || []
    };
  }, [progress]);

  return {
    progress,
    markModuleStarted,
    markModuleCompleted,
    saveQuizScore,
    updateStudyTime,
    getModuleProgress,
    getOverallProgress
  };
}

// Export types
export type UseProgressReturn = ReturnType<typeof useProgress>;
