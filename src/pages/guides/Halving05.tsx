import { useState } from 'react';
import { ArrowLeft, ArrowRight, TrendingDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '比特币真的是每4年减半一次吗？', concept: '减半周期真相' },
  { id: 1, question: '减半机制到底有什么用？', concept: '稀缺性原理' },
];

// 比特币历史减半数据（只保留实际发生的）
const HALVINGS = [
  { halving: 0, blockHeight: 0, reward: 50, date: '2009年1月' },
  { halving: 1, blockHeight: 210000, reward: 25, date: '2012年11月' },
  { halving: 2, blockHeight: 420000, reward: 12.5, date: '2016年7月' },
  { halving: 3, blockHeight: 630000, reward: 6.25, date: '2020年5月' },
  { halving: 4, blockHeight: 840000, reward: 3.125, date: '2024年4月' },
];

// 计算间隔时间（年+月）
const getInterval = (currentIndex: number): string => {
  if (currentIndex === 0) return '-';

  const dates = [
    new Date(2009, 0),    // 2009年1月
    new Date(2012, 10),   // 2012年11月
    new Date(2016, 6),    // 2016年7月
    new Date(2020, 4),    // 2020年5月
    new Date(2024, 3),    // 2024年4月
  ];

  if (currentIndex < dates.length) {
    const months = (dates[currentIndex].getFullYear() - dates[currentIndex - 1].getFullYear()) * 12 +
                   (dates[currentIndex].getMonth() - dates[currentIndex - 1].getMonth());
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    if (years > 0 && remainingMonths > 0) {
      return `${years}年${remainingMonths}个月`;
    } else if (years > 0) {
      return `${years}年`;
    } else {
      return `${remainingMonths}个月`;
    }
  }

  return '约4年';
};

