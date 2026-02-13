import { useState } from 'react';
import { ArrowLeft, ArrowRight, Key, Lock, Unlock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '为什么说"私钥就是比特币"？', concept: '密钥对的基本原理' },
  { id: 1, question: '私钥怎么变公钥？为啥不能反着推？', concept: '单向加密原理' },
  { id: 2, question: '公钥私钥是如何工作的？', concept: '数字签名与验证' },
];

export default function Keys06() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [summaryMode, setSummaryMode] = useState(false);

  // 动态解释
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return `在比特币的世界里，私钥就是你的资产。有了私钥，你就能完全控制对应地址上的比特币。公钥可以从私钥推导出来，但私钥无法从公钥反推——这就是椭圆曲线加密的数学保证。`;

      case 1:
        return `私钥通过一个"特殊的数学公式"生成公钥，就像搅拌机把原料混合成饮料。但看到饮料（公钥），几乎不可能分离出原来的原料（私钥）——因为可能性太多了，多到连超级计算机都要算几百万年！`;

      case 2:
        return `数字签名就像你在支票上签名一样，证明这笔交易确实是你发起的。所有人都可以用你的公钥验证签名，但只有拥有私钥的人才能生成有效签名。这就是非对称加密的核心。`;

      default:
        return '';
    }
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
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-black flex flex-col px-4 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto overflow-y-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center">
              <Key className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚理解了公钥私钥的原理</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>比特币账户有用户名和密码</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>忘记密码可以找回</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>公钥和私钥差不多长</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-green-400">•</span>
                  <span>你看到了公钥和私钥的本质区别</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">•</span>
                  <span>理解了私钥生成公钥的单向关系</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-400">•</span>
                  <span>学习了数字签名如何证明交易所有权</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white">非对称加密 = 私钥签名，公钥验证</p>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-green-500/20 overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="min-w-0">
                      <div className="text-red-400 text-sm font-bold mb-2">🔒 私钥（Private Key）</div>
                      <ul className="text-xs text-gray-400 space-y-1">
                        <li className="break-words">• 必须绝对保密</li>
                        <li className="break-words">• 用于签名交易</li>
                        <li className="break-words">• 丢失 = 资产丢失</li>
                        <li className="break-words">• 就像保险柜钥匙</li>
                      </ul>
                    </div>
                    <div className="min-w-0">
                      <div className="text-green-400 text-sm font-bold mb-2">🔓 公钥（Public Key）</div>
                      <ul className="text-xs text-gray-400 space-y-1">
                        <li className="break-words">• 可以公开分享</li>
                        <li className="break-words">• 用于验证签名</li>
                        <li className="break-words">• 生成钱包地址</li>
                        <li className="break-words">• 就像邮箱地址</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="bg-blue-500/10 rounded-lg p-3 border border-blue-500/20">
                  <div className="text-blue-300 text-sm font-bold mb-1">🔐 数学保证</div>
                  <div className="text-gray-400 text-xs break-words">
                    私钥 → 公钥（容易） | 公钥 → 私钥（几乎不可能）
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-yellow-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p className="break-words"><strong className="text-white">"Not your keys, not your coins"</strong></p>
                <div className="space-y-2">
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl flex-shrink-0">💼</span>
                    <div className="text-white text-sm break-words">自己持有私钥 = 完全控制资产</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl flex-shrink-0">🏦</span>
                    <div className="text-white text-sm break-words">交易所托管 = 借钱给别人</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl flex-shrink-0">📝</span>
                    <div className="text-white text-sm break-words">备份助记词 = 防止资产丢失</div>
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
                to="/bitcoin-07"
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-black flex flex-col">
      {/* 问题栏 */}
      <div className="flex-shrink-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* 概念标签 */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm text-green-400 font-medium">→ {step.concept}</span>
        </div>
      </div>

      {/* 演示区 */}
      <div className="flex-1 flex items-start justify-center px-6 py-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            initial={{ x: direction > 0 ? '100%' : '-50%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? '-50%' : '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-6xl"
          >
            {/* 步骤 0: 密钥对基础 */}
            {currentStep === 0 && (
              <div className="space-y-4 overflow-hidden">
                {/* 密钥对对比 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="min-w-0 bg-red-500/10 border border-red-500/30 rounded-2xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Lock className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-white font-bold">私钥</div>
                        <div className="text-red-400 text-xs">Private Key</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-gray-900/50 rounded-lg p-3 overflow-hidden">
                        <div className="text-xs text-gray-500 mb-1">示例（机密！）</div>
                        <div className="text-xs font-mono text-red-300 break-all">
                          E9873D79C6D87DC0FB6A5778633389F4453213303DA61F20BD67FC233AA33262
                        </div>
                      </div>
                      <ul className="text-xs text-gray-300 space-y-1">
                        <li className="flex items-start gap-2">
                          <span className="text-red-400">🔒</span>
                          <span className="break-words">必须保密，绝对不能泄露</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-400">✍️</span>
                          <span className="break-words">用于签名交易</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-400">⚠️</span>
                          <span className="break-words">丢失 = 资产永久丢失</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="min-w-0 bg-green-500/10 border border-green-500/30 rounded-2xl p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Unlock className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-white font-bold">公钥</div>
                        <div className="text-green-400 text-xs">Public Key</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-gray-900/50 rounded-lg p-3 overflow-hidden">
                        <div className="text-xs text-gray-500 mb-1">示例（可以公开）</div>
                        <div className="text-xs font-mono text-green-300 break-all">
                          02A163AC6D78E6C28A3F89AD36218CC8486C3B7B99C3E5A9669EF3F13B5BE7F5A
                        </div>
                      </div>
                      <ul className="text-xs text-gray-300 space-y-1">
                        <li className="flex items-start gap-2">
                          <span className="text-green-400">🌐</span>
                          <span className="break-words">可以公开分享</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-400">✅</span>
                          <span className="break-words">验证交易签名</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-400">📧</span>
                          <span className="break-words">生成钱包地址</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 关系图 */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 overflow-hidden">
                  <h3 className="text-lg font-bold text-white mb-3">🔐 单向推导关系</h3>
                  <div className="flex items-center justify-center gap-2 md:gap-4 flex-wrap">
                    <div className="text-center">
                      <div className="bg-red-500/20 rounded-lg px-3 py-2 mb-2">
                        <div className="text-white font-bold text-sm">私钥</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="text-2xl text-blue-400">→</div>
                      <div className="text-xs text-blue-400 break-words">椭圆曲线加密</div>
                    </div>
                    <div className="text-center">
                      <div className="bg-green-500/20 rounded-lg px-3 py-2 mb-2">
                        <div className="text-white font-bold text-sm">公钥</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="text-2xl text-red-400">✗</div>
                      <div className="text-xs text-red-400 break-words">无法反推</div>
                    </div>
                    <div className="text-center">
                      <div className="bg-gray-700/50 rounded-lg px-3 py-2 mb-2 border-2 border-dashed border-gray-600">
                        <div className="text-gray-400 font-bold text-sm">私钥</div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 bg-gray-900/50 rounded-lg p-3 overflow-hidden">
                    <div className="text-blue-300 text-xs font-bold mb-1">💡 关键点</div>
                    <p className="text-gray-400 text-xs break-words">
                      私钥可以轻松生成公钥，但知道公钥无法反推出私钥。这就是椭圆曲线加密算法的数学保证——即使使用最强大的超级计算机，也需要几百万年才能破解。
                    </p>
                  </div>
                </div>

                {/* 密钥生成流程 */}
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-4 overflow-hidden">
                  <h3 className="text-lg font-bold text-white mb-3">⚙️ 密钥生成流程</h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-start gap-3 bg-gray-900/50 rounded-lg p-2">
                      <div className="text-purple-400 font-bold flex-shrink-0">1</div>
                      <div className="min-w-0">
                        <div className="text-white font-bold">随机数生成</div>
                        <div className="text-gray-400 break-words">通过安全随机数生成器创建256位随机数（0-1之间极小的概率）</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-gray-900/50 rounded-lg p-2">
                      <div className="text-purple-400 font-bold flex-shrink-0">2</div>
                      <div className="min-w-0">
                        <div className="text-white font-bold">椭圆曲线乘法</div>
                        <div className="text-gray-400 break-words">使用 secp256k1 椭圆曲线，将私钥作为标量与基点相乘</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-gray-900/50 rounded-lg p-2">
                      <div className="text-purple-400 font-bold flex-shrink-0">3</div>
                      <div className="min-w-0">
                        <div className="text-white font-bold">公钥生成</div>
                        <div className="text-gray-400 break-words">计算结果就是公钥（椭圆曲线上的一个点）</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 bg-gray-900/50 rounded-lg p-2">
                      <div className="text-purple-400 font-bold flex-shrink-0">4</div>
                      <div className="min-w-0">
                        <div className="text-white font-bold">地址生成</div>
                        <div className="text-gray-400 break-words">公钥经过哈希和编码后，成为钱包地址（如：1A1zP...）</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 步骤 1: 椭圆曲线加密原理 */}
            {currentStep === 1 && (
              <div className="space-y-3">
                {/* 核心原理：魔法混合 */}
                <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-white mb-2 break-words">🔮 私钥如何生成公钥？</h3>
                  <div className="space-y-2">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-blue-300 text-xs font-bold mb-1">📝 简单说</div>
                      <div className="text-gray-300 text-xs space-y-1">
                        <p className="break-words">私钥通过<strong className="text-yellow-400">特殊公式</strong>生成公钥：</p>
                        <div className="bg-blue-500/10 rounded-lg p-2 text-center">
                          <div className="text-white font-bold text-sm mb-1 break-words">公钥 = 私钥 ✕ 特殊数字</div>
                          <div className="text-gray-400 text-xs break-words">（这个"特殊数字"所有人都是一样的）</div>
                        </div>
                        <div className="text-xs text-gray-400 break-words">
                          这就像把私钥和固定数字"搅拌"在一起
                        </div>
                      </div>
                    </div>

                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-2">
                      <div className="text-green-300 text-xs font-bold mb-1">✅ 关键点</div>
                      <div className="text-gray-300 text-xs break-words">
                        <span className="text-white font-bold">正向生成非常快：</span>私钥 → 公钥，电脑不到1毫秒就能算出来。
                      </div>
                    </div>
                  </div>
                </div>

                {/* 为什么不能反推 */}
                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-red-400 mb-2 break-words">🔒 为什么公钥不能反推私钥？</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-yellow-300 text-xs font-bold mb-1">💡 类比：打碎的玻璃</div>
                      <div className="text-gray-300 text-xs space-y-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="min-w-0 bg-green-500/10 rounded p-2 border border-green-500/20">
                            <div className="text-green-400 font-bold text-xs mb-1 break-words">✅ 打碎玻璃（正向）</div>
                            <div className="text-gray-400 text-xs break-words">
                              可以轻松把完整玻璃打碎成碎片
                            </div>
                          </div>
                          <div className="min-w-0 bg-red-500/10 rounded p-2 border border-red-500/20">
                            <div className="text-red-400 font-bold text-xs mb-1 break-words">❌ 恢复玻璃（反向）</div>
                            <div className="text-gray-400 text-xs break-words">
                              看到碎片，几乎不可能完美还原原样
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-yellow-300 text-xs font-bold mb-1">🎲 类比：掷骰子</div>
                      <div className="text-gray-300 text-xs space-y-1">
                        <ul className="space-y-1 ml-4">
                          <li className="break-words">• <span className="text-white">投掷1000次骰子</span>，记下每次结果</li>
                          <li className="break-words">• 这些结果加起来 = 你的"私钥"</li>
                          <li className="break-words">• <span className="text-green-400">很容易</span>：投骰子 → 得到结果</li>
                          <li className="break-words">• <span className="text-red-400">几乎不可能</span>：看到结果 → 反推每次骰子的点数</li>
                        </ul>
                        <div className="mt-1 p-2 bg-red-500/10 rounded border border-red-500/30">
                          <div className="text-red-300 text-xs break-words">
                            <span className="font-bold">原因</span>：可能性太多了！你无法尝试每一种组合。
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-purple-300 text-xs font-bold mb-1">🔢 数字有多大？</div>
                      <div className="text-gray-300 text-xs space-y-1">
                        <div className="break-words">私钥的可能性数量：</div>
                        <div className="bg-purple-500/20 rounded p-2 text-center my-1">
                          <div className="text-purple-300 font-mono font-bold text-sm break-words">2²⁵⁶</div>
                          <div className="text-gray-400 text-xs break-words">≈ 后面跟 77 个零</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 计算时间对比 */}
                <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-orange-400 mb-2 break-words">⏱️ 速度对比</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="min-w-0 bg-green-500/10 rounded-xl p-3 border border-green-500/30 text-center">
                      <div className="text-green-400 text-2xl mb-1">⚡</div>
                      <div className="text-white font-bold text-xs mb-1 break-words">私钥 → 公钥</div>
                      <div className="text-green-400 text-xl font-bold mb-1 break-words">&lt; 0.001秒</div>
                      <div className="text-gray-400 text-xs break-words">
                        电脑瞬间完成
                      </div>
                    </div>

                    <div className="min-w-0 bg-red-500/10 rounded-xl p-3 border border-red-500/30 text-center">
                      <div className="text-red-400 text-2xl mb-1">🐌</div>
                      <div className="text-white font-bold text-xs mb-1 break-words">公钥 → 私钥</div>
                      <div className="text-red-400 text-base font-bold mb-1 break-words">数百万年</div>
                      <div className="text-gray-400 text-xs break-words">
                        全球所有电脑同时计算也要这么久
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 bg-gray-900/50 rounded-lg p-2 text-center">
                    <div className="text-yellow-300 text-xs break-words">
                      <span className="font-bold">结论</span>：正向轻松，反向几乎不可能 → 这就是比特币安全的秘密！
                    </div>
                  </div>
                </div>

                {/* 简单总结 */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-blue-400 mb-2 break-words">🎓 一句话总结</h3>
                  <div className="bg-gray-900/50 rounded-lg p-3 text-center">
                    <div className="text-white text-sm font-bold mb-1 break-words">
                      私钥就像你的身份证号码
                    </div>
                    <div className="text-gray-300 text-xs space-y-1">
                      <div className="break-words">• 很容易从号码生成其他信息（公钥）</div>
                      <div className="break-words">• 但看到其他信息，几乎猜不出原号码</div>
                      <div className="text-blue-400 font-bold pt-1 text-xs break-words">
                        这就是为什么你要保护好私钥，但可以放心分享公钥！
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 步骤 2: 数字签名 */}
            {currentStep === 2 && (
              <div className="space-y-4 overflow-hidden">
                {/* 数字签名原理 */}
                <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-4">
                  <h3 className="text-lg font-bold text-white mb-3">✍️ 数字签名的原理</h3>
                  <div className="text-gray-300 text-sm mb-4 break-words">
                    数字签名就像现实中的手写签名，但更安全——只有私钥持有者才能生成有效签名，而任何人都可以用公钥验证签名是否真实。
                  </div>

                  <div className="space-y-3">
                    {/* 签名过程 */}
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3">
                      <div className="text-green-400 font-bold text-sm mb-2">📝 签名过程（只有你能做）</div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">1</div>
                          <div className="text-gray-300 break-words">私钥持有者创建交易</div>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">2</div>
                          <div className="text-gray-300 break-words">用私钥对交易数据签名</div>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">3</div>
                          <div className="text-gray-300 break-words">交易 + 签名 广播到网络</div>
                        </div>
                      </div>
                    </div>

                    {/* 验证过程 */}
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3">
                      <div className="text-blue-400 font-bold text-sm mb-2">✅ 验证过程（任何人都能做）</div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">1</div>
                          <div className="text-gray-300 break-words">矿工收到交易和签名</div>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">2</div>
                          <div className="text-gray-300 break-words">用公钥验证签名是否有效</div>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">3</div>
                          <div className="text-gray-300 break-words">验证通过 → 打包进区块</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 类比说明 */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 overflow-hidden">
                  <h3 className="text-lg font-bold text-white mb-3">💡 现实类比</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="min-w-0 bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <div className="text-yellow-400 font-bold mb-2">📬 邮箱地址</div>
                      <div className="text-gray-300 space-y-1">
                        <div className="break-words"><span className="text-white">公钥 = 邮箱地址</span></div>
                        <div className="text-gray-400 break-words">可以告诉任何人，用来收邮件</div>
                      </div>
                    </div>
                    <div className="min-w-0 bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <div className="text-red-400 font-bold mb-2">🔑 邮箱密码</div>
                      <div className="text-gray-300 space-y-1">
                        <div className="break-words"><span className="text-white">私钥 = 邮箱密码</span></div>
                        <div className="text-gray-400 break-words">必须保密，用来登录和发邮件</div>
                      </div>
                    </div>
                    <div className="min-w-0 bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <div className="text-green-400 font-bold mb-2">✍️ 手写签名</div>
                      <div className="text-gray-300 space-y-1">
                        <div className="break-words"><span className="text-white">数字签名 = 手写签名</span></div>
                        <div className="text-gray-400 break-words">证明支票确实是你签的</div>
                      </div>
                    </div>
                    <div className="min-w-0 bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <div className="text-blue-400 font-bold mb-2">👆 身份证</div>
                      <div className="text-gray-300 space-y-1">
                        <div className="break-words"><span className="text-white">公钥验证 = 身份验证</span></div>
                        <div className="text-gray-400 break-words">任何人都可以验证你的身份</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 安全要点 */}
                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 overflow-hidden">
                  <h3 className="text-lg font-bold text-red-400 mb-3">⚠️ 安全要点</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-red-500/20">
                      <div className="text-white font-bold mb-1">🔐 永不泄露私钥</div>
                      <div className="text-gray-400 break-words">
                        一旦私钥泄露，别人就能立刻转走你地址上的所有比特币，而且无法追回
                      </div>
                    </div>
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-red-500/20">
                      <div className="text-white font-bold mb-1">💾 备份助记词</div>
                      <div className="text-gray-400 break-words">
                        私钥通常以12/24个单词的助记词形式保存。将助记词抄写在纸上，妥善保管
                      </div>
                    </div>
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-red-500/20">
                      <div className="text-white font-bold mb-1">🏸 不要重复使用地址</div>
                      <div className="text-gray-400 break-words">
                        每次交易使用新地址可以保护隐私，降低关联风险
                      </div>
                    </div>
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
          <Link to="/halving-05" className="flex items-center text-gray-400 hover:text-green-400 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            减半机制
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
                    index === currentStep ? 'bg-gradient-to-r from-green-500 to-emerald-500 w-6' :
                    index < currentStep ? 'bg-green-500' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            公钥私钥 (06/07)
          </div>
        </div>
      </div>
    </div>
  );
}
