import { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Link2 } from 'lucide-react';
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

// 双重 SHA-256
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
  changed: boolean;
}

interface Step {
  id: number;
  question: string;
  concept: string;
}

const STEPS: Step[] = [
  { id: 0, question: '为什么数据需要串起来？', concept: '链式连接' },
  { id: 1, question: '如果改了一个区块，会发生什么？', concept: '级联效应' },
];

export default function Blockchain03() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [blocks, setBlocks] = useState<BTCBlock[]>([
    {
      height: 0,
      version: 1,
      prevHash: '0'.repeat(64),
      merkleRoot: '',
      timestamp: Math.floor(Date.now() / 1000),
      bits: 0x1d00ffff,
      nonce: 0,
      hash: '',
      transactions: ['创世区块'],
      changed: false
    },
    {
      height: 1,
      version: 1,
      prevHash: '',
      merkleRoot: '',
      timestamp: Math.floor(Date.now() / 1000) + 600,
      bits: 0x1d00ffff,
      nonce: 0,
      hash: '',
      transactions: ['Alice -> Bob: 5 BTC'],
      changed: false
    },
    {
      height: 2,
      version: 1,
      prevHash: '',
      merkleRoot: '',
      timestamp: Math.floor(Date.now() / 1000) + 1200,
      bits: 0x1d00ffff,
      nonce: 0,
      hash: '',
      transactions: ['Bob -> Carol: 2 BTC'],
      changed: false
    },
    {
      height: 3,
      version: 1,
      prevHash: '',
      merkleRoot: '',
      timestamp: Math.floor(Date.now() / 1000) + 1800,
      bits: 0x1d00ffff,
      nonce: 0,
      hash: '',
      transactions: ['Carol -> Dave: 1 BTC'],
      changed: false
    },
  ]);
  const [editingBlock, setEditingBlock] = useState<number | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [summaryMode, setSummaryMode] = useState(false);
  const [tamperedBlockHeight, setTamperedBlockHeight] = useState<number | null>(null);

  // 计算区块 Hash
  const calculateBlockHash = async (blockData: BTCBlock): Promise<string> => {
    const header = `${blockData.version}${blockData.prevHash}${blockData.merkleRoot}${blockData.timestamp}${blockData.bits}${blockData.nonce}`;
    return await doubleSha256(header);
  };

  // 初始化区块链
  useEffect(() => {
    const initChain = async () => {
      const newBlocks = [...blocks];
      for (let i = 0; i < newBlocks.length; i++) {
        const block = newBlocks[i];
        block.merkleRoot = await calculateMerkleRoot(block.transactions);
        block.hash = await calculateBlockHash(block);
        if (i < newBlocks.length - 1) {
          newBlocks[i + 1].prevHash = block.hash;
        }
      }
      setBlocks(newBlocks);
    };
    initChain();
  }, []);

  // 修改区块
  async function updateBlock(height: number, newData: string) {
    setHasInteracted(true);
    setTamperedBlockHeight(height);
    const newBlocks = [...blocks];
    const index = newBlocks.findIndex(b => b.height === height);

    // 只重新计算被篡改区块本身，不更新后续区块的prevHash
    const tamperedBlock = newBlocks[index];
    tamperedBlock.transactions = [newData];
    tamperedBlock.merkleRoot = await calculateMerkleRoot(tamperedBlock.transactions);
    tamperedBlock.hash = await calculateBlockHash(tamperedBlock);

    // 标记从被篡改区块开始的所有后续区块为changed
    // 但不改变它们的数据和prevHash
    for (let i = index; i < newBlocks.length; i++) {
      newBlocks[i].changed = true;
    }

    setBlocks(newBlocks);
  }

  // 动态解释
  function getDynamicExplanation(): string {
    const changedBlock = blocks.find(b => b.changed);

    switch (currentStep) {
      case 0:
        if (!hasInteracted) {
          return '区块链就是把区块"串"起来。每个区块的区块头都包含前一个区块的 Hash。这样，任何一环断裂，整条链都能被检测到。这就是为什么叫"区块链"。';
        }
        if (changedBlock) {
          const affectedCount = blocks.filter(b => b.height >= changedBlock.height).length;
          return `你修改了 Block #${changedBlock.height}，它的 Hash 已经改变。但后续 ${affectedCount - 1} 个区块的"前区块 Hash"字段仍记录旧的 Hash，导致<strong>链断裂</strong>！这正是区块链防篡改的核心机制。`;
        }
        return '点击任意区块的交易数据，修改它，观察整条链如何响应...';

      case 1:
        if (!hasInteracted) {
          return '试着修改中间某个区块的数据，看看会发生什么...';
        }
        if (changedBlock) {
          const affectedCount = blocks.filter(b => b.height >= changedBlock.height).length;
          return `看到了吗？Block #${changedBlock.height} 被篡改后，后续 ${affectedCount - 1} 个区块的"前区块 Hash"与实际不匹配！所有区块都被标记为异常。这就是区块链的<strong>不可篡改性</strong>——任何历史数据的改变都会被检测到。`;
        }
        return '点击任意区块进行编辑，观察级联效应...';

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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-pink-900/20 to-black flex flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-8 w-full max-w-3xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-pink-400 to-red-500 rounded-2xl flex items-center justify-center">
              <Link2 className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">🧠 认知闭环</h2>
            <p className="text-gray-400">你刚刚探索了区块链的工作原理</p>
          </div>

          <div className="space-y-6">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">❌ 你可能以为</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>修改历史区块后，只需要重新计算后续区块的Hash就行</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>区块链就是一串数据，没有特殊的防护机制</span>
                </li>
              </ul>
            </div>

            <div className="bg-gray-800/50 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">👀 刚刚发生了什么</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-pink-400">•</span>
                  <span>你修改了中间某个区块的交易数据</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400">•</span>
                  <span>该区块的Hash立即改变</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400">•</span>
                  <span>后续所有区块的"前区块Hash"字段与实际不匹配（链断裂）</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400">•</span>
                  <span>所有受影响的区块都被标记为异常</span>
                </li>
              </ul>
            </div>

            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">✅ 现在你真正理解的是</h3>
              <div className="text-gray-300 space-y-3">
                <p className="text-lg font-medium text-white">每个区块都"锁住"了前面所有区块的历史</p>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-green-500/20">
                    <div className="text-green-400 text-sm font-bold mb-1">区块A</div>
                    <div className="text-gray-400 text-xs">Hash: abc123...</div>
                  </div>
                  <div className="bg-gray-900/50 rounded-lg p-3 border border-green-500/20">
                    <div className="text-green-400 text-sm font-bold mb-1">区块B</div>
                    <div className="text-gray-400 text-xs">prevHash: abc123...</div>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mt-2">区块B记录区块A的Hash → 如果区块A改变，区块B能检测到</p>
                <p className="text-sm text-green-400 font-medium">✨ "改一个，全链崩"——这就是区块链的防篡改机制</p>
              </div>
            </div>

            <div className="bg-pink-500/10 border border-pink-500/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-pink-400 mb-4">🚀 这意味着什么</h3>
              <div className="text-gray-300 space-y-3">
                <p>要修改历史数据，攻击者必须：</p>
                <div className="bg-gray-900/50 rounded-lg p-3 space-y-2 border border-gray-700">
                  <p className="text-sm text-white">① 修改目标区块的数据</p>
                  <p className="text-sm text-white">② 重新计算该区块的Hash</p>
                  <p className="text-sm text-white">③ <strong className="text-pink-400">重新计算所有后续区块</strong></p>
                  <p className="text-sm text-white">④ <strong className="text-pink-400">超过全网51%的算力</strong></p>
                </div>
                <p className="text-sm text-pink-400 font-medium">成本极高 → 几乎不可能 → 区块链安全</p>
              </div>
            </div>
          </div>

          <div className="py-8 border-t border-white/10">
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setSummaryMode(false);
                  setCurrentStep(0);
                  setHasInteracted(false);
                  setTamperedBlockHeight(null);
                }}
                className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                重新探索
              </button>
              <Link
                to="/mining-04"
                className="px-6 py-3 bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                继续学习：挖矿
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
  const changedBlock = blocks.find(b => b.changed);

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-pink-900/20 to-black flex flex-col overflow-hidden">
      {/* 问题栏 */}
      <div className="flex-shrink-0 bg-gradient-to-r from-pink-500/10 to-red-500/10 border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold text-white">
            💭 {step.question}
          </h1>
        </div>
      </div>

      {/* 概念标签 */}
      <div className="flex-shrink-0 px-6 py-2">
        <div className="max-w-7xl mx-auto">
          <span className="text-sm text-pink-400 font-medium">→ {step.concept}</span>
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
            className="w-full max-w-7xl"
          >
            {/* 区块链可视化 */}
            <div className="overflow-x-auto pb-6">
              <div className="flex gap-4 min-w-max justify-center">
                {blocks.map((block, index) => (
                  <motion.div
                    key={block.height}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`relative flex-shrink-0 bg-gray-800/50 backdrop-blur border-2 rounded-2xl p-4 w-72 transition-all ${
                      block.changed ? 'border-red-500 shadow-red-500/50 shadow-xl' : 'border-pink-500/30'
                    }`}
                  >
                    {/* 区块头部 */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          block.changed ? 'bg-red-500' : 'bg-gradient-to-br from-pink-500 to-red-500'
                        }`}>
                          <span className="text-white font-bold text-sm">#{block.height}</span>
                        </div>
                        <span className="font-bold text-white text-sm">BTC区块</span>
                      </div>
                      {block.changed && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="text-xs px-2 py-1 bg-red-500/20 border border-red-500 rounded text-red-400 font-bold"
                        >
                          {block.height === tamperedBlockHeight ? '⚠️ 已篡改' : '⛓️ 链断裂'}
                        </motion.div>
                      )}
                    </div>

                    {/* 区块内容 */}
                    <div className="space-y-2">
                      {/* 交易 */}
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">📦 交易</label>
                        {editingBlock === block.height ? (
                          <textarea
                            value={block.transactions[0]}
                            onChange={(e) => updateBlock(block.height, e.target.value)}
                            onBlur={() => setEditingBlock(null)}
                            autoFocus
                            className="w-full h-12 bg-gray-900 border border-white/10 rounded-lg p-2 text-white text-xs resize-none focus:border-pink-500 focus:outline-none"
                          />
                        ) : (
                          <div
                            onClick={() => setEditingBlock(block.height)}
                            className="bg-gray-900/50 rounded-lg p-2 text-white text-xs cursor-pointer hover:bg-gray-900 transition-colors border border-transparent hover:border-white/10"
                          >
                            {block.transactions[0]}
                          </div>
                        )}
                      </div>

                      {/* Prev Hash */}
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          ⬅️ 前区块 Hash
                          {block.changed && block.height !== tamperedBlockHeight && (
                            <span className="text-red-400 ml-1">❌ 不匹配</span>
                          )}
                        </label>
                        <div className={`rounded-lg p-2 font-mono text-xs truncate border ${
                          block.changed && block.height !== tamperedBlockHeight ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          block.changed ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                          'bg-gray-900/50 text-gray-500 border-gray-700'
                        }`}>
                          {block.prevHash ? `${block.prevHash.slice(0, 20)}...` : '计算中...'}
                        </div>
                      </div>

                      {/* Hash */}
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">
                          🔐 区块 Hash
                          {block.changed && block.height === tamperedBlockHeight && (
                            <span className="text-red-400 ml-1">⚠️ 已改变</span>
                          )}
                        </label>
                        <div className={`rounded-lg p-2 font-mono text-xs truncate border ${
                          block.changed && block.height === tamperedBlockHeight ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          block.changed ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                          'bg-gray-900/50 text-pink-400 border-pink-500/30'
                        }`}>
                          {block.hash ? `${block.hash.slice(0, 20)}...` : '计算中...'}
                        </div>
                      </div>
                    </div>

                    {/* 连接线 */}
                    {index < blocks.length - 1 && (
                      <div className={`absolute -right-4 top-1/2 -translate-y-1/2 w-6 h-1 transition-colors ${
                        blocks[index + 1].changed ? 'bg-red-500' : 'bg-pink-500'
                      }`} />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 级联效应可视化 */}
            {changedBlock && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 bg-red-500/10 border border-red-500/30 rounded-xl p-4 max-w-2xl mx-auto"
              >
                <p className="text-red-300 text-sm font-bold mb-2 text-center">
                  💥 级联效应已触发
                </p>
                <div className="flex items-center justify-center gap-2 text-xs mb-3">
                  {blocks.map((b) => (
                    <div
                      key={b.height}
                      className={`w-8 h-8 rounded flex items-center justify-center font-bold text-white transition-all ${
                        b.height >= changedBlock.height ? 'bg-red-500' : 'bg-gray-700'
                      }`}
                    >
                      #{b.height}
                    </div>
                  ))}
                </div>
                <p className="text-red-300/80 text-xs text-center mb-3">
                  ⚠️ Block #{changedBlock.height} 的数据被篡改，Hash 已改变。<br />
                  但后续区块的"前区块 Hash"字段仍记录旧的 Hash，导致<strong>链断裂</strong>！
                </p>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      setTamperedBlockHeight(null);
                      setHasInteracted(false);
                      // 重置所有区块的changed状态
                      setBlocks(blocks.map(b => ({ ...b, changed: false })));
                    }}
                    className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded text-gray-300 text-sm hover:bg-gray-700 transition-colors"
                  >
                    🔄 重置演示
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 动态解释 */}
      <div className="flex-shrink-0 px-6 py-3 border-t border-white/10">
        <div className="max-w-4xl mx-auto">
          <motion.p
            key={`explanation-${currentStep}-${hasInteracted}`}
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
          <Link to="/block-02" className="flex items-center text-gray-400 hover:text-pink-400 transition-colors">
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
                    index === currentStep ? 'bg-gradient-to-r from-pink-500 to-red-500 w-6' :
                    index < currentStep ? 'bg-pink-500' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={nextStep}
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              查看总结
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-sm text-gray-500">
            区块链如何工作 (03/03)
          </div>
        </div>
      </div>
    </div>
  );
}