export default function Halving05() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [summaryMode, setSummaryMode] = useState(false);

  // 动态解释
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return `比特币减半是按区块数量计算的：每 210,000 个区块减半一次。虽然平均约4年，但实际间隔时间在3年8个月到4年之间波动。这是保证比特币固定发行节奏的核心机制。`;

      case 1:
        return `减半机制确保比特币总量永远不会超过 2100 万枚。通过每 210,000 个区块奖励减半，新币发行速度呈指数下降。这种设计让比特币成为数字黄金——稀缺且抗通胀。`;

      default:
        return '';
    }
  }

  // 生成认知闭环总结
  function generateSummary() {
    return {
      mainConcept: '减半 = 每210,000个区块，不是每4年',
      observations: [
        '比特币按区块数量减半（210,000个区块）',
        '平均约4年，但实际时间因算力变化而不同',
        '保证了固定的发行节奏和稀缺性'
      ],
      keyInsight: '减半机制是按区块数量触发的，不依赖时间。这确保了比特币的发行节奏完全由网络算力决定，与人类的时间概念无关。',
      application: '总量上限2100万枚 → 稀缺性 → 数字黄金 → 抗通胀资产'
    };
  }

  function nextStep() {
    if (currentStep < STEPS.length - 1) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
    } else {
      setSummaryMode(true);
    }
  }

  function prevStep() {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  }

  if (summaryMode) {
    generateSummary();
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-yellow-900/20 to-black flex flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center">
              <TrendingDown className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚理解了比特币的减半机制</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>比特币每4年减半一次</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>减半是按日历时间固定的</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400">•</span>
                  <span>你看到了比特币的历史减半数据</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400">•</span>
                  <span>每次减半都是在特定的区块高度触发（210,000的倍数）</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400">•</span>
                  <span>虽然平均约4年，但实际时间会因算力变化而不同</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white">减半机制是按区块数量触发，不依赖时间</p>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-green-500/20">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-yellow-400 mb-2">210,000</div>
                    <div className="text-sm text-gray-400">个区块 = 1次减半</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-green-500/20">
                    <div className="text-green-400 text-sm font-bold mb-1">⏱️ 平均时间</div>
                    <div className="text-gray-400 text-xs">约4年（基于10分钟/块）</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-green-500/20">
                    <div className="text-green-400 text-sm font-bold mb-1">📊 实际时间</div>
                    <div className="text-gray-400 text-xs">因算力变化而波动</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-yellow-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p>减半机制的<strong>三个关键作用</strong>：</p>
                <div className="space-y-2 mt-3">
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl">💎</span>
                    <div className="text-white text-sm">总量上限2100万，确保稀缺性</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl">📉</span>
                    <div className="text-white text-sm">新币发行递减，抗通胀</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl">⛏️</span>
                    <div className="text-white text-sm">供需关系驱动，价值支撑</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="py-8 border-t border-white/10">
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => { setSummaryMode(false); setCurrentStep(0); }}
                className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重新探索
              </button>
              <Link
                to="/keys-06"
                className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                继续学习
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const step = STEPS[currentStep];
  const explanation = getDynamicExplanation();

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-yellow-900/20 to-black flex flex-col overflow-hidden">
      {/* 问题栏 */}
      <div className="flex-shrink-0 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* 概念标签 */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm text-yellow-400 font-medium">→ {step.concept}</span>
        </div>
      </div>

      {/* 演示区 */}
      <div className="flex-1 flex items-center justify-center px-6 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            initial={{ x: direction > 0 ? '100%' : '-50%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? '-50%' : '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-6xl"
          >
            {/* 步骤 0: 减半历史 */}
            {currentStep === 0 && (
              <div className="space-y-4">
                {/* 减半历史表格 */}
                <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-4">
                  <h3 className="text-lg font-bold text-white mb-3">📜 减半历史数据</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="text-left py-2 px-3 text-gray-400 font-medium">第N次</th>
                          <th className="text-left py-2 px-3 text-gray-400 font-medium">区块高度</th>
                          <th className="text-left py-2 px-3 text-gray-400 font-medium">奖励</th>
                          <th className="text-left py-2 px-3 text-gray-400 font-medium">时间</th>
                          <th className="text-left py-2 px-3 text-gray-400 font-medium">间隔</th>
                        </tr>
                      </thead>
                      <tbody>
                        {HALVINGS.map((halving, index) => {
                          const interval = getInterval(index);

                          return (
                            <tr
                              key={halving.halving}
                              className="border-b border-gray-700/50"
                            >
                              <td className="py-2 px-3">
                                <span className="font-bold text-white">第{halving.halving}次</span>
                              </td>
                              <td className="py-2 px-3 text-white font-mono text-xs">#{halving.blockHeight.toLocaleString()}</td>
                              <td className="py-2 px-3">
                                <span className={`font-bold text-sm ${halving.reward >= 10 ? 'text-green-400' : halving.reward >= 1 ? 'text-yellow-400' : 'text-orange-400'}`}>
                                  {halving.reward} BTC
                                </span>
                              </td>
                              <td className="py-2 px-3 text-gray-300 text-xs">{halving.date}</td>
                              <td className="py-2 px-3 text-gray-400 text-xs">{interval}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 减半周期与什么有关 */}
                <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4">
                  <h3 className="text-lg font-bold text-white mb-3">⏱️ 什么影响减半周期？</h3>
                  <div className="space-y-3 text-gray-300">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                        <div className="text-orange-400 text-xl mb-1">⛏️</div>
                        <div className="text-white font-bold text-sm mb-1">区块生成速度</div>
                        <div className="text-xs text-gray-400">
                          平均每10分钟生成1个区块，实际速度会波动
                        </div>
                      </div>
                      <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                        <div className="text-green-400 text-xl mb-1">💻</div>
                        <div className="text-white font-bold text-sm mb-1">全网算力</div>
                        <div className="text-xs text-gray-400">
                          算力越强 → 出块越快，难度调整维持10分钟/块
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <h4 className="text-white font-bold text-sm mb-2">计算公式：</h4>
                      <div className="text-center py-2">
                        <div className="text-base text-yellow-400 font-mono mb-1">
                          210,000个区块 ÷ 10分钟/块 = 1,440天
                        </div>
                        <div className="text-gray-400 text-xs">
                          ≈ <span className="text-white font-bold">3年11个月</span>（理想情况）
                        </div>
                      </div>
                      <div className="mt-2 p-2 bg-red-500/10 rounded-lg border border-red-500/30">
                        <p className="text-red-300 text-xs">
                          ⚠️ 但实际上：区块生成速度并非严格的10分钟！
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          受算力变化、难度调整等因素影响，实际间隔在<strong className="text-orange-400">3年8个月到4年</strong>之间
                        </p>
                      </div>
                    </div>

                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                      <h4 className="text-blue-400 font-bold text-sm mb-2">💡 关键理解</h4>
                      <ul className="space-y-1 text-xs">
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-400">•</span>
                          <span><strong className="text-white">减半时间不确定</strong>：无法精确预测哪一天减半</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-400">•</span>
                          <span><strong className="text-white">减半次数确定</strong>：一定是210,000个区块后减半</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-400">•</span>
                          <span><strong className="text-white">这是特性，不是bug</strong>：确保发行节奏只受网络算力影响</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 步骤 1: 减半机制的意义 */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">💎 减半机制的作用</h3>
                  <div className="space-y-4 text-gray-300">
                    <p>
                      比特币的设计目标是成为<strong className="text-yellow-400">数字黄金</strong>——一种稀缺、抗通胀的价值存储工具。
                    </p>
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <h4 className="text-white font-bold mb-3">黄金的稀缺性来自于：</h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-400">•</span>
                          <span>地球上黄金总量有限</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-400">•</span>
                          <span>新黄金开采速度逐年递减</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-400">•</span>
                          <span>无法随意增发</span>
                        </li>
                      </ul>
                    </div>
                    <p>
                      比特币通过减半机制<strong className="text-green-400">完美复刻了黄金的稀缺特性</strong>，甚至更加严格：
                    </p>
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <h4 className="text-white font-bold mb-3">比特币的稀缺性来自于：</h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                          <span className="text-green-400">•</span>
                          <span>总量上限锁定为2100万枚（算法层面保证）</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-400">•</span>
                          <span>新币发行速度按固定指数递减</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-400">•</span>
                          <span>任何人都可以验证代码，无法篡改</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-yellow-400 mb-4">💡 关键理解</h3>
                  <div className="text-gray-300 space-y-3">
                    <p>
                      <strong className="text-white">按区块减半，而不是按时间减半，非常重要：</strong>
                    </p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400">1.</span>
                        <span><strong className="text-white">与算力无关</strong>：无论全网算力如何增长，每210,000个区块必定减半</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400">2.</span>
                        <span><strong className="text-white">可预测的发行</strong>：所有人都能精确计算未来任何时间的比特币发行量</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-400">3.</span>
                        <span><strong className="text-white">抗通胀</strong>：增发速度递减，长期来看对通胀形成对冲</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-orange-400 mb-3">📊 发行曲线</h3>
                  <div className="text-gray-300">
                    <p className="text-sm mb-4">比特币的发行呈现指数衰减：</p>
                    <div className="space-y-2">
                      {HALVINGS.slice(0, 6).map((halving, index) => {
                        const totalMined = 50 * 210000 * (1 - Math.pow(0.5, index + 1)) / (1 - 0.5);
                        const percentage = ((totalMined / 21000000) * 100).toFixed(1);
                        return (
                          <div key={halving.halving} className="flex items-center gap-3">
                            <div className="w-24 text-xs text-gray-500">第{halving.halving}次</div>
                            <div className="flex-1 bg-gray-900 rounded-full h-6 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-yellow-500 to-orange-500 h-6 flex items-center justify-end pr-2"
                                                                style={{ width: `${percentage}%` }}
                              >
                                <span className="text-xs font-bold text-white">{percentage}%</span>
                              </div>
                            </div>
                            <div className="w-20 text-xs text-gray-400 text-right">{halving.reward} BTC/块</div>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-xs text-gray-500 mt-3 text-center">
                      预计2140年左右，99%以上的比特币已被挖出
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 动态解释 */}
      <div className="flex-shrink-0 px-6 py-3 border-t border-white/10">
        <div className="max-w-4xl mx-auto">
          <motion.p
            key={`explanation-${currentStep}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-gray-300"
          >
            {explanation}
          </motion.p>
        </div>
      </div>

      {/* 导航 */}
      <div className="flex-shrink-0 border-t border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/mining-04" className="flex items-center text-gray-400 hover:text-yellow-400 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            BlockSee
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              上一步
            </button>

            <div className="flex gap-1">
              {STEPS.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentStep ? 'bg-gradient-to-r from-yellow-500 to-orange-500 w-6' :
                    index < currentStep ? 'bg-yellow-500' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            减半机制 (05/06)
          </div>
        </div>
      </div>
    </div>
  );
}
