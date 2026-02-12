import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Twitter, Link2, Download, QrCode, X } from 'lucide-react';
import { generateShareText, shareToTwitter, shareToWeibo, copyToClipboard, getBaseUrl } from '../../utils/share';

interface ShareCardProps {
  type: 'achievement' | 'completion' | 'quiz';
  data: {
    moduleTitle: string;
    score?: number;
    achievement?: string;
    timeSpent?: number;
  };
  onClose?: () => void;
}

/**
 * Share Card Component
 * Generates and displays shareable content with social media options
 */
export default function ShareCard({ type, data, onClose }: ShareCardProps) {
  const { t, i18n } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const locale = (i18n.language === 'zh' ? 'zh' : 'en') as 'zh' | 'en';
  const shareText = generateShareText(data, locale);
  const shareUrl = `${getBaseUrl()}/${type === 'quiz' ? 'quiz' : 'module'}`;

  const handleTwitterShare = () => {
    shareToTwitter(shareText, shareUrl);
  };

  const handleWeiboShare = () => {
    shareToWeibo(shareText, shareUrl);
  };

  const handleCopyLink = async () => {
    const success = await copyToClipboard(`${shareText}\n\n${shareUrl}`);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadImage = async () => {
    if (cardRef.current) {
      const { downloadElementAsImage } = await import('../../utils/share');
      await downloadElementAsImage(cardRef.current, `blocksee-${type}-${Date.now()}.png`);
    }
  };

  const getGradientForType = () => {
    switch (type) {
      case 'achievement':
        return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30';
      case 'completion':
        return 'from-green-500/20 to-emerald-500/20 border-green-500/30';
      case 'quiz':
        return 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30';
      default:
        return 'from-purple-500/20 to-pink-500/20 border-purple-500/30';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        ref={cardRef}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg bg-gradient-to-br ${getGradientForType()} border-2 rounded-2xl overflow-hidden`}
      >
        {/* Header */}
        <div className="bg-gray-900/80 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">{t('share.title')}</h2>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          )}
        </div>

        {/* Card Preview */}
        <div className="p-6">
          <div className="bg-gray-900/90 rounded-xl p-6 mb-6">
            {/* Icon */}
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center bg-gradient-to-br from-cyan-400 to-purple-500">
              {type === 'achievement' && <span className="text-3xl">🏆</span>}
              {type === 'completion' && <span className="text-3xl">✅</span>}
              {type === 'quiz' && <span className="text-3xl">🎯</span>}
            </div>

            {/* Content */}
            <div className="text-center space-y-3">
              {type === 'achievement' && data.achievement && (
                <>
                  <h3 className="text-xl font-bold text-yellow-400">
                    {data.achievement}
                  </h3>
                  <p className="text-gray-300">{data.moduleTitle}</p>
                </>
              )}

              {type === 'completion' && (
                <>
                  <h3 className="text-xl font-bold text-green-400">
                    {t('share.completed', 'Completed')}
                  </h3>
                  <p className="text-2xl font-bold text-white">{data.moduleTitle}</p>
                  {data.timeSpent && (
                    <p className="text-sm text-gray-400">
                      {Math.floor(data.timeSpent / 60)}{t('share.minutes', 'min')}
                    </p>
                  )}
                </>
              )}

              {type === 'quiz' && data.score !== undefined && (
                <>
                  <h3 className="text-xl font-bold text-cyan-400">
                    {t('share.quizScore', 'Quiz Score')}
                  </h3>
                  <p className="text-4xl font-bold text-white">{data.score}%</p>
                  <p className="text-gray-300">{data.moduleTitle}</p>
                </>
              )}

              <div className="pt-4 border-t border-gray-700">
                <p className="text-sm text-gray-500">BlockSee - {t('app.slogan')}</p>
              </div>
            </div>
          </div>

          {/* Share Options */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleTwitterShare}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              <Twitter className="w-5 h-5 text-cyan-400" />
              <span>Twitter</span>
            </button>

            <button
              onClick={handleWeiboShare}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              <span className="text-xl">📱</span>
              <span>{t('share.weibo', 'Weibo')}</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              <Link2 className="w-5 h-5 text-purple-400" />
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-green-400"
                  >
                    {t('share.copied', 'Copied!')}
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {t('share.copyLink', 'Copy Link')}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              onClick={() => setShowQRCode(!showQRCode)}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              <QrCode className="w-5 h-5 text-pink-400" />
              <span>QR Code</span>
            </button>
          </div>

          {/* QR Code Display */}
          <AnimatePresence>
            {showQRCode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 bg-white p-4 rounded-lg flex items-center justify-center"
              >
                {/* QR code would be generated here using qrcode library */}
                <div className="text-gray-900 text-center">
                  <QrCode className="w-32 h-32 mx-auto" />
                  <p className="text-sm mt-2">{shareUrl}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Download Button */}
          <button
            onClick={handleDownloadImage}
            className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:opacity-90 text-white rounded-lg transition-opacity"
          >
            <Download className="w-5 h-5" />
            <span>{t('share.downloadImage', 'Download Image')}</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
