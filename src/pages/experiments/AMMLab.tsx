import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, TrendingUp, TrendingDown, RotateCcw, Play, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart
} from 'recharts';

interface Token {
  symbol: string;
  reserve: number;
  decimals: number
}

interface LiquidityPool {
  tokenA: Token;
  tokenB: Token;
}

// 初始池子状态
const INITIAL_POOL: LiquidityPool = {
  tokenA: { symbol: 'ETH', reserve: 100, decimals: 18 },
  tokenB: { symbol: 'USDT', reserve: 100000, decimals: 6 }
};

// 计算输出金额（包含手续费）
function calculateOutputAmount(
  inputAmount: number,
  inputReserve: number,
  outputReserve: number,
  fee = 0.003
): number {
  const inputAmountWithFee = inputAmount * (1 - fee);
  const numerator = inputAmountWithFee * outputReserve;
  const denominator = inputReserve + inputAmountWithFee;
  return numerator / denominator;
}

// 计算价格
function calculatePrice(reserveA: number, reserveB: number): number {
  return reserveB / reserveA;
}

// 生成曲线数据点
function generateCurveData(pool: LiquidityPool) {
  const data = [];
  const k = pool.tokenA.reserve * pool.tokenB.reserve;

  for (let rA = 10; rA <= 200; rA += 5) {
    const rB = k / rA;
    data.push({
      reserveA: rA,
      reserveB: rB,
      price: rB / rA
    });
  }

  return data;
}

