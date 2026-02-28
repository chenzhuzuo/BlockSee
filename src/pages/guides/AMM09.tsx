import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgressContext } from '../../context/ProgressContext';

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '什么是 AMM（自动化做市商）？', concept: 'AMM 的定义与核心原理' },
  { id: 1, question: '如何在 AMM 中进行交易？', concept: '交易模拟与流动性提供' },
  { id: 2, question: 'AMM 的实际应用案例', concept: 'Uniswap 的成功实践' },
];

export default function AMM09() {
  const { markModuleStarted } = useProgressContext();
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [summaryMode, setSummaryMode] = useState(false);

  // AMM Pool State
  const [tokenAReserve, setTokenAReserve] = useState(1000);
  const [tokenBReserve, setTokenBReserve] = useState(2000);
  const [tradeAmount, setTradeAmount] = useState('');
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [priceImpact, setPriceImpact] = useState(0);
  const [outputAmount, setOutputAmount] = useState(0);
  const [k, setK] = useState(0);

  // Calculate constant product k
  useEffect(() => {
    setK(tokenAReserve * tokenBReserve);
  }, [tokenAReserve, tokenBReserve]);

  // Mark module as started on mount
  useEffect(() => {
    markModuleStarted('amm-09');
  }, [markModuleStarted]);

  // Dynamic explanation based on current step
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return `AMM (Automated Market Maker) 是去中心化交易所(DEX) 的核心算法。它不依赖传统的买卖单簿，而是通过"恒定乘积公式" (x × y = k) 自动定价。x 和 y 是两种代币的储备量，k 是常数。交易时，一个代币增加，另一个必须减少，保持乘积不变。`;

      case 1:
        return `流动性提供者(LP) 向池子存入两种代币，获得流动性凭证(LP Token)。当用户交易时，根据恒定乘积公式自动计算出输出数量，并收取 0.3% 手续费。大额交易会产生"价格滑点"，这是 AMM 保护流动性的机制。`;

      case 2:
        return `Uniswap 是最成功的 AMM 实现，累计交易量超过 1 万亿美元。从 V1 的恒定乘积到 V4 的 Hooks 机制，Uniswap 持续创新，证明了 AMM 模型的可行性和巨大潜力。理解 Uniswap 是掌握 DeFi 的关键一步。`;

      default:
        return '';
    }
  }

  // Calculate trade output using AMM formula
  function calculateTrade() {
    const amount = parseFloat(tradeAmount);
    if (isNaN(amount) || amount <= 0) {
      setOutputAmount(0);
      setPriceImpact(0);
      return;
    }

    let newOutput = 0;
    let newPriceImpact = 0;

    if (tradeType === 'buy') {
      // Buying Token B with Token A
      // Input: Token A, Output: Token B
      const inputAmountWithFee = amount * 0.997; // 0.3% fee
      const numerator = inputAmountWithFee * tokenBReserve;
      const denominator = tokenAReserve + inputAmountWithFee;
      newOutput = numerator / denominator;

      // Calculate price impact
      const currentPrice = tokenBReserve / tokenAReserve;
      const newReserveA = tokenAReserve + inputAmountWithFee;
      const newReserveB = tokenBReserve - newOutput;
      const newPrice = newReserveB / newReserveA;
      newPriceImpact = ((currentPrice - newPrice) / currentPrice) * 100;
    } else {
      // Selling Token A for Token B
      // Input: Token A, Output: Token B
      const inputAmountWithFee = amount * 0.997; // 0.3% fee
      const numerator = inputAmountWithFee * tokenBReserve;
      const denominator = tokenAReserve + inputAmountWithFee;
      newOutput = numerator / denominator;

      // Calculate price impact
      const currentPrice = tokenBReserve / tokenAReserve;
      const newReserveA = tokenAReserve + inputAmountWithFee;
      const newReserveB = tokenBReserve - newOutput;
      const newPrice = newReserveB / newReserveA;
      newPriceImpact = ((currentPrice - newPrice) / currentPrice) * 100;
    }

    setOutputAmount(newOutput);
    setPriceImpact(Math.abs(newPriceImpact));
  }

  useEffect(() => {
    calculateTrade();
  }, [tradeAmount, tradeType, tokenAReserve, tokenBReserve]);

  function executeTrade() {
    const amount = parseFloat(tradeAmount);
    if (isNaN(amount) || amount <= 0) return;

    const inputWithFee = amount * 0.997;

    if (tradeType === 'buy') {
      // Add Token A, Remove Token B
      setTokenAReserve(tokenAReserve + inputWithFee);
      setTokenBReserve(Math.max(0, tokenBReserve - outputAmount));
    } else {
      // Add Token A, Remove Token B
      setTokenAReserve(tokenAReserve + inputWithFee);
      setTokenBReserve(Math.max(0, tokenBReserve - outputAmount));
    }

    setTradeAmount('');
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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-black flex flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">认知闭环</h2>
            <p className="text-gray-400">你刚刚理解了 AMM 自动做市商机制</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>交易需要买卖双方同时匹配</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>价格由中心化交易所决定的</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>流动性提供者没有风险</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">•</span>
                  <span>你看到了恒定乘积公式 (x × y = k) 的运作</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">•</span>
                  <span>体验了交易如何自动影响储备量</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">•</span>
                  <span>理解了价格滑点和流动性提供</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white mb-2">AMM 是去中心化交易的核心创新</p>
                <p className="text-sm text-gray-400">• <strong>恒定乘积</strong>：x × y = k，无需订单簿</p>
                <p className="text-sm text-gray-400">• <strong>自动定价</strong>：算法根据储备量自动计算价格</p>
                <p className="text-sm text-gray-400">• <strong>流动性激励</strong>：LP 提供者赚取交易手续费</p>
                <p className="text-sm text-gray-400">• <strong>无许可</strong>：任何人都可以创建交易对</p>
                <p style={{ marginTop: 15 }}>AMM 让 DeFi 成为可能，但也要注意无常损失和滑点风险。</p>
              </div>
            </div>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-purple-400 mb-4">这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-base font-medium text-white mb-1">去中心化交易的未来：</p>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>无需信任的自动交易系统</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>任何人都可以提供流动性赚取收益</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>Uniswap、Curve、Balancer 等 都是 AMM 的变体</span>
                  </li>
                </ul>
                <p style={{ marginTop: 15 }}>理解 AMM 是进入 DeFi 世界的关键一步。</p>
              </div>
            </div>
          </div>

          <div className="py-8 border-t border-white/10">
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setSummaryMode(false);
                  setCurrentStep(0);
                  setTokenAReserve(1000);
                  setTokenBReserve(2000);
                }}
                className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重新探索
              </button>
              <Link
                to="/"
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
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
  const currentPrice = tokenAReserve > 0 ? tokenBReserve / tokenAReserve : 0;

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-black flex flex-col overflow-hidden">
      {/* Question bar */}
      <div className="flex-shrink-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* Concept label */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm text-purple-400 font-medium">→ {step.concept}</span>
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
            {/* Step 0: AMM Introduction */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <div className="bg-gray-800/50 backdrop-blur border border-purple-500/30 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">AMM 恒定乘积演示</h3>
                  <p className="text-gray-300 text-sm mb-4">
                    核心公式：<span className="text-purple-400 font-bold"> x × y = k </span>(恒定乘积)
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Token Reserves Display */}
                    <div className="space-y-4">
                      <div className="bg-gray-900/50 rounded-xl p-4 border border-purple-500/20">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm text-gray-400">Token A 储备量</span>
                          <div className="w-3 h-3 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full"></div>
                        </div>
                        <div className="text-3xl font-bold text-white mb-2">{tokenAReserve.toFixed(2)}</div>
                        <input
                          type="range"
                          min="100"
                          max="5000"
                          value={tokenAReserve}
                          onChange={(e) => setTokenAReserve(parseFloat(e.target.value))}
                          className="w-full"
                        />
                      </div>

                      <div className="bg-gray-900/50 rounded-xl p-4 border border-pink-500/20">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm text-gray-400">Token B 储备量</span>
                          <div className="w-3 h-3 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full"></div>
                        </div>
                        <div className="text-3xl font-bold text-white mb-2">{tokenBReserve.toFixed(2)}</div>
                        <input
                          type="range"
                          min="100"
                          max="5000"
                          value={tokenBReserve}
                          onChange={(e) => setTokenBReserve(parseFloat(e.target.value))}
                          className="w-full"
                        />
                      </div>

                      <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-1">恒定乘积 k</div>
                        <div className="text-2xl font-bold text-purple-400">{k.toFixed(2)}</div>
                        <div className="text-xs text-gray-500 mt-2">
                          {tokenAReserve.toFixed(0)} × {tokenBReserve.toFixed(0)} = {k.toFixed(0)}
                        </div>
                      </div>
                    </div>

                    {/* Formula Visualization */}
                    <div className="bg-gray-900/50 rounded-xl p-6 border border-white/10">
                      <h4 className="text-lg font-bold text-white mb-4">价格机制</h4>
                      <div className="space-y-4">
                        <div className="bg-gray-800/50 rounded-lg p-3">
                          <div className="text-sm text-gray-400 mb-1">当前价格</div>
                          <div className="text-2xl font-bold text-white">
                            1 Token A = {currentPrice.toFixed(4)} Token B
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-400">Token A 增加</span>
                            <span className="text-white">→</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-400">Token B 减少</span>
                            <span className="text-white">↓</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-400">乘积保持不变</span>
                            <span className="text-purple-400">k = {k.toFixed(0)}</span>
                          </div>
                        </div>

                        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3">
                          <div className="text-xs text-purple-400 mb-2">关键特性</div>
                          <ul className="space-y-1 text-xs text-gray-300">
                            <li>• 无需订单簿</li>
                            <li>• 自动定价</li>
                            <li>• 24/7 交易</li>
                            <li>• 无需对手盘</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-4">
                    <h4 className="text-lg font-bold text-purple-400 mb-3">核心概念</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-purple-400">•</span>
                        <span>AMM 使用数学公式而非订单簿来定价</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-purple-400">•</span>
                        <span>恒定乘积确保流动性永远存在</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-purple-400">•</span>
                        <span>交易越大，价格滑点越大</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Trading Simulator & Liquidity Provider */}
            {currentStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Card 1: 交易模拟器 */}
                <div className="bg-gray-800/50 backdrop-blur border border-pink-500/30 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">交易模拟器</h3>
                  <p className="text-gray-300 text-sm mb-6">
                    模拟在 AMM 交易所中的交易，观察储备量和价格的变化
                  </p>

                  <div className="space-y-4">
                    <div className="bg-gray-900/50 rounded-xl p-4 border border-white/10">
                      <div className="flex gap-2 mb-4">
                        <button
                          onClick={() => setTradeType('buy')}
                          className={`flex-1 py-2 px-4 rounded-lg transition-all ${
                            tradeType === 'buy'
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          }`}
                        >
                          用 A 买 B
                        </button>
                        <button
                          onClick={() => setTradeType('sell')}
                          className={`flex-1 py-2 px-4 rounded-lg transition-all ${
                            tradeType === 'sell'
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          }`}
                        >
                          卖 A 得 B
                        </button>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="text-sm text-gray-400 mb-1 block">
                            输入 Token A 数量
                          </label>
                          <input
                            type="number"
                            value={tradeAmount}
                            onChange={(e) => setTradeAmount(e.target.value)}
                            placeholder="输入数量"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
                          />
                        </div>

                        <div className="flex justify-center">
                          <div className="text-pink-400">↓</div>
                        </div>

                        <div>
                          <label className="text-sm text-gray-400 mb-1 block">
                            预计获得 Token B
                          </label>
                          <div className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white">
                            {outputAmount > 0 ? outputAmount.toFixed(4) : '0.0000'}
                          </div>
                        </div>

                        <div className="bg-gray-800/50 rounded-lg p-3 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">价格影响</span>
                            <span className={priceImpact > 5 ? 'text-red-400' : 'text-green-400'}>
                              {priceImpact.toFixed(2)}%
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">手续费 (0.3%)</span>
                            <span className="text-gray-300">
                              {tradeAmount ? (parseFloat(tradeAmount) * 0.003).toFixed(4) : '0.0000'}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">当前价格</span>
                            <span className="text-gray-300">{currentPrice.toFixed(4)}</span>
                          </div>
                        </div>

                        <button
                          onClick={executeTrade}
                          disabled={!tradeAmount || parseFloat(tradeAmount) <= 0}
                          className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                          执行交易
                        </button>
                      </div>
                    </div>

                    {/* Pool Status */}
                    <div className="bg-gray-900/50 rounded-xl p-4 border border-purple-500/20">
                      <h4 className="text-lg font-bold text-white mb-3">流动性池状态</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full"></div>
                            <span className="text-sm text-gray-400">Token A</span>
                          </div>
                          <span className="text-white font-medium">{tokenAReserve.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full"></div>
                            <span className="text-sm text-gray-400">Token B</span>
                          </div>
                          <span className="text-white font-medium">{tokenBReserve.toFixed(2)}</span>
                        </div>
                        <div className="border-t border-gray-700 pt-3 mt-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">恒定乘积 k</span>
                            <span className="text-purple-400 font-medium">{k.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Price Mechanism Explanation */}
                    <div className="bg-gray-900/50 rounded-xl p-4 border border-white/10">
                      <h4 className="text-base font-bold text-white mb-3">价格发现机制</h4>
                      <div className="space-y-3">
                        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3">
                          <div className="text-xs text-purple-400 mb-2">手续费机制</div>
                          <div className="text-sm text-gray-300">
                            每笔交易收取 <span className="text-white font-bold">0.3%</span> 手续费，归流动性提供者所有
                          </div>
                        </div>

                        <div className="bg-pink-500/10 border border-pink-500/30 rounded-lg p-3">
                          <div className="text-xs text-pink-400 mb-2">价格影响</div>
                          <ul className="space-y-1 text-xs text-gray-300">
                            <li>• Token A 越多，每个 A 值越少的 B</li>
                            <li>• 这就是"价格滑点"</li>
                            <li>• 交易越大，滑点越大</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 2: 流动性提供 */}
                <div className="bg-gray-800/50 backdrop-blur border border-purple-500/30 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">流动性提供</h3>
                  <p className="text-gray-300 text-sm mb-4">
                    流动性提供者（LP）向池子存入代币，获得 LP Token 并赚取交易手续费
                  </p>

                  <div className="space-y-4">
                    {/* LP Rewards */}
                    <div className="bg-gray-900/50 rounded-xl p-4 border border-green-500/20">
                      <h4 className="text-base font-bold text-white mb-3">LP 的收益</h4>
                      <div className="space-y-2">
                        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg p-3 border border-purple-500/30">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-8 h-8 bg-purple-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
                              <span className="text-purple-400 font-bold text-xs">LP</span>
                            </div>
                            <div className="text-white text-sm font-medium">LP Token - 流动性凭证</div>
                          </div>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            向池子存入代币时获得，可以随时赎回
                          </p>
                        </div>

                        <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg p-3 border border-green-500/30">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-8 h-8 bg-green-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
                              <span className="text-green-400 text-sm">%</span>
                            </div>
                            <div className="text-white text-sm font-medium">交易手续费 0.3% 分成</div>
                          </div>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            按比例分配给所有 LP，交易越多收益越高
                          </p>
                        </div>

                        <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-lg p-3 border border-blue-500/30">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="w-8 h-8 bg-blue-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
                              <span className="text-blue-400 text-sm">∞</span>
                            </div>
                            <div className="text-white text-sm font-medium">被动收入 24/7 赚取</div>
                          </div>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            无需操作，系统自动为你赚取收益
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* LP Risks */}
                    <div className="bg-gray-900/50 rounded-xl p-4 border border-red-500/20">
                      <h4 className="text-base font-bold text-white mb-3">LP 的风险</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-2">
                          <div className="text-red-400 font-medium text-xs mb-1">无常损失</div>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            价格偏离时损失可能超过持有代币
                          </p>
                        </div>

                        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-2">
                          <div className="text-orange-400 font-medium text-xs mb-1">滑点风险</div>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            大额交易导致价格大幅波动
                          </p>
                        </div>

                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-2">
                          <div className="text-yellow-400 font-medium text-xs mb-1">合约风险</div>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            代码漏洞或黑客攻击
                          </p>
                        </div>

                        <div className="bg-pink-500/10 border border-pink-500/30 rounded-lg p-2">
                          <div className="text-pink-400 font-medium text-xs mb-1">提取风险</div>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            紧提可能遭受损失
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-3">
                      <h4 className="text-base font-bold text-purple-400 mb-2">如何成为流动性提供者</h4>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="text-center">
                          <div className="w-10 h-10 mx-auto mb-2 bg-purple-500/30 rounded-full flex items-center justify-center">
                            <span className="text-purple-400 font-bold text-sm">1</span>
                          </div>
                          <div className="text-white text-xs font-medium mb-1">准备代币</div>
                          <div className="text-gray-400 text-xs leading-relaxed">按比例准备两种代币</div>
                        </div>
                        <div className="text-center">
                          <div className="w-10 h-10 mx-auto mb-2 bg-purple-500/30 rounded-full flex items-center justify-center">
                            <span className="text-purple-400 font-bold text-sm">2</span>
                          </div>
                          <div className="text-white text-xs font-medium mb-1">存入池子</div>
                          <div className="text-gray-400 text-xs leading-relaxed">通过 DeFi 协议存入</div>
                        </div>
                        <div className="text-center">
                          <div className="w-10 h-10 mx-auto mb-2 bg-purple-500/30 rounded-full flex items-center justify-center">
                            <span className="text-purple-400 font-bold text-sm">3</span>
                          </div>
                          <div className="text-white text-xs font-medium mb-1">获得 LP Token</div>
                          <div className="text-gray-400 text-xs leading-relaxed">开始赚取收益</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Uniswap Case Study */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="bg-gray-800/50 backdrop-blur border border-green-500/30 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">实战案例：Uniswap</h3>
                  <p className="text-gray-300 text-sm mb-6">
                    Uniswap 是最成功的 AMM 实现，累计交易量超过 1 万亿美元，彻底改变了去中心化交易
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Uniswap Stats */}
                    <div className="bg-gray-900/50 rounded-xl p-5 border border-green-500/20">
                      <h4 className="text-lg font-bold text-white mb-4">Uniswap 成就</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                          <span className="text-gray-400 text-sm">累计交易量</span>
                          <span className="text-green-400 font-bold text-lg">&gt;$1T</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/20">
                          <span className="text-gray-400 text-sm">活跃用户</span>
                          <span className="text-purple-400 font-bold text-lg">400万+</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg border border-blue-500/20">
                          <span className="text-gray-400 text-sm">总锁仓量 (TVL)</span>
                          <span className="text-blue-400 font-bold text-lg">&gt;$5B</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-lg border border-orange-500/20">
                          <span className="text-gray-400 text-sm">支持链数</span>
                          <span className="text-orange-400 font-bold text-lg">10+</span>
                        </div>
                      </div>
                    </div>

                    {/* Why Uniswap Works */}
                    <div className="bg-gray-900/50 rounded-xl p-5 border border-white/10">
                      <h4 className="text-lg font-bold text-white mb-4">为什么 Uniswap 成功</h4>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-purple-500/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-purple-400 text-sm">✓</span>
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">极简体验</div>
                            <div className="text-gray-400 text-xs mt-1">只需连接钱包，无需注册 KYC</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-purple-500/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-purple-400 text-sm">✓</span>
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">任何人都能创建池子</div>
                            <div className="text-gray-400 text-xs mt-1">无许可机制，完全去中心化</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-purple-500/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-purple-400 text-sm">✓</span>
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">公平的价格发现</div>
                            <div className="text-gray-400 text-xs mt-1">基于算法，无人为操纵</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-purple-500/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-purple-400 text-sm">✓</span>
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">流动性提供者激励</div>
                            <div className="text-gray-400 text-xs mt-1">手续费 100% 归 LP 所有</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-purple-500/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-purple-400 text-sm">✓</span>
                          </div>
                          <div>
                            <div className="text-white text-sm font-medium">开源代码</div>
                            <div className="text-gray-400 text-xs mt-1">任何人都可以审计、分叉、改进</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-5">
                    <h4 className="text-lg font-bold text-green-400 mb-3">AMM 的演进</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                        <div className="text-purple-400 font-bold text-lg mb-1">Uniswap V1</div>
                        <div className="text-gray-400 text-xs">恒定乘积 AMM</div>
                        <div className="text-gray-500 text-xs mt-2">2018</div>
                      </div>
                      <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                        <div className="text-purple-400 font-bold text-lg mb-1">Uniswap V2</div>
                        <div className="text-gray-400 text-xs">添加闪兑、价格预言机</div>
                        <div className="text-gray-500 text-xs mt-2">2020</div>
                      </div>
                      <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                        <div className="text-purple-400 font-bold text-lg mb-1">Uniswap V3</div>
                        <div className="text-gray-400 text-xs">集中流动性、多级费率</div>
                        <div className="text-gray-500 text-xs mt-2">2021</div>
                      </div>
                      <div className="text-center p-4 bg-gray-900/50 rounded-lg">
                        <div className="text-purple-400 font-bold text-lg mb-1">Uniswap V4</div>
                        <div className="text-gray-400 text-xs">Hooks 机制、更高效</div>
                        <div className="text-gray-500 text-xs mt-2">2024</div>
                      </div>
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
          <Link to="/fork-08" className="flex items-center text-gray-400 hover:text-purple-400 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            分叉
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
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 w-6'
                      : index < currentStep
                      ? 'bg-purple-500'
                      : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            AMM (09/09)
          </div>
        </div>
      </div>
    </div>
  );
}
