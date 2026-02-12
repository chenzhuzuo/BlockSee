import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, TrendingUp, TrendingDown, RotateCcw, Play, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';

interface Position {
  type: 'long' | 'short';
  leverage: number;
  collateral: number;
  entryPrice: number;
  size: number;
  liquidationPrice: number;
}

interface PricePoint {
  time: string;
  price: number;
}

const INITIAL_PRICE = 50000;
const INITIAL_COLLATERAL = 10000;

// 计算清算价格
function calculateLiquidationPrice(
  positionType: 'long' | 'short',
  entryPrice: number,
  leverage: number
): number {
  if (positionType === 'long') {
    // 做多清算价 = 入场价 * (1 - 1/杠杆倍数 + 维持保证金率)
    // 假设维持保证金率为 0.5%
    return entryPrice * (1 - 1 / leverage + 0.005);
  } else {
    // 做空清算价 = 入场价 * (1 + 1/杠杆倍数 - 维持保证金率)
    return entryPrice * (1 + 1 / leverage - 0.005);
  }
}

// 计算未实现盈亏
function calculatePnL(
  positionType: 'long' | 'short',
  entryPrice: number,
  currentPrice: number,
  size: number
): number {
  if (positionType === 'long') {
    return (currentPrice - entryPrice) * size;
  } else {
    return (entryPrice - currentPrice) * size;
  }
}

// 生成价格模拟数据
function generatePriceData(
  basePrice: number,
  volatility: number,
  trend: 'up' | 'down' | 'sideways' = 'sideways'
): PricePoint[] {
  const data: PricePoint[] = [];
  let price = basePrice;

  for (let i = 0; i < 50; i++) {
    const trendBias = trend === 'up' ? 0.001 : trend === 'down' ? -0.001 : 0;
    const change = (Math.random() - 0.5 + trendBias) * volatility * price;
    price = Math.max(price + change, price * 0.5); // 防止价格为负或跌太多

    data.push({
      time: `${i}m`,
      price
    });
  }

  return data;
}

