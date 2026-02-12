import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Pickaxe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgress } from '../../hooks/useProgress';

// SHA-256 实现
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

// 双重 SHA-256 (比特币使用的算法)
async function doubleSha256(message: string): Promise<string> {
  const firstHash = await sha256(message);
  return await sha256(firstHash);
}

// 计算默克尔根
async function calculateMerkleRoot(transactions: string[]): Promise<string> {
  if (transactions.length === 0) return '0'.repeat(64);
  if (transactions.length === 1) return await sha256(transactions[0]);

  let hashes = await Promise.all(transactions.map(tx => sha256(tx)));

  while (hashes.length > 1) {
    const newLevel: string[] = [];
    for (let i = 0; i < hashes.length; i += 2) {
      const left = hashes[i];
      const right = i + 1 < hashes.length ? hashes[i + 1] : hashes[i];
      newLevel.push(await sha256(left + right));
    }
    hashes = newLevel;
  }

  return hashes[0];
}

interface BTCBlock {
  height: number;
  version: number;
  prevHash: string;
  merkleRoot: string;
  timestamp: number;
  bits: number;
  nonce: number;
  hash: string;
  transactions: string[];
}

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '矿工到底在"挖"什么？', concept: '理解挖矿的本质' },
  { id: 1, question: '为什么挖矿需要消耗大量算力？', concept: '工作量证明机制' },
];

