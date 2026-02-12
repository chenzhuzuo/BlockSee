import { useState, useCallback, useEffect, useMemo } from 'react';
import { ModuleQuiz, QuizQuestion, QuizResult } from '../types/quiz';

interface UseQuizOptions {
  quiz: ModuleQuiz;
  onSubmit?: (result: QuizResult) => void;
}

interface UseQuizReturn {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  answers: Map<string, string | string[]>;
  isSubmitted: boolean;
  result: QuizResult | null;
  timeSpent: number;
  setCurrentQuestion: (index: number) => void;
  setAnswer: (questionId: string, answer: string | string[]) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  submitQuiz: () => void;
  resetQuiz: () => void;
  canSubmit: boolean;
  progress: number;
}

/**
 * Hook to manage quiz state and logic
 * @param options - Quiz options
 * @returns Quiz state and functions
 */
export function useQuiz({ quiz, onSubmit }: UseQuizOptions): UseQuizReturn {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, string | string[]>>(new Map());
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime] = useState(Date.now());

  // Track time spent
  useEffect(() => {
    if (!isSubmitted) {
      const interval = setInterval(() => {
        setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isSubmitted, startTime]);

  // Check if all questions are answered
  const canSubmit = useMemo(() => {
    return quiz.questions.every(q => answers.has(q.id));
  }, [quiz.questions, answers]);

  // Calculate progress percentage
  const progress = useMemo(() => {
    return Math.round((answers.size / quiz.questions.length) * 100);
  }, [answers.size, quiz.questions.length]);

  // Set answer for a question
  const setAnswer = useCallback((questionId: string, answer: string | string[]) => {
    setAnswers((prev) => new Map(prev).set(questionId, answer));
  }, []);

  // Navigate to specific question
  const setCurrentQuestion = useCallback((index: number) => {
    if (index >= 0 && index < quiz.questions.length) {
      setCurrentQuestionIndex(index);
    }
  }, [quiz.questions.length]);

  // Go to next question
  const nextQuestion = useCallback(() => {
    setCurrentQuestionIndex((prev) => Math.min(prev + 1, quiz.questions.length - 1));
  }, [quiz.questions.length]);

  // Go to previous question
  const previousQuestion = useCallback(() => {
    setCurrentQuestionIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  // Calculate quiz result
  const calculateResult = useCallback((): QuizResult => {
    let correctCount = 0;

    quiz.questions.forEach(question => {
      const userAnswer = answers.get(question.id);
      const correctAnswer = question.correctAnswer;

      if (question.type === 'multiple') {
        const userArray = Array.isArray(userAnswer) ? userAnswer : [];
        const correctArray = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
        const allCorrect = correctArray.every(ans => userArray.includes(ans)) &&
                          userArray.every(ans => correctArray.includes(ans));
        if (allCorrect && userArray.length === correctArray.length) {
          correctCount++;
        }
      } else {
        if (userAnswer === correctAnswer) {
          correctCount++;
        }
      }
    });

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    const passed = score >= quiz.passingScore;

    return {
      moduleId: quiz.moduleId,
      score,
      totalQuestions: quiz.questions.length,
      correctAnswers: correctCount,
      passed,
      timeSpent,
      answers,
      timestamp: Date.now()
    };
  }, [quiz, answers, timeSpent]);

  // Submit quiz
  const submitQuiz = useCallback(() => {
    if (!canSubmit) return;

    const quizResult = calculateResult();
    setResult(quizResult);
    setIsSubmitted(true);
    onSubmit?.(quizResult);
  }, [canSubmit, calculateResult, onSubmit]);

  // Reset quiz
  const resetQuiz = useCallback(() => {
    setCurrentQuestionIndex(0);
    setAnswers(new Map());
    setIsSubmitted(false);
    setResult(null);
    setTimeSpent(0);
  }, []);

  return {
    questions: quiz.questions,
    currentQuestionIndex,
    answers,
    isSubmitted,
    result,
    timeSpent,
    setCurrentQuestion,
    setAnswer,
    nextQuestion,
    previousQuestion,
    submitQuiz,
    resetQuiz,
    canSubmit,
    progress
  };
}
