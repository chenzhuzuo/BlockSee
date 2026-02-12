import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Link2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// SHA-256 实现（双 SHA-256，比特币使用）
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

// 双重 SHA-256（比特币真实使用）
async function doubleSha256(message: string): Promise<string> {
  const firstHash = await sha256(message);
  return await sha256(firstHash);
}

interface Step {
  id: number;
  question: string;
  concept: string;
}

interface BTCBlock {
  height: number;
  version: number;
  prevHash: string;
  merkleRoot: string;
  timestamp: number;
  bits: number; // 难度目标
  nonce: number; // 随机数
  hash: string;
  transactions: string[];
  changed: boolean;
}

const STEPS: Step[] = [
  // Hash 部分 (0-2)
  { id: 0, question: '数字世界里，如何证明"这个文件就是这个文件"？', concept: 'Hash：数据的唯一指纹' },
  { id: 1, question: '如果只改一个字，Hash 会变吗？', concept: '雪崩效应：微小的变化，完全不同的结果' },
  { id: 2, question: '能从 Hash 反推出原始数据吗？', concept: '单向不可逆：只能验证，不能解密' },

  // 区块部分 (3-4)
  { id: 3, question: '比特币区块里到底有什么？', concept: 'BTC 区块的真实结构' },
  { id: 4, question: '矿工是如何"挖出"区块的？', concept: '工作量证明：PoW 挖矿机制' },

  // 区块链部分 (5-6)
  { id: 5, question: '如何让所有区块"串"起来，无法被单独篡改？', concept: '链式连接：每个区块都锁住前一个区块' },
  { id: 6, question: '如果改了一个区块，整条链会怎样？', concept: '级联效应：改一个，全链皆知' },
];

// 初始化创世区块和后续区块
function createGenesisBlock(): BTCBlock {
  return {
    height: 0,
    version: 1,
    prevHash: '0'.repeat(64),
    merkleRoot: '',
    timestamp: Math.floor(Date.now() / 1000),
    bits: 0x1d00ffff, // 比特币初始难度
    nonce: 0,
    hash: '',
    transactions: ['创世区块: Coinbase -> 50 BTC'],
    changed: false
  };
}

function createBlock(height: number, prevHash: string, transactions: string[]): BTCBlock {
  return {
    height,
    version: 1,
    prevHash,
    merkleRoot: '',
    timestamp: Math.floor(Date.now() / 1000),
    bits: 0x1d00ffff,
    nonce: 0,
    hash: '',
    transactions,
    changed: false
  };
}