export default function LiquidationLab() {
  const { t } = useTranslation();
  const [position, setPosition] = useState<Position | null>(null);
  const [currentPrice, setCurrentPrice] = useState(INITIAL_PRICE);
  const [positionType, setPositionType] = useState<'long' | 'short'>('long');
  const [leverage, setLeverage] = useState(10);
  const [collateral, setCollateral] = useState(INITIAL_COLLATERAL);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isLiquidated, setIsLiquidated] = useState(false);
  const [showExplanation, setShowExplanation] = useState(true);
  const [priceHistory, setPriceHistory] = useState<PricePoint[]>([]);
  const [simulationStep, setSimulationStep] = useState(0);

  // 计算仓位大小
  const positionSize = useMemo(() => {
    if (!collateral || !leverage) return 0;
    return (collateral * leverage) / INITIAL_PRICE;
  }, [collateral, leverage]);

  // 计算清算价格
  const liquidationPrice = useMemo(() => {
    return calculateLiquidationPrice(positionType, INITIAL_PRICE, leverage);
  }, [positionType, leverage]);

  // 计算未实现盈亏
  const unrealizedPnL = useMemo(() => {
    if (!position) return 0;
    return calculatePnL(position.type, position.entryPrice, currentPrice, position.size);
  }, [position, currentPrice]);

  // 计算剩余保证金
  const marginRemaining = useMemo(() => {
    if (!position) return collateral;
    const remaining = position.collateral + unrealizedPnL;
    return Math.max(0, remaining);
  }, [position, unrealizedPnL, collateral]);

  // ROE (Return on Equity)
  const roe = useMemo(() => {
    if (!position || !position.collateral) return 0;
    return (unrealizedPnL / position.collateral) * 100;
  }, [position, unrealizedPnL]);

  // 开仓
  function openPosition() {
    const newPosition: Position = {
      type: positionType,
      leverage,
      collateral,
      entryPrice: INITIAL_PRICE,
      size: positionSize,
      liquidationPrice
    };

    setPosition(newPosition);
    setCurrentPrice(INITIAL_PRICE);
    setIsLiquidated(false);
    setSimulationStep(0);

    // 生成价格数据
    const trend = positionType === 'long' ? 'down' : 'up'; // 生成可能导致爆仓的趋势
    const priceData = generatePriceData(INITIAL_PRICE, 0.02, trend);
    setPriceHistory(priceData);
  }

  // 平仓
  function closePosition() {
    setPosition(null);
    setIsLiquidated(false);
    setSimulationStep(0);
  }

  // 重置
  function reset() {
    setPosition(null);
    setCurrentPrice(INITIAL_PRICE);
    setIsLiquidated(false);
    setSimulationStep(0);
    setCollateral(INITIAL_COLLATERAL);
    setLeverage(10);
  }

  // 开始模拟
  function startSimulation() {
    if (!position) return;
    setIsSimulating(true);
    setSimulationStep(0);
  }

  // 模拟价格变化
  useEffect(() => {
    if (!isSimulating || !position || simulationStep >= priceHistory.length) {
      if (simulationStep >= priceHistory.length && priceHistory.length > 0) {
        setIsSimulating(false);
      }
      return;
    }

    const timer = setTimeout(() => {
      const newPrice = priceHistory[simulationStep].price;
      setCurrentPrice(newPrice);
      setSimulationStep(simulationStep + 1);

      // 检查是否爆仓
      const liquidated = position.type === 'long'
        ? newPrice <= position.liquidationPrice
        : newPrice >= position.liquidationPrice;

      if (liquidated) {
        setIsLiquidated(true);
        setIsSimulating(false);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isSimulating, simulationStep, priceHistory, position]);

  // 图表数据
  const chartData = useMemo(() => {
    if (priceHistory.length === 0) return [];
    return priceHistory.slice(0, simulationStep || 1);
  }, [priceHistory, simulationStep]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <Link
        to="/"
        className="inline-flex items-center text-gray-400 hover:text-red-400 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t('nav.home')}
      </Link>

      {/* Title & Reality Mapping */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-red-400 to-orange-500 bg-clip-text text-transparent">
          {t('experiments.liquidation.title')}
        </h1>
        <p className="text-xl text-red-400 font-medium mb-2">
          {t('experiments.liquidation.subtitle')}
        </p>
        <p className="text-gray-400">
          {t('experiments.liquidation.description')}
        </p>
      </div>

      {/* Liquidation Alert */}
      <AnimatePresence>
        {isLiquidated && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-500/20 border-2 border-red-500 rounded-lg p-6 mb-8"
          >
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-8 h-8 text-red-500" />
              <h2 className="text-2xl font-bold text-red-500">{t('experiments.liquidation.liquidated')}</h2>
            </div>
            <p className="text-gray-300">
              价格触及清算线 ({position?.liquidationPrice.toFixed(2)})，你的仓位已被强制平仓。
              <br />
              你失去了所有保证金 ({collateral} USDT)。
            </p>
            <button
              onClick={reset}
              className="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              重新开始
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Price Chart */}
        <div className="space-y-6">
          {/* Price Chart */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">价格走势</h2>
              <div className="text-right">
                <div className="text-sm text-gray-400">{t('experiments.liquidation.currentPrice')}</div>
                <div className="text-2xl font-bold text-white">${currentPrice.toFixed(2)}</div>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis
                  dataKey="time"
                  stroke="#999"
                  tick={{ fill: '#999' }}
                />
                <YAxis
                  domain={['dataMin - 1000', 'dataMax + 1000']}
                  stroke="#999"
                  tick={{ fill: '#999' }}
                  tickFormatter={(value) => `$${value.toFixed(0)}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333', borderRadius: '8px' }}
                  formatter={(value: number) => `$${value.toFixed(2)}`}
                  labelStyle={{ color: '#999' }}
                />
                {/* Liquidation Line */}
                {position && (
                  <ReferenceLine
                    y={position.liquidationPrice}
                    stroke="#ef4444"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    label={{ value: '清算线', fill: '#ef4444', fontSize: 12 }}
                  />
                )}
                {/* Entry Price Line */}
                {position && (
                  <ReferenceLine
                    y={position.entryPrice}
                    stroke="#22c55e"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                    label={{ value: '入场价', fill: '#22c55e', fontSize: 12 }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#f97316"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Position Status */}
          {position && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold mb-4">仓位状态</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">仓位方向</div>
                  <div className={`text-xl font-bold ${position.type === 'long' ? 'text-green-400' : 'text-red-400'}`}>
                    {position.type === 'long' ? '📈 做多' : '📉 做空'}
                  </div>
                </div>
                <div className="bg-gray-800/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">杠杆倍数</div>
                  <div className="text-xl font-bold text-yellow-400">{position.leverage}x</div>
                </div>
                <div className="bg-gray-800/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">入场价格</div>
                  <div className="text-xl font-bold text-white">${position.entryPrice.toFixed(2)}</div>
                </div>
                <div className="bg-gray-800/50 p-4 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">清算价格</div>
                  <div className="text-xl font-bold text-red-400">${position.liquidationPrice.toFixed(2)}</div>
                </div>
              </div>

              {/* PnL */}
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg">
                <div className="text-sm text-gray-400 mb-1">{t('experiments.liquidation.pnl')}</div>
                <div className={`text-2xl font-bold ${unrealizedPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {unrealizedPnL >= 0 ? '+' : ''}${unrealizedPnL.toFixed(2)}
                </div>
                <div className="text-sm text-gray-400 mt-2">
                  ROE: <span className={roe >= 0 ? 'text-green-400' : 'text-red-400'}>{roe.toFixed(2)}%</span>
                </div>
              </div>

              {/* Margin Remaining */}
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">{t('experiments.liquidation.marginRemaining')}</span>
                  <span className={`text-lg font-bold ${marginRemaining < collateral * 0.2 ? 'text-red-400' : 'text-white'}`}>
                    ${marginRemaining.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <motion.div
                    className={`h-3 rounded-full ${marginRemaining < collateral * 0.2 ? 'bg-red-500' : marginRemaining < collateral * 0.5 ? 'bg-yellow-500' : 'bg-green-500'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(marginRemaining / collateral) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                {(marginRemaining / collateral) * 100 < 20 && (
                  <div className="text-xs text-red-400 mt-1 animate-pulse">⚠️ 保证金不足警告</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Controls */}
        <div className="space-y-6">
          {/* Position Setup */}
          {!position ? (
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold mb-4">开仓设置</h2>

              {/* Position Type */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setPositionType('long')}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    positionType === 'long'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  <TrendingUp className="w-4 h-4 inline mr-2" />
                  {t('experiments.liquidation.long')}
                </button>
                <button
                  onClick={() => setPositionType('short')}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    positionType === 'short'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  <TrendingDown className="w-4 h-4 inline mr-2" />
                  {t('experiments.liquidation.short')}
                </button>
              </div>

              {/* Leverage */}
              <div className="mb-6">
                <label className="block text-sm text-gray-400 mb-2">
                  {t('experiments.liquidation.leverage')}: {leverage}x
                </label>
                <input
                  type="range"
                  min="2"
                  max="100"
                  value={leverage}
                  onChange={(e) => setLeverage(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>2x</span>
                  <span>10x</span>
                  <span>25x</span>
                  <span>50x</span>
                  <span>100x</span>
                </div>
              </div>

              {/* Collateral */}
              <div className="mb-6">
                <label className="block text-sm text-gray-400 mb-2">
                  {t('experiments.liquidation.collateral')} (USDT)
                </label>
                <input
                  type="number"
                  value={collateral}
                  onChange={(e) => setCollateral(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-gray-800 border border-white/10 rounded-lg focus:border-red-500 focus:outline-none text-white text-xl"
                  min="100"
                  step="100"
                />
              </div>

              {/* Estimated Position Info */}
              <div className="p-4 bg-gray-800/50 rounded-lg mb-6">
                <div className="text-sm text-gray-400">仓位大小</div>
                <div className="text-xl font-bold text-white">
                  ${(collateral * leverage).toFixed(2)}
                </div>
                <div className="text-sm text-gray-400 mt-3">预估清算价</div>
                <div className="text-lg font-bold text-red-400">
                  ${liquidationPrice.toFixed(2)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {positionType === 'long'
                    ? `价格需要跌到 ${((1 - liquidationPrice / INITIAL_PRICE) * 100).toFixed(1)}%`
                    : `价格需要涨到 ${((liquidationPrice / INITIAL_PRICE - 1) * 100).toFixed(1)}%`
                  }
                </div>
              </div>

              {/* Open Position Button */}
              <button
                onClick={openPosition}
                className="w-full py-4 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold rounded-lg hover:from-red-600 hover:to-orange-600 transition-all"
              >
                <Play className="w-5 h-5 inline mr-2" />
                {t('experiments.liquidation.openPosition')}
              </button>
            </div>
          ) : (
            <div className="glass-card p-6">
              <h2 className="text-lg font-bold mb-4">模拟控制</h2>

              {/* Simulation Status */}
              <div className="p-4 bg-gray-800/50 rounded-lg mb-6">
                <div className="text-sm text-gray-400 mb-2">模拟进度</div>
                <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
                  <motion.div
                    className="h-2 rounded-full bg-orange-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${(simulationStep / priceHistory.length) * 100}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
                <div className="text-xs text-gray-500">
                  {simulationStep} / {priceHistory.length} 步
                </div>
              </div>

              {/* Controls */}
              <div className="space-y-3">
                {!isLiquidated && (
                  <button
                    onClick={startSimulation}
                    disabled={isSimulating}
                    className="w-full py-3 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5" />
                    {isSimulating ? '模拟中...' : t('experiments.liquidation.simulatePrice')}
                  </button>
                )}

                <button
                  onClick={closePosition}
                  className="w-full py-3 bg-gray-700 text-white font-medium rounded-lg hover:bg-gray-600 transition-colors"
                >
                  {t('experiments.liquidation.closePosition')}
                </button>

                <button
                  onClick={reset}
                  className="w-full py-3 bg-gray-800 text-gray-400 font-medium rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  重置
                </button>
              </div>

              {/* Risk Warning */}
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <div className="flex items-center gap-2 text-red-400 font-medium mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  风险提示
                </div>
                <p className="text-xs text-gray-400">
                  当前设置下，价格波动 {((1 - liquidationPrice / INITIAL_PRICE) * 100).toFixed(1)}% 即可触发爆仓。
                  真实交易中，高杠杆是新手亏损的主要原因。
                </p>
              </div>
            </div>
          )}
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
                <h3 className="font-bold text-cyan-400 mb-2">👉 {t('experiments.liquidation.whatYouDid')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.liquidation.explanationWhatYouDid')}
                </p>
              </div>

              {/* What happened */}
              <div>
                <h3 className="font-bold text-purple-400 mb-2">⚡ {t('experiments.liquidation.whatHappened')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.liquidation.explanationWhatHappened')}
                </p>
              </div>

              {/* Why */}
              <div>
                <h3 className="font-bold text-pink-400 mb-2">🤔 {t('experiments.liquidation.why')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.liquidation.explanationWhy')}
                </p>
              </div>

              {/* Real world meaning */}
              <div>
                <h3 className="font-bold text-yellow-400 mb-2">🌍 {t('experiments.liquidation.realWorldMeaning')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.liquidation.explanationRealWorld')}
                </p>
              </div>

              {/* Common misconceptions */}
              <div className="border-t border-white/10 pt-4">
                <h3 className="font-bold text-orange-400 mb-3">💡 {t('experiments.liquidation.commonMisconceptions')}</h3>
                <div className="space-y-2 text-sm">
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.liquidation.misconception1')}</p>
                    <p className="text-green-400">{t('experiments.liquidation.misconception1Fix')}</p>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.liquidation.misconception2')}</p>
                    <p className="text-green-400">{t('experiments.liquidation.misconception2Fix')}</p>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.liquidation.misconception3')}</p>
                    <p className="text-green-400">{t('experiments.liquidation.misconception3Fix')}</p>
                  </div>
                </div>
              </div>

              {/* Risk warning */}
              <div className="bg-red-500/10 border border-red-500/30 p-4 rounded">
                <h3 className="font-bold text-red-400 mb-2">⚠️ {t('experiments.liquidation.riskWarning')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.liquidation.riskText')}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
