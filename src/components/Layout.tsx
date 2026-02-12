import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useProgressContext } from '../context/ProgressContext';
import LangSwitch from './LangSwitch';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const location = useLocation();

  // Safely get progress with default values
  let progress;
  try {
    const context = useProgressContext();
    progress = context?.progress || {
      startedModules: [],
      completedModules: [],
      totalStudyTime: 0,
      quizScores: {}
    };
  } catch (error) {
    // If useProgressContext fails (not in provider), use defaults
    progress = {
      startedModules: [],
      completedModules: [],
      totalStudyTime: 0,
      quizScores: {}
    };
  }

  // Calculate overall progress safely
  const totalStarted = progress.startedModules?.length || 0;
  const totalCompleted = progress.completedModules?.length || 0;
  const totalModules = Math.max(totalStarted, totalCompleted);
  const overallProgress = totalModules > 0 ? (totalCompleted / totalModules) * 100 : 0;

  // Show progress bar on all pages except home
  const showProgress = location.pathname !== '/';

  return (
    <div className="min-h-screen bg-brand-darker">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-brand-cyan to-brand-purple rounded-lg flex items-center justify-center text-xl font-bold group-hover:scale-110 transition-transform">
                B
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{t('app.title')}</h1>
                <p className="text-xs text-gray-400">{t('app.slogan')}</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-gray-300 hover:text-brand-cyan transition-colors">
                {t('nav.home')}
              </Link>
              <a href="#modules" className="text-gray-300 hover:text-brand-cyan transition-colors">
                {t('nav.modules')}
              </a>
            </nav>

            <div className="flex items-center gap-4">
              {/* Progress indicator */}
              {showProgress && totalModules > 0 && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-gray-800 rounded-full">
                  <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                      style={{ width: `${overallProgress}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400">{totalCompleted}/{totalModules}</span>
                </div>
              )}
              <LangSwitch />
            </div>
          </div>

          {/* Mobile progress bar */}
          {showProgress && totalModules > 0 && (
            <div className="sm:hidden mt-3">
              <div className="w-full h-1 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          <p>{t('app.description')}</p>
          <p className="mt-2">© 2025 BlockSee. Built for learning.</p>
        </div>
      </footer>
    </div>
  );
}
