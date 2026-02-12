// localStorage wrapper utilities
import { UserProgress, QuizAttempt } from '../types/progress';

const STORAGE_KEYS = {
  PROGRESS: 'blocksee_progress',
  USER_ID: 'blocksee_user_id',
  SETTINGS: 'blocksee_settings'
};

/**
 * Generate a simple UUID fallback for browsers that don't support crypto.randomUUID
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Generate or retrieve user ID
 */
export function getUserId(): string {
  let userId = localStorage.getItem(STORAGE_KEYS.USER_ID);
  if (!userId) {
    // Use crypto.randomUUID if available, otherwise use fallback
    userId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : generateUUID();
    localStorage.setItem(STORAGE_KEYS.USER_ID, userId);
  }
  return userId;
}

/**
 * Get user progress from localStorage
 * @returns UserProgress object or null if not found
 */
export function getProgress(): UserProgress | null {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!data) return null;
    return JSON.parse(data) as UserProgress;
  } catch (error) {
    console.error('Failed to get progress:', error);
    return null;
  }
}

/**
 * Save user progress to localStorage
 * @param progress - UserProgress object to save
 */
export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  } catch (error) {
    console.error('Failed to save progress:', error);
  }
}

/**
 * Initialize new user progress
 * @returns New UserProgress object
 */
export function initializeProgress(): UserProgress {
  return {
    userId: getUserId(),
    lastStudyTime: Date.now(),
    completedModules: [],
    quizScores: {},
    totalStudyTime: 0,
    achievements: [],
    startedModules: []
  };
}

/**
 * Get or initialize user progress
 * @returns UserProgress object
 */
export function getOrInitializeProgress(): UserProgress {
  let progress = getProgress();
  if (!progress) {
    progress = initializeProgress();
    saveProgress(progress);
  }
  return progress;
}

/**
 * Mark module as started
 * @param moduleId - Module ID to mark as started
 */
export function markModuleStarted(moduleId: string): void {
  const progress = getOrInitializeProgress();
  if (!progress.startedModules.includes(moduleId)) {
    progress.startedModules.push(moduleId);
  }
  progress.currentModule = moduleId;
  progress.lastStudyTime = Date.now();
  saveProgress(progress);
}

/**
 * Mark module as completed
 * @param moduleId - Module ID to mark as completed
 */
export function markModuleCompleted(moduleId: string): void {
  const progress = getOrInitializeProgress();
  if (!progress.completedModules.includes(moduleId)) {
    progress.completedModules.push(moduleId);
  }
  progress.lastStudyTime = Date.now();
  saveProgress(progress);
}

/**
 * Save quiz score for a module
 * @param moduleId - Module ID
 * @param score - Score percentage (0-100)
 */
export function saveQuizScore(moduleId: string, score: number): void {
  const progress = getOrInitializeProgress();
  const now = Date.now();

  if (!progress.quizScores[moduleId]) {
    progress.quizScores[moduleId] = {
      attempts: 0,
      bestScore: 0,
      completedAt: 0
    };
  }

  const attempt = progress.quizScores[moduleId];
  attempt.attempts++;
  attempt.completedAt = now;

  if (score > attempt.bestScore) {
    attempt.bestScore = score;
  }

  progress.lastStudyTime = now;
  saveProgress(progress);
}

/**
 * Get quiz score for a module
 * @param moduleId - Module ID
 * @returns QuizAttempt object or null
 */
export function getQuizScore(moduleId: string): QuizAttempt | null {
  const progress = getProgress();
  if (!progress || !progress.quizScores[moduleId]) {
    return null;
  }
  return progress.quizScores[moduleId];
}

/**
 * Update total study time
 * @param seconds - Seconds to add
 */
export function addStudyTime(seconds: number): void {
  const progress = getOrInitializeProgress();
  progress.totalStudyTime += seconds;
  progress.lastStudyTime = Date.now();
  saveProgress(progress);
}

/**
 * Check if achievements should be unlocked
 * @param achievements - Array of achievements to check
 * @returns Array of newly unlocked achievement IDs
 */
export function checkAchievements(achievements: Array<{ id: string; condition: (p: UserProgress) => boolean }>): string[] {
  const progress = getOrInitializeProgress();
  const newAchievements: string[] = [];

  for (const achievement of achievements) {
    if (!progress.achievements.includes(achievement.id) && achievement.condition(progress)) {
      progress.achievements.push(achievement.id);
      newAchievements.push(achievement.id);
    }
  }

  if (newAchievements.length > 0) {
    saveProgress(progress);
  }

  return newAchievements;
}

/**
 * Clear all progress (for testing or reset)
 */
export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEYS.PROGRESS);
}

/**
 * Export progress as JSON string (for backup)
 * @returns JSON string of progress
 */
export function exportProgress(): string {
  const progress = getProgress();
  return progress ? JSON.stringify(progress, null, 2) : '{}';
}

/**
 * Import progress from JSON string
 * @param data - JSON string of progress
 */
export function importProgress(data: string): boolean {
  try {
    const progress = JSON.parse(data) as UserProgress;
    saveProgress(progress);
    return true;
  } catch (error) {
    console.error('Failed to import progress:', error);
    return false;
  }
}

/**
 * Get module completion percentage
 * @param moduleId - Module ID
 * @returns Completion percentage (0-100)
 */
export function getModuleCompletion(moduleId: string): number {
  const progress = getProgress();
  if (!progress) return 0;

  if (progress.completedModules.includes(moduleId)) {
    return 100;
  }

  if (progress.startedModules.includes(moduleId)) {
    return 50; // Started but not completed
  }

  return 0; // Not started
}
