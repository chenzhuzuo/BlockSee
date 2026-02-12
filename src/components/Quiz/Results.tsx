
import { useTranslation } from 'react-i18next';
import { Trophy, XCircle, RotateCcw, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { QuizResult, QuizQuestion } from '../../types/quiz';

interface ResultsProps {
  result: QuizResult;
  questions: QuizQuestion[];
  answers: Map<string, string | string[]>;
  timeSpent: number;
  passingScore: number;
  onRetry?: () => void;
}

/**
 * Quiz Results Component
 * Displays quiz score, pass/fail status, and detailed answers
 */
export default function Results({ result, questions, answers, timeSpent, passingScore, onRetry }: ResultsProps) {
  const { t } = useTranslation();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-gray-800/50 backdrop-blur border-2 rounded-2xl overflow-hidden ${
          result.passed ? 'border-green-500/50' : 'border-red-500/50'
        }`}
      >
        {/* Header */}
        <div className={`bg-gradient-to-r p-8 text-center ${
          result.passed
            ? 'from-green-500/20 to-emerald-500/20 border-b border-green-500/30'
            : 'from-red-500/20 to-orange-500/20 border-b border-red-500/30'
        }`}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
              result.passed ? 'bg-green-500' : 'bg-red-500'
            }`}
          >
            {result.passed && <Trophy className="w-12 h-12 text-white" />}
            {!result.passed && <XCircle className="w-12 h-12 text-white" />}
          </motion.div>

          <h2 className={`text-3xl font-bold mb-2 ${
            result.passed ? 'text-green-400' : 'text-red-400'
          }`}>
            {result.passed ? t('quiz.passed') : t('quiz.failed')}
          </h2>

          <div className="flex items-center justify-center gap-8 mt-6">
            <div>
              <div className="text-4xl font-bold text-white">{result.score}%</div>
              <div className="text-sm text-gray-400">{t('quiz.score')}</div>
            </div>
            <div className="w-px h-12 bg-gray-700" />
            <div>
              <div className="text-4xl font-bold text-white">
                {result.correctAnswers}/{result.totalQuestions}
              </div>
              <div className="text-sm text-gray-400">{t('quiz.correct')}</div>
            </div>
            <div className="w-px h-12 bg-gray-700" />
            <div>
              <div className="text-4xl font-bold text-white">{formatTime(timeSpent)}</div>
              <div className="text-sm text-gray-400">{t('quiz.timeSpent', 'Time')}</div>
            </div>
          </div>

          {!result.passed && (
            <p className="mt-4 text-sm text-gray-400">
              {t('quiz.needed', 'Needed')}: {passingScore}%
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-4 p-6 border-b border-white/10">
          <button
            onClick={onRetry}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            {t('quiz.retake')}
          </button>
        </div>

        {/* Detailed Results */}
        <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5" />
            {t('quiz.review')}
          </h3>

          {questions.map((question, index) => {
            const userAnswer = answers.get(question.id);
            const isCorrect = (() => {
              if (question.type === 'multiple') {
                const userArray = Array.isArray(userAnswer) ? userAnswer : [];
                const correctArray = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
                return correctArray.every(ans => userArray.includes(ans)) &&
                       userArray.every(ans => correctArray.includes(ans)) &&
                       userArray.length === correctArray.length;
              }
              return userAnswer === question.correctAnswer;
            })();

            return (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-lg border ${
                  isCorrect
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isCorrect ? 'bg-green-500' : 'bg-red-500'
                  }`}>
                    <span className="text-white font-bold">{isCorrect ? '✓' : '✗'}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium mb-2">
                      {index + 1}. {t(question.question)}
                    </p>
                    <div className="text-sm space-y-1">
                      <p className={isCorrect ? 'text-green-400' : 'text-gray-400'}>
                        {t('quiz.yourAnswer')}: {t(String(userAnswer || '-'))}
                      </p>
                      {!isCorrect && (
                        <p className="text-green-400">
                          {t('quiz.correctAnswer')}: {t(String(question.correctAnswer))}
                        </p>
                      )}
                    </div>
                    {!isCorrect && (
                      <p className="text-sm text-blue-400 mt-2">
                        {String.fromCharCode(128161)} {t('quiz.explanation')}: {t(question.explanation)}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
