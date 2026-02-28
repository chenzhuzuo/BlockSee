import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Network } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgressContext } from '../../context/ProgressContext';

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '什么是分叉？', concept: '分叉的定义与原理' },
  { id: 1, question: '为什么会发生分叉？', concept: '分叉的触发因素' },
];

export default function Fork08() {
  const { markModuleStarted } = useProgressContext();
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [summaryMode, setSummaryMode] = useState(false);
  const [forkType, setForkType] = useState<'soft' | 'hard' | null>(null);

  // Mark module as started on mount
  useEffect(() => {
    markModuleStarted('fork-08');
  }, [markModuleStarted]);

  // Dynamic explanation based on current step
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return `分叉是指区块链在演化过程中出现的链分裂现象。当社区对协议的修改产生分歧时，可能导致原本唯一的区块链分裂成两条或多条独立的链，每条链遵循不同的共识规则。比特币历史上最著名的分叉包括比特币现金（BCH）硬分叉和 SegWit2x（SW）软分叉。`;

      case 1:
        return `分叉的主要触发因素包括：协议升级（不兼容的修改）、安全漏洞修复（紧急补丁）、社区治理分歧（发展路径不同意见）、以及网络问题（延迟或同步问题导致的临时分叉）。去中心化网络的演化必然伴随着分叉风险。`;

      default:
        return '';
    }
  }

  // Handle quiz completion
  // const handleQuizComplete = (passed: boolean, score: number) => {
  //   saveQuizScore('fork-08', score);
  //   if (passed) {
  //     markModuleCompleted('fork-08');
  //   }
  // };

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
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-black flex flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center">
              <Network className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚理解了区块链的分叉机制</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>分叉就是区块链"出错"或"失败"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>分叉后一定会"优胜劣汰"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>分叉会导致"混乱"和"不稳定"</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-400">•</span>
                  <span>你看到了分叉的可视化演示——一条链分裂成两条</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400">•</span>
                  <span>理解了硬分叉（不兼容）和软分叉（向后兼容）的区别</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400">•</span>
                  <span>学习了分叉的触发因素和影响</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white mb-2">分叉是区块链演化的自然现象</p>
                <p className="text-sm text-gray-400">• <strong>去中心化</strong>：不同社区可以独立发展自己的版本</p>
                <p className="text-sm text-gray-400">• <strong>技术路线</strong>：硬分叉（不兼容）vs 软分叉（向后兼容）</p>
                <p className="text-sm text-gray-400">• <strong>市场选择</strong>：社区和矿工决定支持哪条链</p>
                <p className="text-sm text-gray-400">• <strong>治理机制</strong>：没有中央权威，由共识决定</p>
                <p style={{ marginTop: 15 }}>分叉体现了区块链的去中心化和社区自治，但也带来了网络分裂、算力分散和市场波动的风险。</p>
              </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-blue-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-base font-medium text-white mb-1">开放的去中心化网络需要包容不同的发展路径：</p>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>分叉是技术进步和社区治理的体现</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>不同的链可以服务于不同的用例和需求</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>最终市场会决定哪条链获得更多认可</span>
                  </li>
                </ul>
                <p style={{ marginTop: 15 }}>理解分叉有助于你更好地评估区块链升级和社区决策的影响。</p>
              </div>
            </div>
          </div>

          <div className="py-8 border-t border-white/10">
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => { setSummaryMode(false); setCurrentStep(0); setForkType(null); }}
                className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重新探索
              </button>
              <Link
                to="/"
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                完成所有教程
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
    <div className="h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-black flex flex-col overflow-hidden">
      {/* Question bar */}
      <div className="flex-shrink-0 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* Concept label */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm text-blue-400 font-medium">→ {step.concept}</span>
        </div>
      </div>

      {/* Demo area */}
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
            {/* Step 0: Fork Definition & Visualization */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <div className="bg-gray-800/50 backdrop-blur border border-white/10 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">📋 分叉的可视化演示</h3>
                  <p className="text-gray-300 text-sm mb-4">点击下方按钮体验不同类型的分叉：</p>

                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <button
                      onClick={() => setForkType('soft')}
                      className={`p-4 bg-white border-2 rounded-xl transition-all ${
                        forkType === 'soft'
                          ? 'border-green-500 bg-green-50 shadow-lg shadow-green-500/20'
                          : 'border-gray-700 hover:bg-gray-600'
                      }`}
                    >
                      <div className="text-2xl mb-2">🌱 软分叉</div>
                      <div className="text-sm text-gray-600">向后兼容</div>
                      <div className="text-xs text-gray-500">可共存两条链</div>
                    </button>

                    <button
                      onClick={() => setForkType('hard')}
                      className={`p-4 bg-white border-2 rounded-xl transition-all ${
                        forkType === 'hard'
                          ? 'border-red-500 bg-red-50 shadow-lg shadow-red-500/20'
                          : 'border-gray-700 hover:bg-gray-600'
                      }`}
                    >
                      <div className="text-2xl mb-2">⛏ 硬分叉</div>
                      <div className="text-sm text-gray-600">不兼容旧版</div>
                      <div className="text-xs text-gray-500">永久分裂</div>
                    </button>
                  </div>

                  <div className="mt-6 p-4 bg-white/10 border border-blue-500/30 rounded-xl">
                    {forkType === 'soft' && (
                      <>
                        <p className="text-gray-700 text-sm mb-2"><strong>当前展示：</strong>软分叉（SegWit2x）</p>
                        <p className="text-xs">• 新功能与旧版兼容</p>
                        <p className="text-xs">• 两条链可共存</p>
                        <p className="text-xs">• 最终通过社区共识决定主链</p>
                      </>
                    )}
                    {forkType === 'hard' && (
                      <>
                        <p className="text-gray-700 text-sm mb-2"><strong>当前展示：</strong>硬分叉（BCH Cash）</p>
                        <p className="text-xs">• 协议升级不兼容</p>
                        <p className="text-xs">• 原链永久分裂</p>
                        <p className="text-xs">• 社区必须选边</p>
                      </>
                    )}
                    {!forkType && (
                      <p className="text-gray-700 text-sm">点击按钮查看分叉演示...</p>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="text-gray-700 text-sm">
                        <div>原始链</div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full"></div>
                          <div>→</div>
                        </div>
                      </div>
                      <div className="text-gray-500 text-xs mt-2">→</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`text-gray-700 text-sm ${forkType === 'soft' ? 'text-green-600' : forkType === 'hard' ? 'text-red-600' : ''}`}>
                      <div>
                        {forkType === 'soft' ? '链A（兼容）+ 链B（新）' :
                         forkType === 'hard' ? '链A（原）+ 链B（新）' :
                         '链A + 链B'}
                      </div>
                    </div>
                    <div className="text-gray-500 text-xs mt-2">→</div>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                  <h4 className="text-lg font-bold text-blue-400 mb-3">💡 关键理解</h4>
                  <ul className="space-y-2 text-gray-300">
                    <li className="text-sm"><strong className="text-blue-400">•</strong> <span className="text-gray-700">分叉是区块链<span className="highlight">演化分歧</span>，不是"错误"</span></li>
                    <li className="text-sm"><strong className="text-blue-400">•</strong> <span className="text-gray-700">硬分叉</span>：协议升级，永久分裂</li>
                    <li className="text-sm"><strong className="text-blue-400">•</strong> <span className="text-gray-700">软分叉</span>：功能改进，可能合并</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Step 1: Fork Types & Triggers */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="bg-gray-800/50 backdrop-blur border border-white/10 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">🔍 分叉的类型</h3>

                  <div className="space-y-4 text-gray-300">
                    <div className="mb-4">
                      <h4 className="text-lg font-bold text-blue-400 mb-2">硬分叉</h4>
                      <p className="text-gray-300 text-sm mb-2">Bitcoin Cash (BCH)</p>
                      <p className="text-xs text-gray-500">• 2017年，区块大小扩容</p>
                      <p className="text-xs text-gray-500">• 不兼容旧协议</p>
                      <p className="text-sm text-blue-400">• 结果：永久分裂，BCH链和BTC链</p>
                    </div>

                    <div className="mb-4">
                      <h4 className="text-lg font-bold text-cyan-400 mb-2">软分叉</h4>
                      <p className="text-gray-300 text-sm mb-2">SegWit2x (SW)</p>
                      <p className="text-xs text-gray-500">• 2017年，优化性能</p>
                      <p className="text-xs text-gray-500">• 向后兼容旧协议</p>
                      <p className="text-sm text-blue-400">• 结果：两条链共存，SW成主链</p>
                    </div>

                    <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                      <h4 className="text-lg font-bold text-blue-400 mb-3">⚠️ 分叉触发因素</h4>
                      <ul className="space-y-2 text-gray-300">
                        <li className="text-sm"><strong className="text-cyan-400">•</strong> 协议升级</li>
                        <li className="text-sm"><strong className="text-cyan-400">•</strong> 安全修复</li>
                        <li className="text-sm"><strong className="text-cyan-400">•</strong> 社区治理分歧</li>
                        <li className="text-sm"><strong className="text-cyan-400">•</strong> 网络问题</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dynamic explanation */}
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

      {/* Navigation */}
      <div className="flex-shrink-0 border-t border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/bitcoin-07" className="flex items-center text-gray-400 hover:text-blue-400 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            比特币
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
                    index === currentStep
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 w-6'
                      : index < currentStep
                      ? 'bg-blue-500'
                      : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            分叉 (08/08)
          </div>
        </div>
      </div>
    </div>
  );
}
