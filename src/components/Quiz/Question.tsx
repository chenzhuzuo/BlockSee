
import { useTranslation } from 'react-i18next';
import { CheckCircle2, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { QuizQuestion } from '../../types/quiz';

interface QuestionProps {
  question: QuizQuestion;
  answer?: string | string[];
  onAnswerChange: (answer: string | string[]) => void;
  showResult?: boolean;
  userCorrect?: boolean;
}

/**
 * Single Question Component
 * Displays a question and handles answer selection
 */
export default function Question({ question, answer, onAnswerChange, showResult, userCorrect }: QuestionProps) {
  const { t } = useTranslation();

  const handleSingleSelect = (option: string) => {
    onAnswerChange(option);
  };

  const handleMultipleSelect = (option: string) => {
    const currentAnswers = Array.isArray(answer) ? answer : [];
    if (currentAnswers.includes(option)) {
      onAnswerChange(currentAnswers.filter(a => a !== option));
    } else {
      onAnswerChange([...currentAnswers, option]);
    }
  };

  const handleBooleanSelect = (value: boolean) => {
    onAnswerChange(value.toString());
  };

  const isOptionSelected = (option: string): boolean => {
    if (question.type === 'multiple') {
      return Array.isArray(answer) && answer.includes(option);
    }
    return answer === option;
  };

  const getOptionStatus = (option: string): 'correct' | 'incorrect' | 'neutral' => {
    if (!showResult) return 'neutral';

    if (question.type === 'multiple') {
      const correctArray = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
      const isSelected = Array.isArray(answer) && answer.includes(option);
      const isCorrect = correctArray.includes(option);

      if (isSelected && isCorrect) return 'correct';
      if (isSelected && !isCorrect) return 'incorrect';
      if (!isSelected && isCorrect) return 'correct';
      return 'neutral';
    }

    if (answer === option) {
      return option === question.correctAnswer ? 'correct' : 'incorrect';
    }

    if (option === question.correctAnswer) return 'correct';
    return 'neutral';
  };

  const renderOptions = () => {
    if (question.type === 'boolean') {
      return (
        <div className="grid grid-cols-2 gap-4">
          {['true', 'false'].map((value) => {
            const status = getOptionStatus(value);
            const isSelected = answer === value;

            return (
              <motion.button
                key={value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleBooleanSelect(value === 'true')}
                disabled={showResult}
                className={`p-6 rounded-xl border-2 transition-all text-lg font-bold ${
                  showResult
                    ? status === 'correct'
                      ? 'border-green-500 bg-green-500/20 text-green-400'
                      : status === 'incorrect'
                      ? 'border-red-500 bg-red-500/20 text-red-400'
                      : 'border-gray-700 bg-gray-800/50 text-gray-500'
                    : isSelected
                    ? 'border-cyan-500 bg-cyan-500/20 text-cyan-400'
                    : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-cyan-500/50'
                }`}
              >
                {value === 'true' ? t('quiz.yes', 'True') : t('quiz.no', 'False')}
              </motion.button>
            );
          })}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {question.options?.map((option, index) => {
          const status = getOptionStatus(option);
          const isSelected = isOptionSelected(option);

          return (
            <motion.button
              key={index}
              whileHover={{ scale: !showResult ? 1.01 : 1 }}
              whileTap={{ scale: !showResult ? 0.99 : 1 }}
              onClick={() => {
                if (showResult) return;
                if (question.type === 'multiple') {
                  handleMultipleSelect(option);
                } else {
                  handleSingleSelect(option);
                }
              }}
              disabled={showResult}
              className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                showResult
                  ? status === 'correct'
                    ? 'border-green-500 bg-green-500/20'
                    : status === 'incorrect'
                    ? 'border-red-500 bg-red-500/20'
                    : 'border-gray-700 bg-gray-800/50 opacity-60'
                  : isSelected
                  ? 'border-cyan-500 bg-cyan-500/20'
                  : 'border-gray-700 bg-gray-800/50 hover:border-cyan-500/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center mt-0.5 ${
                  showResult
                    ? status === 'correct'
                      ? 'border-green-500 bg-green-500'
                      : status === 'incorrect'
                      ? 'border-red-500 bg-red-500'
                      : 'border-gray-600'
                    : question.type === 'multiple'
                    ? isSelected
                      ? 'border-cyan-500 bg-cyan-500'
                      : 'border-gray-600'
                    : isSelected
                    ? 'border-cyan-500 bg-cyan-500'
                    : 'border-gray-600'
                }`}>
                  {showResult ? (
                    status === 'correct' ? (
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    ) : status === 'incorrect' ? (
                      <XCircle className="w-4 h-4 text-white" />
                    ) : null
                  ) : question.type === 'multiple' && isSelected ? (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  ) : question.type === 'single' && isSelected ? (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  ) : null}
                </div>
                <span className={`flex-1 ${
                  showResult
                    ? status === 'correct'
                      ? 'text-green-400 font-medium'
                      : status === 'incorrect'
                      ? 'text-red-400'
                      : 'text-gray-500'
                    : isSelected
                    ? 'text-cyan-400 font-medium'
                    : 'text-gray-300'
                }`}>
                  {t(option)}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    );

    return null;
  };

  const difficultyColors = {
    easy: 'bg-green-500/20 text-green-400 border-green-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    hard: 'bg-red-500/20 text-red-400 border-red-500/30'
  };

  return (
    <div className="space-y-6">
      {/* Question Header */}
      <div className="flex items-start gap-4">
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${difficultyColors[question.difficulty]}`}>
          {t(`quiz.difficulty.${question.difficulty}`)}
        </span>
        <h3 className="flex-1 text-xl font-bold text-white">
          {t(question.question)}
        </h3>
      </div>

      {/* Options */}
      {renderOptions()}

      {/* Explanation (show in results) */}
      {showResult && !userCorrect && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4"
        >
          <p className="text-sm text-blue-400">
            <strong>💡 {t('quiz.explanation')}:</strong> {t(question.explanation)}
          </p>
        </motion.div>
      )}
    </div>
  );
}
