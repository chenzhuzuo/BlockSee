import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Link2, ArrowRight, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useProgress } from '../hooks/useProgress';
import modulesConfig from '../data/modules.json';
import { ModuleConfig } from '../types/module';

// Type assertion for modules config
const typedModulesConfig = modulesConfig as {
  modules: ModuleConfig[];
  experiments?: ModuleConfig[];
};

export default function Home() {
  const { t } = useTranslation();
  const { getModuleProgress, getOverallProgress } = useProgress();
  const overallProgress = getOverallProgress();

  // Map icon strings to components - using Link2 for all icons
  const guides = typedModulesConfig.modules.map((module: ModuleConfig) => ({
    ...module,
    Icon: Link2
  } as ModuleConfig & { Icon: typeof Link2 }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-black">
      {/* Hero 区 */}
      <section className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
        {/* 背景动画 */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" />
          <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-5xl text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-3xl flex items-center justify-center"
          >
            <BookOpen className="w-12 h-12 text-white" />
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight">
            BlockSee
          </h1>

          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-white">
            {t('home.heroSubtitle')}
          </h2>

          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            从 Hash 数据指纹，到区块结构，再到链式连接
            <br />
            10 分钟掌握区块链核心机制
          </p>

          {/* Overall Progress */}
          {overallProgress.totalModules > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-8 p-4 bg-gray-800/50 backdrop-blur border border-cyan-500/30 rounded-xl max-w-md mx-auto"
            >
              <div className="text-sm text-gray-400 mb-2">{t('progress.totalProgress')}</div>
              <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${overallProgress.completionRate}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>{overallProgress.completedModules} {t('progress.completed')}</span>
                <span>{Math.round(overallProgress.completionRate)}%</span>
              </div>
            </motion.div>
          )}

          <div className="flex items-center justify-center gap-6 text-sm text-gray-500 mb-12">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              免费
            </span>
            <span>•</span>
            <span>无需注册</span>
            <span>•</span>
            <span>纯前端交互</span>
          </div>
        </motion.div>
      </section>

      {/* 指南列表 */}
      <section id="modules" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h3 className="text-3xl font-bold mb-4 text-white">核心概念</h3>
            <p className="text-gray-400">从基础到完整系统，循序渐进理解区块链</p>
          </motion.div>

          <div className="grid md:grid-cols-1 lg:grid-cols-1 gap-6">
            {guides.map((module: ModuleConfig, index: number) => {
              const moduleProgress = getModuleProgress(module.id);
              return (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={module.path} className="block group">
                    <div className="glass-card p-8 border-2 border-cyan-500/30 hover:border-opacity-60 transition-all duration-300 relative overflow-hidden">
                      {/* 背景渐变 */}
                      <div className={`absolute inset-0 bg-gradient-to-r ${module.color} opacity-0 group-hover:opacity-10 transition-opacity`} />

                      <div className="relative z-10">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-6">
                          <div className="flex items-center gap-6">
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br ${module.color} group-hover:scale-110 transition-transform`}>
                              {module.Icon ? <module.Icon className="w-8 h-8 text-white" /> : <Link2 className="w-8 h-8 text-white" />}
                            </div>
                            <div>
                              <h4 className="text-3xl font-bold text-white mb-2">
                                {module.title[t('quiz._locale') as 'zh' | 'en'] || module.title.en}
                              </h4>
                              <p className={`text-xl font-bold ${module.color.replace('from-', 'from-').split(' ')[0]}/20`}>
                                {module.description[t('quiz._locale') as 'zh' | 'en'] || module.description.en}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className={`w-8 h-8 text-gray-600 group-hover:text-cyan-400 group-hover:translate-x-2 transition-all`} />
                        </div>

                        {/* Progress Bar */}
                        {moduleProgress.isStarted && (
                          <div className="mb-4">
                            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                                style={{ width: `${moduleProgress.completion}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Meta Info */}
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2 text-gray-500">
                            <span>⏱️</span>
                            <span>{module.duration}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full ${
                              module.difficulty === 'beginner'
                                ? 'bg-green-500/20 text-green-400'
                                : module.difficulty === 'intermediate'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {t(`quiz.difficulty.${module.difficulty}`)}
                            </span>
                          </div>
                          {moduleProgress.quizScore !== null && (
                            <div className="flex items-center gap-2 text-cyan-400">
                              <span>🏆</span>
                              <span>{moduleProgress.quizScore}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 为什么选择 BlockSee */}
      <section className="py-20 px-4 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h3 className="text-3xl font-bold mb-12 text-white">为什么选择 BlockSee？</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="p-6">
                <div className="text-4xl mb-4">🎯</div>
                <h4 className="font-bold text-white mb-2">可视化交互</h4>
                <p className="text-sm text-gray-400">亲手操作，亲眼看到规则如何运行</p>
              </div>
              <div className="p-6">
                <div className="text-4xl mb-4">⚡</div>
                <h4 className="font-bold text-white mb-2">快速理解</h4>
                <p className="text-sm text-gray-400">10分钟掌握核心概念</p>
              </div>
              <div className="p-6">
                <div className="text-4xl mb-4">🔒</div>
                <h4 className="font-bold text-white mb-2">零门槛</h4>
                <p className="text-sm text-gray-400">无需技术背景，人人可学</p>
              </div>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-8">
              <h4 className="font-bold text-white mb-4">BlockSee 的学习方式</h4>
              <p className="text-gray-300 leading-relaxed mb-6">
                我们不教"投资建议"，而是让你通过交互实验，亲眼看到区块链与加密货币的规则如何运作。
                所有计算在前端完成，不连接真实区块链，不接钱包。
                <strong className="text-cyan-400"> 这是一个纯粹的学习环境。</strong>
              </p>
              <div className="flex flex-wrap gap-3 text-sm">
                <span className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/30 rounded-full text-cyan-400">
                  Hash 数据指纹
                </span>
                <span className="px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-400">
                  区块结构
                </span>
                <span className="px-4 py-2 bg-pink-500/20 border border-pink-500/30 rounded-full text-pink-400">
                  链式连接
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 深入学习 */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h3 className="text-3xl font-bold mb-8 text-white">想深入学习？</h3>
            <p className="text-gray-400 mb-8">
              完成基础概念学习后，可以继续探索更复杂的机制
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/experiments/hash-block" className="p-4 bg-gray-800/50 border border-white/10 rounded-lg hover:border-cyan-500/50 transition-colors">
                <div className="text-cyan-400 font-bold mb-1">多节点共识</div>
                <div className="text-sm text-gray-500">理解 PoW/PoS</div>
              </Link>
              <Link to="/experiments/amm" className="p-4 bg-gray-800/50 border border-white/10 rounded-lg hover:border-purple-500/50 transition-colors">
                <div className="text-purple-400 font-bold mb-1">DEX 定价</div>
                <div className="text-sm text-gray-500">AMM 机制</div>
              </Link>
              <Link to="/experiments/liquidation" className="p-4 bg-gray-800/50 border border-white/10 rounded-lg hover:border-pink-500/50 transition-colors">
                <div className="text-pink-400 font-bold mb-1">杠杆爆仓</div>
                <div className="text-sm text-gray-500">风险管理</div>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