export default function AMMLab() {
  const { t } = useTranslation();
  const [pool, setPool] = useState<LiquidityPool>(INITIAL_POOL);
  const [tradeAmount, setTradeAmount] = useState<string>('1');
  const [tradeDirection, setTradeDirection] = useState<'buy' | 'sell'>('buy');
  const [isTrading, setIsTrading] = useState(false);
  const [showExplanation, setShowExplanation] = useState(true);

  // 当前价格
  const currentPrice = useMemo(() => {
    return calculatePrice(pool.tokenA.reserve, pool.tokenB.reserve);
  }, [pool]);

  // 预期输出
  const expectedOutput = useMemo(() => {
    const amount = parseFloat(tradeAmount) || 0;
    if (tradeDirection === 'buy') {
      // 用 USDT 买 ETH
      return calculateOutputAmount(amount, pool.tokenB.reserve, pool.tokenA.reserve);
    } else {
      // 卖 ETH 换 USDT
      return calculateOutputAmount(amount, pool.tokenA.reserve, pool.tokenB.reserve);
    }
  }, [pool, tradeAmount, tradeDirection]);

  // 滑点计算
  const slippage = useMemo(() => {
    const amount = parseFloat(tradeAmount) || 0;
    if (amount === 0) return 0;

    if (tradeDirection === 'buy') {
      // 理想价格（不考虑滑点）
      const idealPrice = currentPrice;
      const idealOutput = amount / idealPrice;
      // 实际获得
      const actualOutput = expectedOutput;
      // 滑点 = (理想 - 实际) / 理想
      return ((idealOutput - actualOutput) / idealOutput) * 100;
    } else {
      const idealOutput = amount * currentPrice;
      const actualOutput = expectedOutput;
      return ((idealOutput - actualOutput) / idealOutput) * 100;
    }
  }, [currentPrice, tradeAmount, tradeDirection, expectedOutput]);

  // 曲线数据
  const curveData = useMemo(() => {
    return generateCurveData(pool);
  }, [pool]);

  // 执行交易
  function executeTrade() {
    const amount = parseFloat(tradeAmount);
    if (!amount || amount <= 0) return;

    setIsTrading(true);

    setTimeout(() => {
      setPool(prev => {
        const newPool = { ...prev };

        if (tradeDirection === 'buy') {
          // 用 USDT 买 ETH
          const outputETH = calculateOutputAmount(amount, newPool.tokenB.reserve, newPool.tokenA.reserve);
          newPool.tokenA.reserve -= outputETH;
          newPool.tokenB.reserve += amount;
        } else {
          // 卖 ETH 换 USDT
          const outputUSDT = calculateOutputAmount(amount, newPool.tokenA.reserve, newPool.tokenB.reserve);
          newPool.tokenA.reserve += amount;
          newPool.tokenB.reserve -= outputUSDT;
        }

        return newPool;
      });

      setIsTrading(false);
    }, 300);
  }

  // 重置池子
  function resetPool() {
    setPool(INITIAL_POOL);
    setTradeAmount('1');
    setTradeDirection('buy');
  }

  // 巨鲸买入
  function whaleBuy() {
    setTradeAmount('50000');
    setTradeDirection('buy');

    setTimeout(() => {
      executeTrade();
    }, 500);
  }

  // 巨鲸砸盘
  function whaleSell() {
    setTradeAmount('100');
    setTradeDirection('sell');

    setTimeout(() => {
      executeTrade();
    }, 500);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <Link
        to="/"
        className="inline-flex items-center text-gray-400 hover:text-purple-400 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t('nav.home')}
      </Link>

      {/* Title & Reality Mapping */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
          {t('experiments.amm.title')}
        </h1>
        <p className="text-xl text-purple-400 font-medium mb-2">
          {t('experiments.amm.subtitle')}
        </p>
        <p className="text-gray-400">
          {t('experiments.amm.description')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Pool Visualization */}
        <div className="space-y-6">
          {/* AMM Curve */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4 text-center">AMM 定价曲线 (x · y = k)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={curveData}>
                <defs>
                  <linearGradient id="colorP" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis
                  dataKey="reserveA"
                  label={{ value: 'Token A 储备量', position: 'insideBottom', offset: -5, fill: '#999' }}
                  stroke="#999"
                />
                <YAxis
                  label={{ value: 'Token B 储备量', angle: -90, position: 'insideLeft', fill: '#999' }}
                  stroke="#999"
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333', borderRadius: '8px' }}
                  formatter={(value: number) => value.toFixed(2)}
                />
                <Area
                  type="monotone"
                  dataKey="reserveB"
                  stroke="#a855f7"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorP)"
                />
              </AreaChart>
            </ResponsiveContainer>

            {/* Current Point */}
            <div className="mt-4 text-center text-sm text-gray-400">
              当前点: ({pool.tokenA.reserve.toFixed(2)}, {pool.tokenB.reserve.toFixed(2)})
              <br />
              k = {(pool.tokenA.reserve * pool.tokenB.reserve).toLocaleString()}
            </div>
          </div>

          {/* Pool State */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4">流动性池状态</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-800/50 p-4 rounded-lg">
                <div className="text-sm text-gray-400 mb-1">{t('experiments.amm.tokenA')}</div>
                <div className="text-2xl font-bold text-cyan-400">
                  {pool.tokenA.reserve.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">{pool.tokenA.symbol}</div>
              </div>
              <div className="bg-gray-800/50 p-4 rounded-lg">
                <div className="text-sm text-gray-400 mb-1">{t('experiments.amm.tokenB')}</div>
                <div className="text-2xl font-bold text-purple-400">
                  {pool.tokenB.reserve.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">{pool.tokenB.symbol}</div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/30">
              <div className="text-sm text-gray-400">{t('experiments.amm.currentPrice')}</div>
              <div className="text-xl font-bold text-white">
                1 {pool.tokenA.symbol} = {currentPrice.toFixed(2)} {pool.tokenB.symbol}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Trade Controls */}
        <div className="space-y-6">
          {/* Trade Panel */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4">交易面板</h2>

            {/* Trade Type Selector */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setTradeDirection('buy')}
                className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                  tradeDirection === 'buy'
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                <TrendingUp className="w-4 h-4 inline mr-2" />
                {t('experiments.amm.buy')} {pool.tokenA.symbol}
              </button>
              <button
                onClick={() => setTradeDirection('sell')}
                className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                  tradeDirection === 'sell'
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                <TrendingDown className="w-4 h-4 inline mr-2" />
                {t('experiments.amm.sell')} {pool.tokenA.symbol}
              </button>
            </div>

            {/* Trade Amount Input */}
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">
                {tradeDirection === 'buy' ? `出售 ${pool.tokenB.symbol}` : `出售 ${pool.tokenA.symbol}`}
              </label>
              <input
                type="number"
                value={tradeAmount}
                onChange={(e) => setTradeAmount(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none text-white text-xl"
                placeholder="0.00"
              />
            </div>

            {/* Expected Output */}
            <div className="mb-4 p-4 bg-gray-800/50 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">
                {tradeDirection === 'buy' ? `获得 ${pool.tokenA.symbol}` : `获得 ${pool.tokenB.symbol}`}
              </div>
              <div className="text-2xl font-bold text-cyan-400">
                {expectedOutput.toFixed(4)}
              </div>
            </div>

            {/* Slippage Info */}
            {parseFloat(tradeAmount) > 0 && (
              <div className="mb-6 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="text-sm text-gray-400">{t('experiments.amm.slippage')}</div>
                <div className="text-lg font-bold text-yellow-400">
                  {slippage.toFixed(2)}%
                </div>
              </div>
            )}

            {/* Trade Button */}
            <button
              onClick={executeTrade}
              disabled={isTrading || !parseFloat(tradeAmount)}
              className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isTrading ? (
                <>
                  <RotateCcw className="w-5 h-5 animate-spin" />
                  交易中...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  执行交易
                </>
              )}
            </button>
          </div>

          {/* Whale Buttons */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-bold mb-4">一键演示</h2>
            <div className="space-y-3">
              <button
                onClick={whaleBuy}
                className="w-full py-3 bg-green-500/20 border border-green-500/50 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
              >
                🐋 {t('experiments.amm.whaleBuy')}
              </button>
              <button
                onClick={whaleSell}
                className="w-full py-3 bg-red-500/20 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
              >
                🐋 {t('experiments.amm.whaleSell')}
              </button>
            </div>
          </div>

          {/* Reset */}
          <button
            onClick={resetPool}
            className="w-full py-3 bg-gray-800 text-gray-400 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            重置池子
          </button>
        </div>
      </div>

      {/* Explanation Panel */}
      <div className="glass-card p-6 mt-8">
        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="flex items-center justify-between w-full mb-4"
        >
          <h2 className="text-xl font-bold">实验说明</h2>
          {showExplanation ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        <AnimatePresence>
          {showExplanation && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-6"
            >
              {/* What you did */}
              <div>
                <h3 className="font-bold text-cyan-400 mb-2">👉 {t('experiments.amm.whatYouDid')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.amm.explanationWhatYouDid')}
                </p>
              </div>

              {/* What happened */}
              <div>
                <h3 className="font-bold text-purple-400 mb-2">⚡ {t('experiments.amm.whatHappened')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.amm.explanationWhatHappened')}
                </p>
              </div>

              {/* Why */}
              <div>
                <h3 className="font-bold text-pink-400 mb-2">🤔 {t('experiments.amm.why')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.amm.explanationWhy')}
                </p>
              </div>

              {/* Real world meaning */}
              <div>
                <h3 className="font-bold text-yellow-400 mb-2">🌍 {t('experiments.amm.realWorldMeaning')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.amm.explanationRealWorld')}
                </p>
              </div>

              {/* Common misconceptions */}
              <div className="border-t border-white/10 pt-4">
                <h3 className="font-bold text-orange-400 mb-3">💡 {t('experiments.amm.commonMisconceptions')}</h3>
                <div className="space-y-2 text-sm">
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.amm.misconception1')}</p>
                    <p className="text-green-400">{t('experiments.amm.misconception1Fix')}</p>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.amm.misconception2')}</p>
                    <p className="text-green-400">{t('experiments.amm.misconception2Fix')}</p>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.amm.misconception3')}</p>
                    <p className="text-green-400">{t('experiments.amm.misconception3Fix')}</p>
                  </div>
                </div>
              </div>

              {/* Risk warning */}
              <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded">
                <h3 className="font-bold text-yellow-400 mb-2">⚠️ {t('experiments.amm.riskWarning')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.amm.riskText')}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
