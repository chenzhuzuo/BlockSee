
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Play, CheckCircle, Clock, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ModuleConfig } from '../../types/module';
import ProgressBar from './ProgressBar';

interface ModuleCardProps {
  module: ModuleConfig;
  progress?: {
    completion: number;
    quizScore?: number | null;
    isCompleted: boolean;
    isStarted: boolean;
  };
  isLocked?: boolean;
}

/**
 * Module Card Component
 * Displays a learning module with progress indicator
 */
export default function ModuleCard({ module, progress, isLocked = false }: ModuleCardProps) {
  const { t } = useTranslation();

  const statusIcon = isLocked ? (
    <Lock className="w-5 h-5 text-gray-500" />
  ) : progress?.isCompleted ? (
    <CheckCircle className="w-5 h-5 text-green-400" />
  ) : progress?.isStarted ? (
    <Play className="w-5 h-5 text-cyan-400" />
  ) : (
    <div className="w-5 h-5 rounded-full border-2 border-gray-600" />
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link
        to={isLocked ? '#' : module.path}
        className={`block group relative overflow-hidden rounded-2xl border-2 transition-all duration-300 ${
          isLocked
            ? 'bg-gray-800/30 border-gray-700 cursor-not-allowed'
            : 'bg-gray-800/50 border-cyan-500/30 hover:border-cyan-500/60'
        }`}
      >
        {/* Background gradient on hover */}
        {!isLocked && (
          <div className={`absolute inset-0 bg-gradient-to-r ${module.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
        )}

        <div className="relative z-10 p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${module.color} ${
                isLocked ? 'opacity-50' : 'group-hover:scale-110'
              } transition-transform`}>
                <span className="text-2xl">📚</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {module.title[t('quiz._locale') as 'zh' | 'en'] || module.title.en}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {module.description[t('quiz._locale') as 'zh' | 'en'] || module.description.en}
                </p>
              </div>
            </div>
            {statusIcon}
          </div>

          {/* Progress */}
          {progress && progress.isStarted && !isLocked && (
            <div className="mb-4">
              <ProgressBar progress={progress.completion} color="cyan" size="sm" showLabel={false} />
            </div>
          )}

          {/* Meta info */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 text-gray-500">
              <Clock className="w-4 h-4" />
              <span>{module.duration}</span>
            </div>
            <div className={`px-2 py-1 rounded-full text-xs ${
              module.difficulty === 'beginner'
                ? 'bg-green-500/20 text-green-400'
                : module.difficulty === 'intermediate'
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-red-500/20 text-red-400'
            }`}>
              {t(`quiz.difficulty.${module.difficulty}`)}
            </div>
            {progress?.quizScore !== undefined && progress.quizScore !== null && (
              <div className="flex items-center gap-1 text-cyan-400">
                <Trophy className="w-4 h-4" />
                <span>{progress.quizScore}%</span>
              </div>
            )}
          </div>

          {/* Prerequisites warning */}
          {isLocked && module.prerequisites.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-sm text-gray-500">
                🔒 {t('progress.completeFirst', 'Complete prerequisite modules first')}
              </p>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
