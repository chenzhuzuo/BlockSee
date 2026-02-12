
import { useTranslation } from 'react-i18next';

interface ProgressIndicatorProps {
  current: number;
  total: number;
  answered: number;
  progress: number;
}

/**
 * Progress Indicator Component
 * Shows quiz progress with visual bar
 */
export default function ProgressIndicator({ current, total, answered, progress }: ProgressIndicatorProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-2">
      {/* Progress Bar */}
      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-400">
          {t('quiz.question', 'Question')} {current} / {total}
        </span>
        <span className="text-cyan-400">
          {answered} / {total} {t('quiz.answered', 'answered')}
        </span>
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
