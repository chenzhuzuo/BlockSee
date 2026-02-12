import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useProgress } from '../../hooks/useProgress';
import { sha256, compareHashes } from '../../utils/hash';
import Quiz from '../../components/Quiz/Quiz';
import { ModuleQuiz } from '../../types/quiz';
import quizzesConfig from '../../data/quizzes.json';

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '为什么文件能被唯一识别？', concept: 'Hash 的作用' },
  { id: 1, question: '如果改一个字，会发生什么？', concept: 'Hash 的特性' },
  { id: 2, question: '为什么无法从 Hash 反推原文？', concept: 'Hash 的不可逆性' },
];

export default function Hash01() {
  const { t } = useTranslation();
  const { markModuleStarted, markModuleCompleted, saveQuizScore } = useProgress();
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [input, setInput] = useState('hello blockchain');
  const [hash, setHash] = useState('');
  const [prevHash, setPrevHash] = useState('');
  const [changedIndices, setChangedIndices] = useState<number[]>([]);
  const [interactionHistory, setInteractionHistory] = useState<string[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  // Mark module as started on mount
  useEffect(() => {
    markModuleStarted('hash-01');
  }, [markModuleStarted]);

  // Hash calculation using utility function
  useEffect(() => {
    const calculate = async () => {
      try {
        console.log('Starting hash calculation for:', input);
        console.log('crypto.subtle available:', typeof crypto !== 'undefined' && crypto.subtle);

        if (typeof crypto === 'undefined' || !crypto.subtle) {
          console.error('crypto.subtle is not available in this context');
          setHash('ERROR: crypto.subtle 不可用，请使用 localhost 或 HTTPS');
          return;
        }

        const newHash = await sha256(input);
        console.log('Hash calculated:', newHash);
        if (prevHash && newHash !== prevHash) {
          const indices = compareHashes(prevHash, newHash);
          setChangedIndices(indices);
          if (indices.length > 0 && currentStep === 1) {
            setInteractionHistory(prev => [...prev, `修改了输入内容，${indices.length}个字符变化`]);
          }
        }
        setPrevHash(newHash);
        setHash(newHash);
      } catch (error) {
        console.error('Hash calculation failed:', error);
        setHash('ERROR: Hash 计算失败');
      }
    };
    calculate();
  }, [input, currentStep, prevHash]);

  // Dynamic explanation generation
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return '在数字世界里，我们需要一种方法来唯一识别任何数据。Hash 就是这个方法——它把任意长度的数据转换成固定长度的"指纹"。试着修改上面的文字...';

      case 1:
        if (changedIndices.length > 0) {
          const percentage = ((changedIndices.length / 64) * 100).toFixed(0);
          return `看到了吗？你只改了一点，但 ${percentage}% 的 Hash 字符都变了！这就是"雪崩效应"——输入的微小变化会导致输出的完全不同。`;
        }
        return '试着修改上面的输入内容，哪怕只改一个字...';

      case 2:
        return 'Hash 就像碎纸机——只能碎不能还原。你无法从这堆 Hash 值反推出原始输入是什么。这就是"单向不可逆"特性，让 Hash 成为验证而非加密。';

      default:
        return '';
    }
  }

  // Handle quiz completion
  const handleQuizComplete = (passed: boolean, score: number) => {
    saveQuizScore('hash-01', score);
    if (passed) {
      markModuleCompleted('hash-01');
    }
  };

  function nextStep() {
    if (currentStep < STEPS.length - 1) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
    } else {
      setShowSummary(true);
    }
  }

  function prevStep() {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  }

  // Show quiz view
  if (showQuiz) {
    const quizData = quizzesConfig.quizzes['hash-01'] as ModuleQuiz;
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl">
          <button
            onClick={() => setShowQuiz(false)}
            className="mb-6 flex items-center text-gray-400 hover:text-cyan-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('quiz.back', '返回学习')}
          </button>
          <Quiz
            quiz={quizData}
            onComplete={handleQuizComplete}
            onRetry={() => setShowQuiz(false)}
          />
        </div>
      </div>
    );
  }

  // Show summary view
  if (showSummary) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚探索了 Hash 的核心机制</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>Hash 只是把内容"加密"了一下</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>改一点点内容，结果应该也差不多</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>你只改了一个字符</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>但整个 Hash 完全改变</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>而且没有任何办法从 Hash 反推出原内容</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white">Hash 是数据的唯一数字指纹</p>
                <p className="text-sm text-gray-400">它具备三个关键特性：</p>
                <div className="grid grid-cols-3 gap-3 mt-3">
                  <div className="bg-gray-900/50 rounded-lg p-3 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold mb-1">固定长度</div>
                    <div className="text-gray-400 text-xs">无论输入多长，输出总是64位</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold mb-1">雪崩效应</div>
                    <div className="text-gray-400 text-xs">微小变化→结果全变</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold mb-1">单向不可逆</div>
                    <div className="text-gray-400 text-xs">无法从Hash反推原文</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-cyan-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p>正是这种"指纹级别的确定性"</p>
                <p>让区块链能够发现任何数据被篡改</p>
                <div className="bg-gray-900/50 rounded-lg p-3 mt-3 border border-gray-700">
                  <p className="text-sm text-cyan-400">但问题是：</p>
                  <p className="text-white text-sm font-medium">如果每条数据都有指纹，为什么还需要区块？</p>
                </div>
              </div>
            </div>
          </div>

          <div className="py-8 border-t border-white/10">
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => { setShowSummary(false); setCurrentStep(0); }}
                className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重新探索
              </button>
              <Link
                to="/block-02"
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                继续学习：区块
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
    <div className="h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex flex-col overflow-hidden">
      {/* Question bar */}
      <div className="flex-shrink-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* Concept label */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-6xl mx-auto">
          <span className="text-sm text-cyan-400 font-medium">→ {step.concept}</span>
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
            className="w-full max-w-4xl"
          >
            {/* Step 0: Hash introduction */}
            {currentStep === 0 && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-gray-800/50 backdrop-blur border border-cyan-500/30 rounded-2xl p-6 mb-4">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl">🔤</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">Hash 是数据的唯一指纹</h3>
                      <p className="text-gray-400 text-sm">无论输入多长，输出总是固定长度</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 mb-1">输入任意数据</label>
                      <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full h-20 bg-transparent border-0 text-white resize-none focus:outline-none font-mono text-sm"
                        placeholder="在这里输入文字..."
                      />
                      <div className="flex items-center justify-between text-xs text-gray-500 mt-2 pt-2 border-t border-gray-800">
                        <span>{input.length} 字符</span>
                        <span>{new Blob([input]).size} 字节</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-center py-1">
                      <div className="text-xl text-cyan-400">↓ Hash ↓</div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 mb-1">SHA-256 Hash 输出 (64字符)</label>
                      <div className="font-mono text-sm break-all leading-relaxed">
                        <AnimatePresence mode="popLayout">
                          {hash ? (
                            hash.split('').map((char, i) => (
                              <motion.span
                                key={i}
                                initial={false}
                                animate={{ color: '#a855f7' }}
                                className="inline-block"
                              >
                                {char}
                              </motion.span>
                            ))
                          ) : (
                            <span className="text-gray-500">计算中...</span>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-2 text-center">
                        <div className="text-xl mb-1">📏</div>
                        <div className="text-xs text-cyan-400 font-bold">固定输出</div>
                        <div className="text-xs text-gray-500">总是64字符</div>
                      </div>
                      <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-2 text-center">
                        <div className="text-xl mb-1">⚡</div>
                        <div className="text-xs text-purple-400 font-bold">雪崩效应</div>
                        <div className="text-xs text-gray-500">微变全变</div>
                      </div>
                      <div className="bg-pink-500/10 border border-pink-500/30 rounded-lg p-2 text-center">
                        <div className="text-xl mb-1">🔒</div>
                        <div className="text-xs text-pink-400 font-bold">单向不可逆</div>
                        <div className="text-xs text-gray-500">无法反推</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Avalanche effect */}
            {currentStep === 1 && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-gray-800/50 backdrop-blur border border-purple-500/30 rounded-2xl p-6 mb-4">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl">⚡</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">Hash 的雪崩效应</h3>
                      <p className="text-gray-400 text-sm">微小的输入变化会导致输出完全不同</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 mb-1">修改下面的输入，试着只改一个字</label>
                      <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full h-16 bg-transparent border-0 text-white resize-none focus:outline-none font-mono text-sm"
                      />
                    </div>

                    <div className="flex items-center justify-center py-1">
                      <div className="text-xl text-purple-400">↓ Hash ↓</div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 mb-1">Hash 输出</label>
                      <div className="font-mono text-sm break-all leading-relaxed">
                        <AnimatePresence mode="popLayout">
                          {hash ? (
                            hash.split('').map((char, i) => (
                              <motion.span
                                key={i}
                                initial={false}
                                animate={{
                                  color: changedIndices.includes(i) ? '#ef4444' : '#a855f7',
                                  scale: changedIndices.includes(i) ? [1, 1.4, 1] : 1
                                }}
                                transition={{ duration: 0.2 }}
                                className="inline-block"
                              >
                                {char}
                              </motion.span>
                            ))
                          ) : (
                            <span className="text-gray-500">计算中...</span>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {changedIndices.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/10 border border-red-500/30 rounded-lg p-3"
                      >
                        <p className="text-xs text-red-400 text-center">
                          💥 {changedIndices.length}/64 字符已改变 ({((changedIndices.length / 64) * 100).toFixed(0)}%)
                        </p>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: One-way irreversible */}
            {currentStep === 2 && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-gray-800/50 backdrop-blur border border-purple-500/30 rounded-2xl p-6 mb-4">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl">🔐</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">Hash 是单向的</h3>
                      <p className="text-gray-400 text-sm">就像碎纸机，只能碎，不能还原</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 mb-1">你的输入</label>
                      <div className="text-white font-mono text-sm">{input}</div>
                    </div>

                    <div className="flex items-center justify-center py-1">
                      <div className="text-xl text-purple-400">↓ Hash ↓</div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 mb-1">Hash 输出</label>
                      <div className="text-purple-400 font-mono text-sm break-all">{hash || '计算中...'}</div>
                    </div>

                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                      <p className="text-xs text-red-400 text-center">
                        ✗ 从 Hash 无法反推出原始输入（单向不可逆）
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-800/50 border border-white/10 rounded-xl p-4">
                  <p className="text-gray-300 text-sm leading-relaxed">
                    <strong className="text-purple-400">Hash ≠ 加密</strong>，加密是可以解密的，但 Hash 是单向的。这就是为什么 Hash 只能用于验证"这个数据是否是这个"，而不能用来还原数据。
                  </p>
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
            key={`explanation-${currentStep}-${interactionHistory.length}`}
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
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center text-gray-400 hover:text-cyan-400 transition-colors">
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
                    index === currentStep ? 'bg-gradient-to-r from-cyan-500 to-blue-500 w-6' :
                    index < currentStep ? 'bg-cyan-500' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            Hash 是什么 (01/03)
          </div>
        </div>
      </div>
    </div>
  );
}