export default function Mining04() {
  const { markModuleStarted } = useProgress();
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);

  // 前一个区块（创世区块）
  const [prevBlock] = useState<BTCBlock>({
    height: 0,
    version: 1,
    prevHash: '0'.repeat(64),
    merkleRoot: '8c14f0fb3cf995d72a34a8d3e5c1f4cd3db7c6e9b3b4c4f9a8d6d5c4b3a2918',
    timestamp: 1231469665,
    bits: 0x1d00ffff,
    nonce: 2083236893,
    hash: '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f', // 真实的创世区块Hash
    transactions: [
      '创世交易：奖励中本聪 50 BTC'
    ]
  });

  // 当前要挖的新区块
  const [block, setBlock] = useState<BTCBlock>({
    height: 1,
    version: 1,
    prevHash: '', // 将设置为前区块的hash
    merkleRoot: '',
    timestamp: Math.floor(Date.now() / 1000),
    bits: 0x1d00ffff,
    nonce: 0,
    hash: '',
    transactions: [
      'Alice -> Bob: 5 BTC',
      'Bob -> Carol: 2 BTC',
      'Carol -> Dave: 1 BTC'
    ]
  });

  const [miningNonce, setMiningNonce] = useState(0);
  const [isMining, setIsMining] = useState(false);
  const [miningComplete, setMiningComplete] = useState(false);
  const [summaryMode, setSummaryMode] = useState(false);
  const [targetZeros, setTargetZeros] = useState(2);

  // 标记模块开始
  useEffect(() => {
    markModuleStarted('mining-04');
  }, [markModuleStarted]);

  // 计算区块 Hash
  const calculateBlockHash = async (blockData: BTCBlock): Promise<string> => {
    const header = `${blockData.version}${blockData.prevHash}${blockData.merkleRoot}${blockData.timestamp}${blockData.bits}${blockData.nonce}`;
    return await doubleSha256(header);
  };

  // 初始化新区块
  useEffect(() => {
    const initBlock = async () => {
      const merkleRoot = await calculateMerkleRoot(block.transactions);
      const hash = await calculateBlockHash({ ...block, merkleRoot, nonce: 0, prevHash: prevBlock.hash });
      setBlock(prev => ({ ...prev, merkleRoot, hash, prevHash: prevBlock.hash }));
    };
    initBlock();
  }, [prevBlock.hash]);

  // 挖矿模拟
  const simulateMining = async () => {
    setIsMining(true);
    setMiningComplete(false);
    const targetPrefix = '0'.repeat(targetZeros);

    for (let nonce = 0; nonce < 50000; nonce++) {
      const testBlock = { ...block, nonce };
      const testHash = await calculateBlockHash(testBlock);

      if (nonce % 100 === 0) {
        setMiningNonce(nonce);
        setBlock(prev => ({ ...prev, nonce, hash: testHash }));
        await new Promise(resolve => setTimeout(resolve, 1));
      }

      if (testHash.startsWith(targetPrefix)) {
        setBlock(prev => ({ ...prev, nonce, hash: testHash }));
        setMiningComplete(true);
        setIsMining(false);
        return;
      }
    }

    setIsMining(false);
    alert('未找到符合条件的 Hash (模拟次数受限)');
  };

  // 格式化时间戳
  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleString('zh-CN');
  };

  // 动态解释
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        if (miningComplete) {
          return `成功挖出区块 #${block.height}！经过 ${miningNonce} 次尝试，找到了以 ${targetZeros} 个0开头的 Hash。这个新区块的"前区块Hash"字段引用了区块 #${prevBlock.height}，形成了区块链。`
        }
        if (isMining) {
          return `正在挖矿区块 #${block.height}...已尝试 ${miningNonce} 次。新区块必须包含前区块的Hash，这确保了所有区块都是串联的。谁先找到符合条件的Hash，谁就能将新区块添加到链上。`
        }
        return `矿工不是从零开始，而是在前一个区块的基础上继续！新区块必须包含前区块的Hash作为"前区块Hash"字段。点击"开始挖矿"，看看如何挖出区块 #${block.height}。`;

      case 1:
        return `为什么需要消耗大量算力？因为寻找符合条件的Hash完全靠"碰运气"！理论上可能第1次就找到，也可能需要尝试数亿次。平均来说，${targetZeros}个0需要尝试约 16^${targetZeros} 次。这就是比特币的"工作量证明"—证明你付出了计算成本。`;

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
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center">
              <Pickaxe className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚理解了挖矿的本质</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>"挖矿"就是从地下挖出比特币</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>矿工在解决数学难题，寻找某种规律</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>你尝试不断改变 Nonce 值</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>直到找到以特定数量0开头的Hash</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>这个过程完全靠运气（暴力尝试），没有技巧</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>找到后，新区块链接到前一个区块上</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white">挖矿 = 争夺记账权的过程</p>
                <p className="text-sm text-gray-400">矿工通过消耗算力来证明：</p>
                <div className="space-y-2 mt-3">
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-green-500/20 flex items-center gap-3">
                    <span className="text-green-400 text-xl">⚡</span>
                    <div className="text-white text-sm">我付出了真实的计算成本</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-green-500/20 flex items-center gap-3">
                    <span className="text-green-400 text-xl">🔐</span>
                    <div className="text-white text-sm">我找到了符合条件的Hash</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-green-500/20 flex items-center gap-3">
                    <span className="text-green-400 text-xl">📝</span>
                    <div className="text-white text-sm">我有权将新区块添加到区块链</div>
                  </div>
                </div>
                <p className="text-sm text-green-400 font-medium mt-2">✨ 这就是"工作量证明"（Proof of Work）</p>
              </div>
            </div>

            <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-orange-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p>挖矿的<strong>三个关键作用</strong>：</p>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  <div className="bg-gray-900/50 rounded-lg p-3 text-center border border-orange-500/20">
                    <div className="text-orange-400 text-xs font-bold mb-1">发行新币</div>
                    <div className="text-gray-400 text-xs">奖励矿工的投入</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 text-center border border-orange-500/20">
                    <div className="text-orange-400 text-xs font-bold mb-1">确认交易</div>
                    <div className="text-gray-400 text-xs">打包交易到区块</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 text-center border border-orange-500/20">
                    <div className="text-orange-400 text-xs font-bold mb-1">保护网络</div>
                    <div className="text-gray-400 text-xs">防止51%攻击</div>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mt-3">算力越高 → 找到Hash概率越大 → 但竞争也更激烈</p>
              </div>
            </div>
          </div>

          <div className="py-8 border-t border-white/10">
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => { setSummaryMode(false); setCurrentStep(0); setMiningComplete(false); setBlock(prev => ({ ...prev, nonce: 0 })); }}
                className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重新探索
              </button>
              <Link
                to="/halving-05"
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                继续学习：减半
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
    <div className="h-screen bg-gradient-to-br from-gray-900 via-orange-900/20 to-black flex flex-col overflow-hidden">
      {/* 问题栏 */}
      <div className="flex-shrink-0 bg-gradient-to-r from-orange-500/10 to-red-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            ⛏️ {step.question}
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
            {/* 步骤 0: 挖矿演示 */}
            {currentStep === 0 && (
              <div className="space-y-4">
                {/* 顶部控制栏 */}
                <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-400">挖矿难度：</span>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4].map(zeros => (
                          <button
                            key={zeros}
                            onClick={() => setTargetZeros(zeros)}
                            disabled={isMining}
                            className={`px-4 py-2 rounded-lg font-mono text-sm ${
                              targetZeros === zeros
                                ? 'bg-orange-500 text-white'
                                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                            } ${isMining ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {zeros}个0
                          </button>
                        ))}
                      </div>
                    </div>
                    {!isMining && !miningComplete && (
                      <button
                        onClick={simulateMining}
                        className="px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center gap-2"
                      >
                        <Pickaxe className="w-4 h-4" />
                        开始挖矿
                      </button>
                    )}
                  </div>
                </div>

                {/* 主体：左右布局 */}
                <div className="grid md:grid-cols-[240px_1fr] gap-4">
                  {/* 左侧：区块列表 */}
                  <div className="bg-gray-800/30 border border-gray-700 rounded-xl overflow-hidden">
                    <div className="bg-gray-700/50 px-3 py-2 border-b border-gray-700">
                      <h4 className="text-sm font-bold text-white">区块列表</h4>
                    </div>
                    <div className="p-2 space-y-2">
                      {/* 前区块 */}
                      <div className="bg-gray-900/30 rounded-lg p-3 border-2 border-green-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-green-400 font-bold">区块 #{prevBlock.height}</span>
                          <span className="text-xs bg-green-500/20 px-2 py-0.5 rounded text-green-400">已确认</span>
                        </div>
                        <div className="text-gray-400 text-xs font-mono break-all">{prevBlock.hash}</div>
                      </div>

                      {/* 链接箭头 */}
                      <div className="flex items-center justify-center py-1">
                        <motion.div
                          animate={{ y: [0, -3, 0] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="text-orange-400 text-xl"
                        >
                          ↓
                        </motion.div>
                      </div>

                      {/* 当前区块 */}
                      <div className={`rounded-lg p-3 border-2 transition-colors ${miningComplete ? 'bg-green-500/10 border-green-500' : isMining ? 'bg-orange-500/10 border-orange-500 animate-pulse' : 'bg-gray-900/50 border-gray-700'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`font-bold ${miningComplete ? 'text-green-400' : isMining ? 'text-orange-400' : 'text-gray-400'}`}>区块 #{block.height}</span>
                          {miningComplete && (
                            <span className="text-xs bg-green-500/20 px-2 py-0.5 rounded text-green-400">✓</span>
                          )}
                        </div>
                        <div className={`text-xs font-mono break-all ${miningComplete ? 'text-green-400' : isMining ? 'text-orange-400' : 'text-gray-500'}`}>
                          {block.hash || '计算中...'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 右侧：区块详情 */}
                  <div className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
                    <div className="bg-gray-700/50 px-4 py-2 border-b border-gray-700">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">⛏️</span>
                          <span className="text-lg font-bold text-white">区块 #{block.height}</span>
                        </div>
                        {miningComplete && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="px-3 py-1 bg-green-500/20 border border-green-500 rounded text-green-400 text-xs font-bold"
                          >
                            ✓ 挖矿成功
                          </motion.div>
                        )}
                      </div>
                    </div>

                    <div className="p-4">
                      <table className="w-full">
                        <tbody className="divide-y divide-gray-700">
                          <tr>
                            <td className="py-2 text-xs text-gray-500 w-32">区块 Hash</td>
                            <td className={`py-2 text-xs font-mono break-all ${miningComplete ? 'text-green-400' : isMining ? 'text-orange-400' : 'text-gray-400'}`}>
                              {block.hash}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">确认状态</td>
                            <td className="py-2 text-xs">
                              {miningComplete ? (
                                <span className="text-green-400 font-bold">已确认</span>
                              ) : isMining ? (
                                <span className="text-orange-400">挖矿中...</span>
                              ) : (
                                <span className="text-gray-500">未确认</span>
                              )}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">时间戳</td>
                            <td className="py-2 text-xs text-white">{formatTimestamp(block.timestamp)}</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">高度</td>
                            <td className="py-2 text-xs text-white font-mono">{block.height}</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">矿工</td>
                            <td className="py-2 text-xs text-gray-400">你（模拟）</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">难度目标</td>
                            <td className="py-2 text-xs text-white font-mono">0x{block.bits.toString(16).toUpperCase()}</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">Bits</td>
                            <td className="py-2 text-xs text-white font-mono">0x{block.bits.toString(16).toUpperCase()}</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">大小</td>
                            <td className="py-2 text-xs text-white font-mono">~{block.transactions.length * 250} bytes</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">版本</td>
                            <td className="py-2 text-xs text-white font-mono">{block.version}</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">Nonce</td>
                            <td className="py-2 text-xs font-mono">
                              <span className={`font-bold ${miningComplete ? 'text-green-400' : isMining ? 'text-orange-400' : 'text-white'}`}>
                                {block.nonce.toLocaleString()}
                              </span>
                              {isMining && <span className="text-orange-400 ml-2 animate-pulse">⛏️</span>}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">前区块 Hash</td>
                            <td className="py-2 text-xs font-mono break-all text-green-400">
                              {block.prevHash}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500">默克尔根</td>
                            <td className="py-2 text-xs font-mono break-all text-purple-400">
                              {block.merkleRoot}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-2 text-xs text-gray-500" colSpan={2}>交易列表</td>
                          </tr>
                          {block.transactions.map((tx, i) => (
                            <tr key={i}>
                              <td className="py-2 pl-4" colSpan={2}>
                                <div className="bg-gray-900/50 rounded p-2 border border-gray-700">
                                  <div className="text-gray-400 text-xs font-mono">{tx}</div>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* 挖矿进度 */}
                {isMining && (
                  <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-orange-300 text-sm font-bold">⛏️ 正在挖矿...</span>
                      <span className="text-orange-300 text-sm">{miningNonce.toLocaleString()} 次尝试</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((miningNonce / 10000) * 100, 100)}%` }}
                        className="bg-gradient-to-r from-orange-500 to-red-500 h-3 rounded-full"
                      />
                    </div>
                  </div>
                )}

                {miningComplete && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-green-500/10 border border-green-500/30 rounded-xl p-4"
                  >
                    <p className="text-green-300 text-sm font-bold mb-2">🎉 成功挖出区块 #{block.height}!</p>
                    <p className="text-green-300/80 text-xs">
                      经过 {miningNonce.toLocaleString()} 次尝试，在 Nonce = {block.nonce} 时找到符合条件的 Hash
                    </p>
                  </motion.div>
                )}
              </div>
            )}

            {/* 步骤 1: 算力竞争 */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">为什么挖矿需要大量算力？</h3>
                  <div className="space-y-4 text-gray-300">
                    <p>
                      因为寻找符合条件的 Hash 是<strong className="text-orange-400">完全随机的</strong>！
                    </p>
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <p className="text-sm mb-2">概率分析：</p>
                      <ul className="space-y-2 text-sm font-mono">
                        <li>• 1个0开头：1/16 概率，平均16次尝试</li>
                        <li>• 2个0开头：1/256 概率，平均256次尝试</li>
                        <li>• 3个0开头：1/4096 概率，平均4096次尝试</li>
                        <li>• 4个0开头：1/65536 概率，平均65536次尝试</li>
                        <li className="text-orange-400">• 比特币实际：约19个0开头，需要天文数字级别的尝试！</li>
                      </ul>
                    </div>
                    <p>
                      矿工没有任何技巧，只能<strong className="text-red-400">暴力尝试</strong>不同的 Nonce 值。算力越高=每秒尝试次数越多=找到 Hash 的概率越大。
                    </p>
                    <p>
                      这就是"工作量证明"——你必须付出真实的计算成本（电力、硬件），无法伪造。
                    </p>
                  </div>
                </div>

                <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-orange-400 mb-3">💡 关键理解</h3>
                  <p className="text-gray-300 leading-relaxed">
                    挖矿不是在创造比特币，而是在<strong>争夺记账权</strong>。找到符合条件 Hash 的矿工获得：
                    <br />• <span className="text-green-400">区块奖励</span>（新生成的比特币）
                    <br />• <span className="text-green-400">交易手续费</span>（区块内所有交易的费用）
                  </p>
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
            key={`explanation-${currentStep}-${miningComplete}`}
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
          <Link to="/block-02" className="flex items-center text-gray-400 hover:text-orange-400 transition-colors">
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
                    index === currentStep ? 'bg-gradient-to-r from-orange-500 to-red-500 w-6' :
                    index < currentStep ? 'bg-orange-500' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            挖矿是什么 (04/04)
          </div>
        </div>
      </div>
    </div>
  );
}
