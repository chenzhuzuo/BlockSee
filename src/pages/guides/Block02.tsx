import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Box, Hash } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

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

// 计算默克尔根 (简化版 - 对所有交易Hash后再次Hash)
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
  { id: 0, question: '比特币区块里到底有什么？', concept: 'BTC 区块的真实结构' },
];

export default function Block02() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [block, setBlock] = useState<BTCBlock>({
    height: 1,
    version: 1,
    prevHash: '0'.repeat(64),
    merkleRoot: '',
    timestamp: Math.floor(Date.now() / 1000),
    bits: 0x1d00ffff,
    nonce: 12345,
    hash: '',
    transactions: [
      'Alice -> Bob: 5 BTC',
      'Bob -> Carol: 2 BTC',
      'Carol -> Dave: 1 BTC'
    ]
  });
  const [summaryMode, setSummaryMode] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [hashChanged, setHashChanged] = useState(false);

  // 计算区块 Hash
  const calculateBlockHash = async (blockData: BTCBlock): Promise<string> => {
    const header = `${blockData.version}${blockData.prevHash}${blockData.merkleRoot}${blockData.timestamp}${blockData.bits}${blockData.nonce}`;
    return await doubleSha256(header);
  };

  // 初始化区块（第0步 - 正常hash）
  useEffect(() => {
    const initBlock = async () => {
      const merkleRoot = await calculateMerkleRoot(block.transactions);
      const hash = await calculateBlockHash({ ...block, merkleRoot, nonce: 12345 });
      setBlock(prev => ({ ...prev, merkleRoot, hash }));
    };
    initBlock();
  }, []);

  // 更新交易并重新计算hash
  const updateTransaction = async (index: number, value: string) => {
    const newTransactions = [...block.transactions];
    newTransactions[index] = value;

    setIsCalculating(true);
    const newMerkleRoot = await calculateMerkleRoot(newTransactions);
    const newHash = await calculateBlockHash({ ...block, transactions: newTransactions, merkleRoot: newMerkleRoot });

    // 检查hash是否变化
    if (newHash !== block.hash && block.hash !== '') {
      setHashChanged(true);
    }

    setBlock(prev => ({
      ...prev,
      transactions: newTransactions,
      merkleRoot: newMerkleRoot,
      hash: newHash
    }));
    setIsCalculating(false);
  };

  // 添加新交易
  const addTransaction = async () => {
    const newTransactions = [...block.transactions, '新交易'];

    setIsCalculating(true);
    const newMerkleRoot = await calculateMerkleRoot(newTransactions);
    const newHash = await calculateBlockHash({ ...block, transactions: newTransactions, merkleRoot: newMerkleRoot });

    // 检查hash是否变化
    if (newHash !== block.hash && block.hash !== '') {
      setHashChanged(true);
    }

    setBlock(prev => ({
      ...prev,
      transactions: newTransactions,
      merkleRoot: newMerkleRoot,
      hash: newHash
    }));
    setIsCalculating(false);
  };

  // 删除交易
  const removeTransaction = async (index: number) => {
    if (block.transactions.length <= 1) return; // 至少保留一个交易

    const newTransactions = block.transactions.filter((_, i) => i !== index);

    setIsCalculating(true);
    const newMerkleRoot = await calculateMerkleRoot(newTransactions);
    const newHash = await calculateBlockHash({ ...block, transactions: newTransactions, merkleRoot: newMerkleRoot });

    // 检查hash是否变化
    if (newHash !== block.hash && block.hash !== '') {
      setHashChanged(true);
    }

    setBlock(prev => ({
      ...prev,
      transactions: newTransactions,
      merkleRoot: newMerkleRoot,
      hash: newHash
    }));
    setIsCalculating(false);
  };



  // 格式化时间戳
  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleString('zh-CN');
  };

  // 动态解释
  function getDynamicExplanation(): string {
    switch (currentStep) {
      case 0:
        return '比特币区块就像一个"数字集装箱",包含交易数据和区块头。区块头包含版本号、前区块Hash、默克尔根、时间戳、难度目标、随机数(Nonce)。所有这些信息通过 Hash 算法生成唯一的区块标识。';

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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-black flex flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center">
              <Box className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚探索了区块的结构</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>区块就是一个存放交易数据的"容器"</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>交易可以随意修改，只要重新计算Hash就行</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">•</span>
                  <span>你修改了区块中的任意一笔交易</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">•</span>
                  <span>默克尔根立即改变</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">•</span>
                  <span>整个区块的Hash也完全变了（红色警告）</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white">区块通过Hash把所有交易"锁"在一起</p>
                <p className="text-sm text-gray-400">区块包含6个关键字段：</p>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold">版本</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold">前区块Hash</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold">默克尔根</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold">时间戳</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold">难度目标</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-2 text-center border border-green-500/20">
                    <div className="text-green-400 text-xs font-bold">随机数</div>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mt-2">任何交易改变 → 默克尔根改变 → 区块Hash改变</p>
              </div>
            </div>

            <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-purple-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p>单个区块就具备了<strong>检测数据篡改</strong>的能力</p>
                <p>但新的问题是：</p>
                <div className="bg-gray-900/50 rounded-lg p-3 mt-3 border border-gray-700">
                  <p className="text-white text-sm font-medium">如果有人修改历史区块并重新计算Hash，怎么办？</p>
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
                to="/blockchain-03"
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                继续学习：区块链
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
    <div className="h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-black flex flex-col overflow-hidden">
      {/* 问题栏 */}
      <div className="flex-shrink-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* 概念标签 */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm text-purple-400 font-medium">→ {step.concept}</span>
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
            {/* 步骤 0: BTC 区块结构 */}
            {currentStep === 0 && (
              <div className="bg-gray-800/50 backdrop-blur border-2 border-purple-500/30 rounded-2xl p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-pink-500">
                      <Box className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">区块 #{block.height}</h3>
                      <p className="text-sm text-gray-400">Bitcoin Block</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-500 mb-1">区块 Hash {hashChanged && <span className="text-red-400 ml-2">⚠️ 已变化</span>}</div>
                    <motion.div
                      initial={false}
                      animate={{ scale: hashChanged ? [1, 1.02, 1] : 1 }}
                      transition={{ duration: 0.3 }}
                      className={`font-mono text-sm break-all ${hashChanged ? 'text-red-400' : 'text-purple-400'}`}
                    >
                      {block.hash || '计算中...'}
                    </motion.div>
                  </div>
                </div>

                {/* 区块头 */}
                <div className="mb-8">
                  <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Hash className="w-5 h-5 text-purple-400" />
                    区块头 (Block Header)
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 block mb-1">版本 (Version)</label>
                      <div className="text-white font-mono">{block.version}</div>
                    </div>
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700 col-span-2">
                      <label className="text-xs text-gray-500 block mb-1">前区块 Hash (Prev Hash)</label>
                      <div className="text-gray-500 font-mono text-xs break-all">{block.prevHash}</div>
                    </div>
                    <div className={`bg-gray-900/50 rounded-lg p-3 border ${hashChanged ? 'border-red-500/50' : 'border-gray-700'} col-span-2`}>
                      <label className="text-xs text-gray-500 block mb-1">默克尔根 (Merkle Root) {hashChanged && <span className="text-red-400">⚠️</span>}</label>
                      <motion.div
                        initial={false}
                        animate={{ scale: hashChanged ? [1, 1.02, 1] : 1 }}
                        transition={{ duration: 0.3 }}
                        className={`font-mono text-xs break-all ${hashChanged ? 'text-red-400' : 'text-purple-400'}`}
                      >
                        {block.merkleRoot}
                      </motion.div>
                    </div>
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 block mb-1">时间戳 (Timestamp)</label>
                      <div className="text-white text-xs">{formatTimestamp(block.timestamp)}</div>
                    </div>
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 block mb-1">难度 (Bits)</label>
                      <div className="text-white font-mono text-xs">0x{block.bits.toString(16).toUpperCase()}</div>
                    </div>
                    <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                      <label className="text-xs text-gray-500 block mb-1">随机数 (Nonce)</label>
                      <div className="text-white font-mono">{block.nonce}</div>
                    </div>
                  </div>
                </div>

                {/* 交易列表 */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-bold text-white">📦 交易列表 (Transactions)</h4>
                    <div className="flex items-center gap-2">
                      {hashChanged && (
                        <button
                          onClick={() => setHashChanged(false)}
                          className="px-3 py-1 bg-gray-500/20 border border-gray-500 rounded text-gray-400 text-sm hover:bg-gray-500/30 transition-colors flex items-center gap-1"
                        >
                          重置标记
                        </button>
                      )}
                      <button
                        onClick={addTransaction}
                        className="px-3 py-1 bg-purple-500/20 border border-purple-500 rounded text-purple-400 text-sm hover:bg-purple-500/30 transition-colors flex items-center gap-1"
                      >
                        <span>+</span> 添加交易
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {block.transactions.map((tx, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-900/50 rounded-lg p-3 border border-gray-700">
                          <input
                            type="text"
                            value={tx}
                            onChange={(e) => updateTransaction(i, e.target.value)}
                            className="w-full bg-transparent text-sm text-gray-300 outline-none"
                            placeholder="输入交易内容..."
                          />
                        </div>
                        {block.transactions.length > 1 && (
                          <button
                            onClick={() => removeTransaction(i)}
                            className="px-3 py-2 bg-red-500/20 border border-red-500/50 rounded text-red-400 hover:bg-red-500/30 transition-colors"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {isCalculating && (
                    <div className="mt-2 text-purple-300 text-sm flex items-center gap-2">
                      <span className="animate-pulse">⏳</span>
                      重新计算中...
                    </div>
                  )}
                </div>

                <div className={`mt-6 rounded-xl p-4 ${hashChanged ? 'bg-red-500/10 border border-red-500/30' : 'bg-purple-500/10 border border-purple-500/30'}`}>
                  <p className={`${hashChanged ? 'text-red-300' : 'text-purple-300'} text-sm text-center`}>
                    {hashChanged ? (
                      <>
                        ⚠️ <strong>Hash已改变！</strong>修改任何一个交易，都会导致默克尔根改变，进而导致整个区块的Hash改变。这证明了区块链的<strong>不可篡改性</strong>。
                      </>
                    ) : (
                      <>
                        💡 试试修改上方的交易内容，你会看到<strong>默克尔根</strong>和<strong>区块Hash</strong>都会实时更新！这就是区块不可篡改的原理。
                      </>
                    )}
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
          <Link to="/hash-01" className="flex items-center text-gray-400 hover:text-purple-400 transition-colors">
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
                    index === currentStep ? 'bg-gradient-to-r from-purple-500 to-pink-500 w-6' :
                    index < currentStep ? 'bg-purple-500' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              查看总结
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            区块是什么 (02/03)
          </div>
        </div>
      </div>
    </div>
  );
}
