
import { useTranslation } from 'react-i18next';
import { CheckCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuiz } from '../../hooks/useQuiz';
import { ModuleQuiz } from '../../types/quiz';
import Question from './Question';
import Results from './Results';
import ProgressIndicator from './ProgressIndicator';

interface QuizProps {
  quiz: ModuleQuiz;
  onComplete?: (passed: boolean, score: number) => void;
  onRetry?: () => void;
}

/**
 * Main Quiz Component
 * Manages quiz flow, question navigation, and result display
 */
export default function Quiz({ quiz, onComplete, onRetry }: QuizProps) {
  const { t } = useTranslation();
  const {
    questions,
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
  } = useQuiz({
    quiz,
    onSubmit: (quizResult) => {
      onComplete?.(quizResult.passed, quizResult.score);
    }
  });

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentQuestionIndex];

  if (isSubmitted && result) {
    return (
      <Results
        result={result}
        questions={questions}
        answers={answers}
        timeSpent={timeSpent}
        passingScore={quiz.passingScore}
        onRetry={() => {
          resetQuiz();
          onRetry?.();
        }}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto bg-gray-800/50 backdrop-blur border border-cyan-500/30 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {t(`quiz.${quiz.title}`)}
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              {t('quiz.questionsCount')}: {questions.length} | {t('quiz.passingScore')}: {quiz.passingScore}%
            </p>
          </div>
          {quiz.timeLimit && (
            <div className="flex items-center gap-2 text-cyan-400">
              <Clock className="w-5 h-5" />
              <span className="font-mono font-bold">
                {formatTime(Math.max(0, quiz.timeLimit - timeSpent))}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="px-6 py-4 border-b border-white/10">
        <ProgressIndicator
          current={currentQuestionIndex + 1}
          total={questions.length}
          answered={answers.size}
          progress={progress}
        />
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="p-6"
        >
          <Question
            question={currentQuestion}
            answer={answers.get(currentQuestion.id)}
            onAnswerChange={(answer) => setAnswer(currentQuestion.id, answer)}
            showResult={false}
          />
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="bg-gray-900/50 border-t border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={previousQuestion}
            disabled={currentQuestionIndex === 0}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('quiz.prev')}
          </button>

          <div className="flex gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestion(index)}
                className={`w-10 h-10 rounded-lg font-bold transition-all ${
                  index === currentQuestionIndex
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                    : answers.has(questions[index].id)
                    ? 'bg-cyan-500/30 text-cyan-400 hover:bg-cyan-500/50'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestionIndex === questions.length - 1 ? (
            <button
              onClick={submitQuiz}
              disabled={!canSubmit}
              className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {t('quiz.submit')}
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              {t('quiz.next')}
            </button>
          )}
        </div>
      </div>

      {/* Submit warning */}
      {!canSubmit && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 px-6 py-3">
          <p className="text-sm text-yellow-400 text-center">
            ⚠️ {t('quiz.answerAllWarning', 'Please answer all questions before submitting')}
          </p>
        </div>
      )}
    </div>
  );
}