export default function BlockchainIntro() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);

  // Hash 相关状态
  const [hashInput, setHashInput] = useState('hello blockchain');
  const [hash, setHash] = useState('');
  const [prevHash, setPrevHash] = useState('');
  const [changedIndices, setChangedIndices] = useState<number[]>([]);

  // 区块相关状态
  const [miningNonce, setMiningNonce] = useState(0);
  const [isMining, setIsMining] = useState(false);
  const [miningResult, setMiningResult] = useState<{ nonce: number; hash: string } | null>(null);

  // 区块链相关状态
  const [blocks, setBlocks] = useState<BTCBlock[]>([
    createGenesisBlock(),
    createBlock(1, '', ['Alice -> Bob: 5 BTC']),
    createBlock(2, '', ['Bob -> Carol: 2 BTC']),
    createBlock(3, '', ['Carol -> Dave: 1 BTC']),
  ]);
  const [editingBlock, setEditingBlock] = useState<number | null>(null);

  const [summaryMode, setSummaryMode] = useState(false);

  // Hash 计算（使用单次 SHA-256 用于演示）
  useEffect(() => {
    const calculate = async () => {
      try {
        const newHash = await sha256(hashInput);
        if (prevHash && newHash !== prevHash && currentStep === 1) {
          const indices: number[] = [];
          const len = Math.max(prevHash.length, newHash.length);
          for (let i = 0; i < len; i++) {
            if (prevHash[i] !== newHash[i]) {
              indices.push(i);
            }
          }
          setChangedIndices(indices);
        }
        setPrevHash(newHash);
        setHash(newHash);
      } catch (error) {
        console.error('Hash calculation failed:', error);
      }
    };
    calculate();
  }, [hashInput, currentStep]);

  // 计算区块的 Merkle Root（简化版：对交易内容进行 Hash）
  async function calculateMerkleRoot(transactions: string[]): Promise<string> {
    if (transactions.length === 0) return await sha256('');
    if (transactions.length === 1) return await sha256(transactions[0]);

    // 简化版：将所有交易连接后 Hash
    const combined = transactions.join('|');
    return await sha256(combined);
  }

  // 计算区块 Hash（比特币真实算法：双 SHA-256）
  async function calculateBlockHash(block: BTCBlock): Promise<string> {
    const header = `${block.version}${block.prevHash}${block.merkleRoot}${block.timestamp}${block.bits}${block.nonce}`;
    return await doubleSha256(header);
  }

  // 初始化区块链
  useEffect(() => {
    const initChain = async () => {
      const newBlocks = await Promise.all(blocks.map(async (block) => {
        const merkleRoot = await calculateMerkleRoot(block.transactions);
        const updatedBlock = { ...block, merkleRoot };
        updatedBlock.hash = await calculateBlockHash(updatedBlock);
        return updatedBlock;
      }));

      // 设置 prevHash
      for (let i = 0; i < newBlocks.length; i++) {
        if (i > 0) {
          newBlocks[i].prevHash = newBlocks[i - 1].hash;
          newBlocks[i].hash = await calculateBlockHash(newBlocks[i]);
        }
      }

      setBlocks(newBlocks);
    };
    initChain();
  }, []);

  // 修改区块链区块
  async function updateBlock(height: number, newTransactions: string[]) {
    const newBlocks = blocks.map(b => {
      if (b.height === height) {
        return { ...b, transactions: newTransactions, changed: true };
      }
      if (b.height > height) {
        return { ...b, changed: true };
      }
      return b;
    });

    // 重新计算从变化区块开始的链
    for (let i = height; i < newBlocks.length; i++) {
      const block = newBlocks[i];
      block.merkleRoot = await calculateMerkleRoot(block.transactions);
      block.hash = await calculateBlockHash(block);
      if (i < newBlocks.length - 1) {
        newBlocks[i + 1].prevHash = block.hash;
      }
    }

    setBlocks(newBlocks);
  }

  // 模拟挖矿
  async function simulateMining() {
    setIsMining(true);
    setMiningResult(null);

    const targetBlock = blocks[1]; // 使用第1个区块演示
    let nonce = 0;
    const targetPrefix = '0000'; // 简化的难度目标

    // 异步执行挖矿
    const mine = async () => {
      for (nonce = 0; nonce < 100000; nonce++) {
        const testBlock = { ...targetBlock, nonce };
        testBlock.merkleRoot = await calculateMerkleRoot(targetBlock.transactions);
        const testHash = await calculateBlockHash(testBlock);

        if (nonce % 1000 === 0) {
          setMiningNonce(nonce);
        }

        if (testHash.startsWith(targetPrefix)) {
          return { nonce, hash: testHash };
        }
      }
      return null;
    };

    const result = await mine();
    if (result) {
      setMiningResult(result);
    }
    setIsMining(false);
  }

  // 动态解释
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return '在数字世界，我们需要一种方法来"唯一识别"任何数据。Hash 就是这个方法——它把任意长度的数据转换成固定长度的"指纹"。试着修改输入...';

      case 1:
        if (changedIndices.length > 0) {
          const percentage = ((changedIndices.length / 64) * 100).toFixed(0);
          return `看到了吗？你只改了一点，但 ${percentage}% 的 Hash 字符都变了！这就是"雪崩效应"——输入的微小变化会导致输出的完全不同。`;
        }
        return '试着修改上面的输入内容，哪怕只改一个字，观察 Hash 的变化...';

      case 2:
        return 'Hash 就像碎纸机——只能碎不能还原。你无法从 Hash 值反推出原始输入。这就是"单向不可逆"特性，让 Hash 成为验证而非加密的工具。';

      case 3:
        return '比特币区块包含：版本号、前一区块 Hash、Merkle Root（交易树根）、时间戳、难度目标、随机数。区块头通过双 SHA-256 计算出本区块 Hash。';

      case 4:
        if (miningResult) {
          return `找到了！随机数 ${miningResult.nonce} 产生的 Hash 是 ${miningResult.hash.slice(0, 16)}...，满足了难度要求！这就是"挖矿"的过程。`;
        }
        if (isMining) {
          return `正在尝试不同的随机数...已尝试 ${miningNonce} 次。矿工需要不断改变随机数，直到找到满足难度目标的 Hash。`;
        }
        return '点击"开始挖矿"按钮，模拟矿工通过改变随机数来寻找符合条件的 Hash。这需要大量计算，就是"工作量证明"！';

      case 5:
        return '区块链就是把区块用 Hash "串"起来。每个区块都包含前一个区块的 Hash。这样，任何一环断裂，整条链都能被检测到。';

      case 6:
        const changedBlock = blocks.find(b => b.changed);
        if (changedBlock) {
          const affectedCount = blocks.filter(b => b.height >= changedBlock.height).length;
          return `你修改了 Block #${changedBlock.height}，后面 ${affectedCount} 个区块的 Hash 全都变了！这就是"级联效应"——改一个，全链皆知。`;
        }
        return '点击任意区块的交易数据，修改它，观察整条链如何响应...';

      default:
        return '';
    }
  }

  // 生成认知闭环总结
  function generateSummary() {
    return {
      mainConcept: '区块链 = 用 Hash 串联的不可篡改历史记录',
      observations: [
        '理解了 Hash 是数据的唯一指纹',
        '见证了雪崩效应：微小的改动导致 Hash 完全改变',
        '学会了比特币区块的真实结构：版本、前一区块 Hash、Merkle Root、时间戳、难度、随机数',
        '体验了挖矿过程：通过改变随机数寻找满足难度目标的 Hash',
        '理解了区块链的链式连接和级联效应'
      ],
      keyInsight: '区块链的不可篡改性来自于三层机制：1) Hash 的唯一性和雪崩效应 2) 比特币区块的工作量证明（挖矿） 3) 链式连接的级联效应。任何篡改都需要重新计算所有后续区块，这在计算上几乎不可能。',
      application: '比特币通过这种机制实现了无需信任第三方的去中心化货币系统——任何人都能验证交易，没有人能伪造历史记录，这就是为什么比特币能安全运行 10+ 年。'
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
    const summary = generateSummary();
    return (
      <div className="h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex flex-col items-center justify-center px-4 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-3xl w-full"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-cyan-400 via-purple-400 to-pink-500 rounded-2xl flex items-center justify-center">
              <Link2 className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">认知闭环</h2>
            <p className="text-gray-400">你刚刚探索了比特币的核心原理</p>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-cyan-500/20 via-purple-500/20 to-pink-500/20 border border-cyan-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-cyan-400 mb-3">🎯 核心概念</h3>
              <p className="text-xl text-white font-medium">{summary.mainConcept}</p>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-3">📝 你的发现</h3>
              <ul className="space-y-2">
                {summary.observations.map((obs, i) => (
                  <li key={i} className="text-gray-300 flex items-start gap-2">
                    <span className="text-cyan-400">•</span>
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-3">💡 关键认知</h3>
              <p className="text-gray-300 leading-relaxed">{summary.keyInsight}</p>
            </div>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-purple-400 mb-3">🚀 实际应用</h3>
              <p className="text-gray-300 leading-relaxed">{summary.application}</p>
            </div>
          </div>

          <div className="flex gap-4 justify-center mt-12">
            <button
              onClick={() => { setSummaryMode(false); setCurrentStep(0); }}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              重新探索
            </button>
            <Link
              to="/experiments/hash-block"
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              深入学习：多节点共识
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const step = STEPS[currentStep];
  const explanation = getDynamicExplanation();

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-cyan-900/20 to-black flex flex-col overflow-hidden">
      {/* 问题栏 */}
      <div className="flex-shrink-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl md:text-2xl font-bold text-white">
              💭 {step.question}
            </h1>
            <div className="text-sm text-gray-400">
              {currentStep + 1} / {STEPS.length}
            </div>
          </div>
          {/* 进度条 */}
          <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
            <motion.div
              className="bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* 概念标签 */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <span className={`text-sm font-medium ${
            currentStep < 3 ? 'text-cyan-400' :
            currentStep < 5 ? 'text-purple-400' :
            'text-pink-400'
          }`}>
            → {step.concept}
          </span>
          <div className="flex gap-2">
            {currentStep < 3 && (
              <span className="text-xs px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400">Hash 基础</span>
            )}
            {currentStep >= 3 && currentStep < 5 && (
              <span className="text-xs px-2 py-1 bg-purple-500/20 border border-purple-500/30 rounded text-purple-400">BTC 区块</span>
            )}
            {currentStep >= 5 && (
              <span className="text-xs px-2 py-1 bg-pink-500/20 border border-pink-500/30 rounded text-pink-400">区块链</span>
            )}
          </div>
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
            className="w-full max-w-5xl"
          >
            {/* Hash 部分 (0-2) */}
            {currentStep >= 0 && currentStep <= 2 && (
              <div className="grid md:grid-cols-2 gap-6">
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-bold text-cyan-400 mb-2">输入任意数据</label>
                    <textarea
                      value={hashInput}
                      onChange={(e) => setHashInput(e.target.value)}
                      className="w-full h-40 bg-gray-800/50 backdrop-blur border border-cyan-500/30 rounded-xl p-4 text-white resize-none focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">📏</div>
                      <div className="text-xs text-cyan-400 font-bold">固定输出</div>
                      <div className="text-xs text-gray-500 mt-1">64字符</div>
                    </div>
                    <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">⚡</div>
                      <div className="text-xs text-purple-400 font-bold">雪崩效应</div>
                      <div className="text-xs text-gray-500 mt-1">微变全变</div>
                    </div>
                    <div className="bg-pink-500/10 border border-pink-500/30 rounded-lg p-3 text-center">
                      <div className="text-2xl mb-1">🔒</div>
                      <div className="text-xs text-pink-400 font-bold">单向不可逆</div>
                      <div className="text-xs text-gray-500 mt-1">无法反推</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-gray-800/50 backdrop-blur border border-purple-500/30 rounded-xl p-6 min-h-[192px] flex items-center justify-center"
                >
                  <div className="w-full text-center">
                    <label className="block text-sm font-bold text-purple-400 mb-3">SHA-256 Hash 输出</label>
                    <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm break-all leading-relaxed min-h-[80px] flex items-center justify-center">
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
                    {changedIndices.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 text-sm text-red-400 font-bold"
                      >
                        {changedIndices.length}/64 字符已改变
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              </div>
            )}

            {/* BTC 区块结构展示 (3-4) */}
            {currentStep >= 3 && currentStep <= 4 && (
              <div className="max-w-4xl mx-auto">
                {currentStep === 3 && (
                  <motion.div
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    className="bg-gray-800/50 backdrop-blur border border-purple-500/30 rounded-2xl p-6"
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl flex items-center justify-center">
                        <span className="text-white font-bold text-2xl">₿</span>
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white">比特币区块结构</h3>
                        <p className="text-sm text-gray-400">Bitcoin Block Header</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                          <label className="text-xs text-cyan-400 font-bold">版本 (Version)</label>
                          <div className="text-white font-mono">{blocks[1].version}</div>
                        </div>
                        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                          <label className="text-xs text-cyan-400 font-bold">前一区块 Hash (Prev Hash)</label>
                          <div className="text-white font-mono text-xs truncate">{blocks[1].prevHash.slice(0, 48)}...</div>
                        </div>
                        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                          <label className="text-xs text-cyan-400 font-bold">Merkle Root (交易树根)</label>
                          <div className="text-white font-mono text-xs truncate">{blocks[1].merkleRoot.slice(0, 48)}...</div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                          <label className="text-xs text-purple-400 font-bold">时间戳 (Timestamp)</label>
                          <div className="text-white font-mono">{blocks[1].timestamp}</div>
                          <div className="text-xs text-gray-500">{new Date(blocks[1].timestamp * 1000).toLocaleString('zh-CN')}</div>
                        </div>
                        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                          <label className="text-xs text-purple-400 font-bold">难度目标 (Bits)</label>
                          <div className="text-white font-mono">0x{blocks[1].bits.toString(16)}</div>
                        </div>
                        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                          <label className="text-xs text-purple-400 font-bold">随机数 (Nonce)</label>
                          <div className="text-white font-mono">{blocks[1].nonce}</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                      <p className="text-orange-300 text-sm text-center">
                        区块 Hash = 双 SHA-256(版本 + 前一区块 Hash + Merkle Root + 时间戳 + 难度 + 随机数)
                      </p>
                    </div>
                  </motion.div>
                )}

                {currentStep === 4 && (
                  <motion.div
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    className="bg-gray-800/50 backdrop-blur border border-purple-500/30 rounded-2xl p-6"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl flex items-center justify-center">
                          <span className="text-white font-bold text-2xl">⛏️</span>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white">模拟挖矿</h3>
                          <p className="text-sm text-gray-400">工作量证明 PoW</p>
                        </div>
                      </div>
                      <button
                        onClick={simulateMining}
                        disabled={isMining || miningResult !== null}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-yellow-500 text-white rounded-lg font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isMining ? '挖矿中...' : miningResult ? '挖矿完成' : '开始挖矿'}
                      </button>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                        <label className="text-xs text-gray-500">目标难度</label>
                        <div className="text-cyan-400 font-mono">Hash 以 0000 开头</div>
                      </div>
                      <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                        <label className="text-xs text-gray-500">已尝试次数</label>
                        <div className="text-purple-400 font-mono">{miningNonce.toLocaleString()}</div>
                      </div>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700 mb-4">
                      <label className="text-xs text-gray-500">当前随机数 (Nonce)</label>
                      <div className="text-white font-mono text-2xl">{miningNonce.toLocaleString()}</div>
                    </div>

                    {miningResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-green-500/10 border border-green-500/30 rounded-lg p-4"
                      >
                        <p className="text-green-400 text-sm font-bold mb-2">✓ 挖矿成功！</p>
                        <p className="text-gray-300 text-xs">
                          找到符合条件的随机数: <span className="text-orange-400 font-mono">{miningResult.nonce}</span>
                        </p>
                        <p className="text-gray-300 text-xs mt-1">
                          Hash: <span className="text-cyan-400 font-mono">{miningResult.hash}</span>
                        </p>
                      </motion.div>
                    )}

                    <div className="mt-4 bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                      <p className="text-purple-300 text-sm text-center">
                        矿工通过不断尝试不同的随机数，找到满足难度目标的 Hash。第一个找到的矿工获得比特币奖励！
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* 区块链部分 (5-6) */}
            {currentStep >= 5 && currentStep <= 6 && (
              <div className="overflow-x-auto pb-6">
                <div className="flex gap-4 min-w-max justify-center">
                  {blocks.map((block, index) => (
                    <motion.div
                      key={block.height}
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative flex-shrink-0 bg-gray-800/50 backdrop-blur border-2 rounded-2xl p-5 w-72 transition-all ${
                        block.changed ? 'border-red-500 shadow-red-500/50 shadow-xl' : 'border-pink-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            block.changed ? 'bg-red-500' : 'bg-gradient-to-br from-pink-500 to-red-500'
                          }`}>
                            <span className="text-white font-bold text-sm">#{block.height}</span>
                          </div>
                          <span className="font-bold text-white text-sm">区块</span>
                        </div>
                        {block.changed && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-xs px-2 py-1 bg-red-500/20 border border-red-500 rounded text-red-400 font-bold"
                          >
                            已篡改
                          </motion.div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="text-xs text-gray-500 block mb-1">📦 交易</label>
                          {editingBlock === block.height ? (
                            <textarea
                              value={block.transactions[0] || ''}
                              onChange={(e) => updateBlock(block.height, [e.target.value])}
                              onBlur={() => setEditingBlock(null)}
                              autoFocus
                              className="w-full h-16 bg-gray-900 border border-white/10 rounded-lg p-2 text-white text-xs resize-none focus:border-pink-500 focus:outline-none"
                            />
                          ) : (
                            <div
                              onClick={() => setEditingBlock(block.height)}
                              className="bg-gray-900/50 rounded-lg p-2 text-white text-xs cursor-pointer hover:bg-gray-900 transition-colors border border-transparent hover:border-white/10"
                            >
                              {block.transactions[0] || '空'}
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="text-xs text-gray-500 block mb-1">⏰ 时间戳</label>
                          <div className="bg-gray-900/50 rounded-lg p-2 text-xs text-gray-400 truncate border border-gray-700">
                            {new Date(block.timestamp * 1000).toLocaleTimeString('zh-CN')}
                          </div>
                        </div>

                        <div>
                          <label className="text-xs text-gray-500 block mb-1">⬅️ 前区块 Hash</label>
                          <div className="bg-gray-900/50 rounded-lg p-2 font-mono text-xs text-gray-500 truncate border border-gray-700">
                            {block.prevHash ? `${block.prevHash.slice(0, 20)}...` : '计算中...'}
                          </div>
                        </div>

                        <div>
                          <label className="text-xs text-gray-500 block mb-1">🔐 本区块 Hash</label>
                          <div className={`rounded-lg p-2 font-mono text-xs truncate border ${
                            block.changed ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-gray-900/50 text-pink-400 border-pink-500/30'
                          }`}>
                            {block.hash ? `${block.hash.slice(0, 20)}...` : '计算中...'}
                          </div>
                        </div>
                      </div>

                      {index < blocks.length - 1 && (
                        <div className={`absolute -right-4 top-1/2 -translate-y-1/2 w-6 h-1 transition-colors ${
                          blocks[index + 1].changed ? 'bg-red-500' : 'bg-pink-500'
                        }`} />
                      )}
                    </motion.div>
                  ))}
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
            key={`explanation-${currentStep}-${miningResult?.nonce}`}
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
                  className={`h-2 rounded-full transition-all ${
                    index === currentStep ? 'bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 w-6' :
                    index < currentStep ? 'bg-cyan-500' : 'bg-gray-700'
                  }`}
                  style={{ width: index === currentStep ? '24px' : '8px' }}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              {currentStep === STEPS.length - 1 ? '查看总结' : '下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            {currentStep < 3 ? 'Hash 基础' :
             currentStep < 5 ? 'BTC 区块' :
             '区块链机制'}
          </div>
        </div>
      </div>
    </div>
  );
}
