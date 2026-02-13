import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bitcoin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '比特币到底是什么？', concept: '数字货币的本质' },
  { id: 1, question: '为什么说比特币是"数字黄金"？', concept: '稀缺性与价值' },
  { id: 2, question: '比特币有什么特别之处？', concept: '去中心化与全球流通' },
];

export default function Bitcoin07() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [summaryMode, setSummaryMode] = useState(false);

  // 动态解释
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return `比特币是一种数字货币，它不像黄金或纸币那样有实物形态。它存在于全球计算机网络中，通过密码学技术确保安全和稀缺性。`;

      case 1:
        return `比特币被称为"数字黄金"，因为它像黄金一样稀缺——总量固定为2100万枚。这种稀缺性加上全球认可度，使它成为类似黄金的价值存储工具。`;

      case 2:
        return `比特币的最大特点是去中心化——没有中央银行或政府控制。任何人都可以参与网络，交易全球流通，7×24小时不间断运行。这让它成为真正全球化的货币。`;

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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900/20 to-black flex flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-400 to-amber-500 rounded-2xl flex items-center justify-center">
              <Bitcoin className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚理解了比特币的本质</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>比特币是有实物的硬币或纸币</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>比特币由某个公司或政府发行</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>比特币可以随意增发</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>你看到了比特币的本质和特点</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>理解了为什么被称为"数字黄金"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>学习了去中心化的全球货币网络</span>
                </li>
              </ul>
            </div>

            <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-orange-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white">比特币 = 数字 + 稀缺 + 全球流通</p>
                <div className="bg-gray-900/50 rounded-lg p-4 border border-orange-500/20">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-orange-400 text-sm font-bold mb-2">💰 数字货币</div>
                      <ul className="text-xs text-gray-400 space-y-1">
                        <li className="break-words">• 无实物形态，纯数字化</li>
                        <li className="break-words">• 通过区块链网络存在</li>
                        <li className="break-words">• 使用密码学保证安全</li>
                        <li className="break-words">• 可以点对点直接交易</li>
                      </ul>
                    </div>
                    <div>
                      <div className="text-yellow-400 text-sm font-bold mb-2">🏆 稀缺性</div>
                      <ul className="text-xs text-gray-400 space-y-1">
                        <li className="break-words">• 总量固定：2100万枚</li>
                        <li className="break-words">• 每4年产量减半</li>
                        <li className="break-words">• 无人能随意增发</li>
                        <li className="break-words">• 类似黄金的稀缺性</li>
                      </ul>
                    </div>
                    <div>
                      <div className="text-green-400 text-sm font-bold mb-2">🌍 全球流通</div>
                      <ul className="text-xs text-gray-400 space-y-1">
                        <li className="break-words">• 无国界，全球通用</li>
                        <li className="break-words">• 7×24小时不间断运行</li>
                        <li className="break-words">• 任何人都可以参与</li>
                        <li className="break-words">• 无需银行或中介</li>
                      </ul>
                    </div>
                    <div>
                      <div className="text-purple-400 text-sm font-bold mb-2">🔐 去中心化</div>
                      <ul className="text-xs text-gray-400 space-y-1">
                        <li className="break-words">• 无中央机构控制</li>
                        <li className="break-words">• 无政府或银行干预</li>
                        <li className="break-words">• 由全球矿工共同维护</li>
                        <li className="break-words">• 真正的 P2P 网络</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="bg-blue-500/10 rounded-lg p-3 border border-blue-500/20">
                  <div className="text-blue-300 text-sm font-bold mb-1">💡 核心理念</div>
                  <div className="text-gray-400 text-xs">
                    "Not your keys, not your coins" - 比特币不仅是一种技术，更是一场金融革命，让个人能够完全掌控自己的财富。
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-yellow-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p><strong className="text-white">比特币开启了新的金融可能性</strong></p>
                <div className="space-y-2">
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl">💼</span>
                    <div className="text-white text-sm break-words">个人财富主权：完全掌控自己的资产</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl">🌍</span>
                    <div className="text-white text-sm break-words">全球自由转账：无国界限制</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl">🏦</span>
                    <div className="text-white text-sm break-words">抗通胀：总量固定，不被稀释</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-yellow-500/20 flex items-center gap-3">
                    <span className="text-yellow-400 text-xl">📱</span>
                    <div className="text-white text-sm break-words">金融包容：任何人都可以使用</div>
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
                to="/"
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900/20 to-black flex flex-col">
      {/* 问题栏 */}
      <div className="flex-shrink-0 bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* 概念标签 */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm text-orange-400 font-medium">→ {step.concept}</span>
        </div>
      </div>

      {/* 演示区 */}
      <div className="flex-1 flex items-center justify-center px-6 py-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            initial={{ x: direction > 0 ? '100%' : '-50%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? '-50%' : '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-6xl"
          >
            {/* 步骤 0: 比特币是什么 */}
            {currentStep === 0 && (
              <div className="space-y-3">
                {/* 核心定义 */}
                <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-white mb-2 break-words">₿ 比特币到底是什么？</h3>
                  <div className="space-y-2 text-sm">
                    <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3">
                      <div className="text-orange-300 text-xs font-bold mb-1">📝 简单说</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <p className="break-words">比特币是一种<strong className="text-yellow-400">完全数字化的货币</strong>：</p>
                        <ul className="space-y-1 ml-4">
                          <li className="break-words">• <span className="text-white">无实物形态</span>：没有金币或纸币</li>
                          <li className="break-words">• <span className="text-white">存在于网络</span>：记录在区块链上</li>
                          <li className="break-words">• <span className="text-white">点对点交易</span>：无需银行中介</li>
                          <li className="break-words">• <span className="text-white">全球流通</span>：任何地方都可使用</li>
                        </ul>
                      </div>
                    </div>

                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                      <div className="text-green-300 text-xs font-bold mb-1">💡 关键区别</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="bg-gray-900/50 rounded-lg p-2 border border-gray-700">
                            <div className="text-red-400 font-bold text-xs mb-1">❌ 传统货币</div>
                            <div className="text-gray-400 text-xs space-y-1">
                              <div className="break-words">• 由中央银行发行</div>
                              <div className="break-words">• 政府可以随意印刷</div>
                              <div className="break-words">• 存放在银行账户</div>
                            </div>
                          </div>
                          <div className="bg-gray-900/50 rounded-lg p-2 border border-gray-700">
                            <div className="text-green-400 font-bold text-xs mb-1">✅ 比特币</div>
                            <div className="text-gray-400 text-xs space-y-1">
                              <div className="break-words">• 无中央机构发行</div>
                              <div className="break-words">• 总量固定2100万</div>
                              <div className="break-words">• 你自己持有私钥</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 数字货币的本质 */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-blue-400 mb-2 break-words">💻 数字货币 vs 实物货币</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-blue-300 text-xs font-bold mb-1">🔍 类比：电子邮件 vs 纸质信</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <div className="text-white font-bold text-xs mb-1">📧 邮件</div>
                            <div className="text-gray-400 text-xs break-words">
                              邮件是发送信息的<strong className="text-yellow-400">载体</strong>
                            </div>
                          </div>
                          <div>
                            <div className="text-white font-bold text-xs mb-1">📬 电子邮件</div>
                            <div className="text-gray-400 text-xs break-words">
                              邮件是发送信息的<strong className="text-yellow-400">方式</strong>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 p-2 bg-blue-500/10 rounded border border-blue-500/30">
                          <div className="text-blue-300 text-xs break-words">
                            同理，比特币不是"软件"或"App"，而是通过软件传输的<strong className="text-white">价值本身</strong>。
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 区块链上的比特币 */}
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-purple-400 mb-2 break-words">🔗 比特币存在于哪里？</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-purple-300 text-xs font-bold mb-1">🌐 分布式账本</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <p className="break-words">比特币的<strong className="text-white">所有交易记录</strong>都保存在区块链上：</p>
                        <ul className="space-y-1 ml-4">
                          <li className="break-words">• <span className="text-purple-400">全球分布</span>：成千上万台电脑保存</li>
                          <li className="break-words">• <span className="text-purple-400">完全公开</span>：任何人都可以查看</li>
                          <li className="break-words">• <span className="text-purple-400">不可篡改</span>：一旦记录无法修改</li>
                          <li className="break-words">• <span className="text-purple-400">实时同步</span>：所有电脑保持一致</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 步骤 1: 稀缺性与价值 */}
            {currentStep === 1 && (
              <div className="space-y-3">
                {/* 为什么是数字黄金 */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-yellow-400 mb-2 break-words">🏆 为什么叫"数字黄金"？</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-yellow-300 text-xs font-bold mb-1">💰 稀缺性设计</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="bg-yellow-500/20 rounded-lg p-3 text-center border border-yellow-500/30">
                            <div className="text-yellow-300 text-2xl font-bold mb-1">2,100万</div>
                            <div className="text-gray-400 text-xs">总量固定</div>
                          </div>
                          <div className="bg-orange-500/20 rounded-lg p-3 text-center border border-orange-500/30">
                            <div className="text-orange-300 text-2xl font-bold mb-1">每4年</div>
                            <div className="text-gray-400 text-xs">产量减半</div>
                          </div>
                        </div>
                        <div className="mt-2 p-2 bg-yellow-500/10 rounded border border-yellow-500/30">
                          <div className="text-yellow-300 text-xs break-words">
                            <span className="font-bold">关键点</span>：与黄金的稀缺性（地球上储量有限）类似，比特币通过算法保证总量固定，无人能随意增发。
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 黄金 vs 比特币对比 */}
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-amber-400 mb-2 break-words">⚖️ 黄金 vs 比特币</h3>
                  <div className="space-y-2 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="min-w-0 bg-gray-900/50 rounded-lg p-2 border border-gray-700">
                        <div className="text-yellow-400 font-bold text-xs mb-2">🏅 黄金</div>
                        <ul className="text-gray-400 text-xs space-y-1">
                          <li className="break-words">• 稀缺但有储量限制</li>
                          <li className="break-words">• 需要实物存储保管</li>
                          <li className="break-words">• 运输困难，成本高</li>
                          <li className="break-words">• 交易需要物理交付</li>
                        </ul>
                      </div>
                      <div className="min-w-0 bg-gray-900/50 rounded-lg p-2 border border-gray-700">
                        <div className="text-orange-400 font-bold text-xs mb-2">₿ 比特币</div>
                        <ul className="text-gray-400 text-xs space-y-1">
                          <li className="break-words">• 绝对稀缺：总量固定</li>
                          <li className="break-words">• 数字存储：无需物理空间</li>
                          <li className="break-words">• 全球转账：几乎零成本</li>
                          <li className="break-words">• 24/7全球交易</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 价值来源 */}
                <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-green-400 mb-2 break-words">💰 价值从哪里来？</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-green-300 text-xs font-bold mb-1">🎯 供需关系</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="min-w-0 bg-red-500/10 rounded p-2 text-center border border-red-500/20">
                            <div className="text-red-300 text-lg mb-1">⬇️</div>
                            <div className="text-gray-400 text-xs">需求增加</div>
                            <div className="text-white text-xs font-bold">价格上涨</div>
                          </div>
                          <div className="min-w-0 bg-blue-500/10 rounded p-2 text-center border border-blue-500/20">
                            <div className="text-blue-300 text-lg mb-1">➡️</div>
                            <div className="text-gray-400 text-xs">需求不变</div>
                            <div className="text-white text-xs font-bold">价格稳定</div>
                          </div>
                          <div className="min-w-0 bg-green-500/10 rounded p-2 text-center border border-green-500/20">
                            <div className="text-green-300 text-lg mb-1">⬆️</div>
                            <div className="text-gray-400 text-xs">供应增加</div>
                            <div className="text-white text-xs font-bold">价格下跌</div>
                          </div>
                        </div>
                        <div className="mt-2 p-2 bg-green-500/10 rounded border border-green-500/30">
                          <div className="text-green-300 text-xs break-words">
                            由于比特币总量<strong className="text-white">2100万枚完全固定</strong>，随着全球认可度和需求增加，价格自然上涨。
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 步骤 2: 去中心化与全球流通 */}
            {currentStep === 2 && (
              <div className="space-y-3">
                {/* 去中心化 */}
                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-red-400 mb-2 break-words">🌍 什么去中心化？</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-red-300 text-xs font-bold mb-1">🏦 传统金融体系</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="min-w-0 bg-gray-800 rounded p-2 border border-gray-700">
                            <div className="text-gray-400 text-xs mb-1">央行</div>
                            <div className="text-white text-xs font-bold text-center">控制货币</div>
                          </div>
                          <div className="min-w-0 bg-gray-800 rounded p-2 border border-gray-700">
                            <div className="text-gray-400 text-xs mb-1">商业银行</div>
                            <div className="text-white text-xs font-bold text-center">管理账户</div>
                          </div>
                          <div className="min-w-0 bg-gray-800 rounded p-2 border border-gray-700">
                            <div className="text-gray-400 text-xs mb-1">政府</div>
                            <div className="text-white text-xs font-bold text-center">监管所有</div>
                          </div>
                        </div>
                        <div className="text-center">⬇️ 权力集中</div>
                      </div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-green-300 text-xs font-bold mb-1">🌐 比特币网络</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="min-w-0 bg-green-900/30 rounded p-2 border border-green-700">
                            <div className="text-green-400 text-xs mb-1">全球节点</div>
                            <div className="text-white text-xs font-bold text-center">共同维护</div>
                          </div>
                          <div className="min-w-0 bg-green-900/30 rounded p-2 border border-green-700">
                            <div className="text-green-400 text-xs mb-1">矿工网络</div>
                            <div className="text-white text-xs font-bold text-center">处理交易</div>
                          </div>
                          <div className="min-w-0 bg-green-900/30 rounded p-2 border border-green-700">
                            <div className="text-green-400 text-xs mb-1">任何人</div>
                            <div className="text-white text-xs font-bold text-center">都可以参与</div>
                          </div>
                        </div>
                        <div className="text-center text-green-400">⬇️ 权力分散</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 全球流通 */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-blue-400 mb-2 break-words">🌐 7×24 全球流通</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-blue-300 text-xs font-bold mb-1">⏰ 24/7 不停机</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="min-w-0 bg-blue-500/10 rounded p-2 border border-blue-500/20">
                            <div className="text-blue-300 text-lg mb-1 text-center">🏦 传统银行</div>
                            <div className="text-gray-400 text-xs break-words">
                              工作日 9-18点<br/>周末双休
                            </div>
                          </div>
                          <div className="min-w-0 bg-green-500/10 rounded p-2 border border-green-500/20">
                            <div className="text-green-300 text-lg mb-1 text-center">₿ 比特币</div>
                            <div className="text-gray-400 text-xs break-words">
                              <span className="text-white font-bold">7天×24小时</span><br/>永不休息
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 p-2 bg-blue-500/10 rounded border border-blue-500/30">
                          <div className="text-blue-300 text-xs break-words">
                            <span className="font-bold">任何时间</span>都可以发送和接收比特币，没有"银行营业时间"的限制。
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 全球化特点 */}
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-3">
                  <h3 className="text-base font-bold text-purple-400 mb-2 break-words">🌍 无国界货币</h3>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-900/50 rounded-lg p-2">
                      <div className="text-purple-300 text-xs font-bold mb-1">💡 使用场景</div>
                      <div className="text-gray-300 text-xs space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="min-w-0 bg-purple-500/10 rounded p-2 border border-purple-500/20">
                            <div className="text-purple-300 text-lg mb-1 text-center">💼 跨境转账</div>
                            <div className="text-gray-400 text-xs break-words">
                              向任何国家的人转账<br/>无需外汇审批
                            </div>
                          </div>
                          <div className="min-w-0 bg-amber-500/10 rounded p-2 border border-amber-500/20">
                            <div className="text-amber-300 text-lg mb-1 text-center">🛒️ 在线支付</div>
                            <div className="text-gray-400 text-xs break-words">
                              全球商家支持<br/>只需扫一扫二维码
                            </div>
                          </div>
                        </div>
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
          <Link to="/keys-06" className="flex items-center text-gray-400 hover:text-orange-400 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            公钥私钥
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
                    index === currentStep ? 'bg-gradient-to-r from-orange-500 to-amber-500 w-6' :
                    index < currentStep ? 'bg-orange-500' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            比特币 (07/07)
          </div>
        </div>
      </div>
    </div>
  );
}
