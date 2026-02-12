
import { motion } from 'framer-motion';
import { Lock, Trophy } from 'lucide-react';

interface AchievementBadgeProps {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: number;
}

/**
 * Achievement Badge Component
 * Displays an achievement with locked/unlocked state
 */
export default function AchievementBadge({
  icon,
  title,
  description,
  unlocked,
  unlockedAt
}: AchievementBadgeProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`relative p-6 rounded-2xl border-2 text-center transition-all ${
        unlocked
          ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/50'
          : 'bg-gray-800/30 border-gray-700 opacity-50'
      }`}
    >
      {/* Icon */}
      <div className={`w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center text-4xl ${
        unlocked
          ? 'bg-gradient-to-br from-yellow-500 to-orange-500'
          : 'bg-gray-700'
      }`}>
        {unlocked ? icon : <Lock className="w-10 h-10 text-gray-500" />}
      </div>

      {/* Title */}
      <h3 className={`text-lg font-bold mb-2 ${
        unlocked ? 'text-yellow-400' : 'text-gray-500'
      }`}>
        {unlocked && <Trophy className="w-4 h-4 inline mr-1" />}
        {title}
      </h3>

      {/* Description */}
      <p className="text-sm text-gray-400 mb-2">{description}</p>

      {/* Unlocked date */}
      {unlocked && unlockedAt && (
        <p className="text-xs text-gray-500">
          {formatDate(unlockedAt)}
        </p>
      )}

      {/* Glow effect for unlocked */}
      {unlocked && (
        <motion.div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 -z-10 blur-xl"
          animate={{
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />
      )}
    </motion.div>
  );
}
