
import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number; // 0-100
  color?: 'cyan' | 'purple' | 'pink' | 'green';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
}

/**
 * Progress Bar Component
 * Displays a visual progress bar with percentage
 */
export default function ProgressBar({
  progress,
  color = 'cyan',
  size = 'md',
  showLabel = true,
  label
}: ProgressBarProps) {
  const colorClasses = {
    cyan: 'from-cyan-500 to-blue-500',
    purple: 'from-purple-500 to-pink-500',
    pink: 'from-pink-500 to-red-500',
    green: 'from-green-500 to-emerald-500'
  };

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  return (
    <div className="w-full">
      {label && showLabel && (
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-400">{label}</span>
          <span className="text-white font-medium">{Math.round(progress)}%</span>
        </div>
      )}
      <div className={`w-full ${sizeClasses[size]} bg-gray-700 rounded-full overflow-hidden`}>
        <motion.div
          className={`h-full bg-gradient-to-r ${colorClasses[color]}`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
