import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Plus, RotateCcw, Network, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// 简化的 SHA256 模拟（用于演示）
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const result = Math.abs(hash).toString(16);
  return result.padStart(64, '0').slice(0, 64);
}

interface Block {
  index: number;
  data: string;
  prevHash: string;
  hash: string;
  isTampered: boolean;
}

interface NodeState {
  id: string;
  name: string;
  blocks: Block[];
  isHonest: boolean;
}

const INITIAL_BLOCKS: Block[] = [
  { index: 0, data: 'Genesis Block', prevHash: '0'.repeat(64), hash: '', isTampered: false },
  { index: 1, data: 'Alice → Bob: 5 BTC', prevHash: '', hash: '', isTampered: false },
  { index: 2, data: 'Bob → Carol: 2 BTC', prevHash: '', hash: '', isTampered: false },
  { index: 3, data: 'Carol → Dave: 1 BTC', prevHash: '', hash: '', isTampered: false }
];

// 计算区块哈希链
function calculateBlockChain(blocks: Block[]): Block[] {
  const newBlocks = blocks.map(b => ({ ...b }));
  for (let i = 0; i < newBlocks.length; i++) {
    const block = newBlocks[i];
    const hashInput = `${block.index}${block.prevHash}${block.data}`;
    block.hash = simpleHash(hashInput);
    if (i < newBlocks.length - 1) {
      newBlocks[i + 1].prevHash = block.hash;
    }
  }
  return newBlocks;
}

export default function HashBlockLab() {
  const { t } = useTranslation();
  const [blocks, setBlocks] = useState<Block[]>(() => calculateBlockChain(INITIAL_BLOCKS));
  const [consensusMode, setConsensusMode] = useState<'PoW' | 'PoS'>('PoW');
  const [showNodeView, setShowNodeView] = useState(false);
  const [editingBlock, setEditingBlock] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [tamperedIndex, setTamperedIndex] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(true);

  // 创建多节点状态
  const nodes = useMemo(() => {
    if (!showNodeView) return [];

    // 诚实的节点（使用原始链）
    const honestNode: NodeState = {
      id: 'node-1',
      name: '节点 A (诚实)',
      blocks: calculateBlockChain(INITIAL_BLOCKS),
      isHonest: true
    };

    // 被篡改的节点（使用当前可能被篡改的链）
    const tamperedNode: NodeState = {
      id: 'node-2',
      name: '节点 B (篡改)',
      blocks: blocks,
      isHonest: false
    };

    // 另一个诚实节点
    const anotherHonestNode: NodeState = {
      id: 'node-3',
      name: '节点 C (诚实)',
      blocks: calculateBlockChain(INITIAL_BLOCKS),
      isHonest: true
    };

    return [honestNode, tamperedNode, anotherHonestNode];
  }, [showNodeView, blocks]);

  // 检测链是否被篡改
  const isChainValid = useMemo(() => {
    for (let i = 1; i < blocks.length; i++) {
      const currentBlock = blocks[i];
      const prevBlock = blocks[i - 1];

      // 重新计算前一个区块的哈希
      const expectedPrevHash = simpleHash(`${prevBlock.index}${prevBlock.prevHash}${prevBlock.data}`);

      // 检查 prevHash 是否匹配
      if (currentBlock.prevHash !== expectedPrevHash) {
        return false;
      }
    }
    return true;
  }, [blocks]);

  // 检测共识
  const hasConsensus = useMemo(() => {
    if (!showNodeView) return true;
    // 简化的共识逻辑：如果链有效则共识成功，否则失败
    return isChainValid;
  }, [showNodeView, isChainValid]);

  // 添加新区块
  function addBlock() {
    const lastBlock = blocks[blocks.length - 1];
    const newBlock: Block = {
      index: lastBlock.index + 1,
      data: `交易数据 ${lastBlock.index + 1}`,
      prevHash: lastBlock.hash,
      hash: '',
      isTampered: false
    };
    const newBlocks = [...blocks, newBlock];
    setBlocks(calculateBlockChain(newBlocks));
  }

  // 重置
  function reset() {
    setBlocks(calculateBlockChain(INITIAL_BLOCKS));
    setTamperedIndex(null);
    setEditingBlock(null);
  }

  // 开始编辑区块
  function startEditing(index: number) {
    setEditingBlock(index);
    setEditValue(blocks[index].data);
  }

  // 保存编辑
  function saveEdit() {
    if (editingBlock === null) return;

    const newBlocks = [...blocks];
    newBlocks[editingBlock].data = editValue;
    newBlocks[editingBlock].isTampered = true;

    setTamperedIndex(editingBlock);
    setBlocks(calculateBlockChain(newBlocks));
    setEditingBlock(null);
  }

  // 取消编辑
  function cancelEdit() {
    setEditingBlock(null);
    setEditValue('');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <Link
        to="/"
        className="inline-flex items-center text-gray-400 hover:text-cyan-400 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        {t('nav.home')}
      </Link>

      {/* Title & Reality Mapping */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          {t('experiments.hashBlock.title')}
        </h1>
        <p className="text-xl text-cyan-400 font-medium mb-2">
          {t('experiments.hashBlock.subtitle')}
        </p>
        <p className="text-gray-400">
          {t('experiments.hashBlock.description')}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="glass-card p-4 mb-8 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-3">
          <button
            onClick={() => setShowNodeView(!showNodeView)}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              showNodeView
                ? 'bg-cyan-500 text-black font-medium'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <Network className="w-4 h-4" />
            {t('experiments.hashBlock.nodeView')}
          </button>
          <button
            onClick={() => setConsensusMode(consensusMode === 'PoW' ? 'PoS' : 'PoW')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              consensusMode === 'PoW'
                ? 'bg-purple-500 text-white'
                : 'bg-pink-500 text-white'
            }`}
          >
            {consensusMode}
          </button>
        </div>
        <div className="flex gap-3">
          <button
            onClick={addBlock}
            className="px-4 py-2 bg-cyan-500 text-black font-medium rounded-lg hover:bg-cyan-400 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            {t('experiments.hashBlock.addBlock')}
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            {t('experiments.hashBlock.reset')}
          </button>
        </div>
      </div>

      {/* Node View / Chain View */}
      {showNodeView ? (
        <div className="space-y-6">
          {/* Consensus Status */}
          <div className={`glass-card p-4 border-2 ${hasConsensus ? 'border-green-500/50' : 'border-red-500/50'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${hasConsensus ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
              <span className="font-bold text-lg">
                {hasConsensus ? t('experiments.hashBlock.consensusSuccess') : t('experiments.hashBlock.consensusFailed')}
              </span>
              {!hasConsensus && (
                <span className="text-sm text-gray-400">
                  ({consensusMode}: 节点 B 的链被多数节点拒绝)
                </span>
              )}
            </div>
          </div>

          {/* Nodes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {nodes.map((node) => (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`glass-card p-4 border-2 ${
                  node.isHonest ? 'border-green-500/30' : 'border-red-500/30'
                }`}
              >
                <h3 className={`font-bold mb-4 ${node.isHonest ? 'text-green-400' : 'text-red-400'}`}>
                  {node.name}
                </h3>
                <div className="space-y-2">
                  {node.blocks.map((block) => (
                    <div
                      key={block.index}
                      className={`p-2 rounded text-xs font-mono ${
                        block.isTampered
                          ? 'bg-red-500/20 border border-red-500/30'
                          : 'bg-gray-800/50'
                      }`}
                    >
                      <div className="text-gray-400">#{block.index}</div>
                      <div className="text-white truncate">{block.data}</div>
                      <div className="text-cyan-400 truncate">{block.hash.slice(0, 16)}...</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto mb-8">
          <div className="flex gap-4 pb-4" style={{ minWidth: 'max-content' }}>
            <AnimatePresence>
              {blocks.map((block, index) => (
                <motion.div
                  key={block.index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`glass-card p-5 min-w-[280px] border-2 ${
                    block.isTampered || (tamperedIndex !== null && index > tamperedIndex)
                      ? 'border-red-500/50'
                      : 'border-cyan-500/30'
                  }`}
                >
                  {/* Block Header */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Block #{block.index}</h3>
                    {index > 0 && editingBlock !== index && (
                      <button
                        onClick={() => startEditing(index)}
                        className="text-xs px-2 py-1 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30"
                      >
                        {t('experiments.hashBlock.tamper')}
                      </button>
                    )}
                  </div>

                  {/* Block Content */}
                  <div className="space-y-3 font-mono text-sm">
                    <div>
                      <label className="text-gray-500 text-xs">{t('experiments.hashBlock.index')}</label>
                      <div className="text-white">{block.index}</div>
                    </div>
                    <div>
                      <label className="text-gray-500 text-xs">{t('experiments.hashBlock.data')}</label>
                      {editingBlock === index ? (
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-full px-2 py-1 bg-gray-800 border border-cyan-500/50 rounded text-white text-xs"
                          autoFocus
                        />
                      ) : (
                        <div className={`text-white truncate ${block.isTampered ? 'text-red-400' : ''}`}>
                          {block.data}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-gray-500 text-xs">{t('experiments.hashBlock.prevHash')}</label>
                      <div className="text-gray-400 text-xs truncate">{block.prevHash.slice(0, 32)}...</div>
                    </div>
                    <div>
                      <label className="text-gray-500 text-xs">{t('experiments.hashBlock.hash')}</label>
                      <div className={`text-xs truncate ${
                        block.isTampered || (tamperedIndex !== null && index > tamperedIndex)
                          ? 'text-red-400'
                          : 'text-cyan-400'
                      }`}>
                        {block.hash.slice(0, 32)}...
                      </div>
                    </div>
                  </div>

                  {/* Edit Actions */}
                  {editingBlock === index && (
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={saveEdit}
                        className="flex-1 px-3 py-1 bg-cyan-500 text-black text-sm rounded hover:bg-cyan-400"
                      >
                        保存
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="flex-1 px-3 py-1 bg-gray-700 text-white text-sm rounded hover:bg-gray-600"
                      >
                        取消
                      </button>
                    </div>
                  )}

                  {/* Tampered Indicator */}
                  {block.isTampered && (
                    <div className="mt-3 text-xs text-red-400 animate-pulse">⚠️ 已篡改</div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Validation Status */}
      {!isChainValid && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-8"
        >
          <div className="text-red-400 font-medium mb-2">⚠️ 链已被破坏！</div>
          <p className="text-sm text-gray-300">
            区块 #{tamperedIndex} 被篡改后，后续所有区块的哈希值都不再匹配。
            <br />
            在多节点网络中，其他诚实节点会拒绝这条链。
          </p>
        </motion.div>
      )}

      {/* Explanation Panel */}
      <div className="glass-card p-6">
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
                <h3 className="font-bold text-cyan-400 mb-2">👉 {t('experiments.hashBlock.whatYouDid')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.hashBlock.explanationWhatYouDid')}
                </p>
              </div>

              {/* What happened */}
              <div>
                <h3 className="font-bold text-purple-400 mb-2">⚡ {t('experiments.hashBlock.whatHappened')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.hashBlock.explanationWhatHappened')}
                </p>
              </div>

              {/* Why */}
              <div>
                <h3 className="font-bold text-pink-400 mb-2">🤔 {t('experiments.hashBlock.why')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.hashBlock.explanationWhy')}
                </p>
              </div>

              {/* Real world meaning */}
              <div>
                <h3 className="font-bold text-yellow-400 mb-2">🌍 {t('experiments.hashBlock.realWorldMeaning')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.hashBlock.explanationRealWorld')}
                </p>
              </div>

              {/* Common misconceptions */}
              <div className="border-t border-white/10 pt-4">
                <h3 className="font-bold text-orange-400 mb-3">💡 {t('experiments.hashBlock.commonMisconceptions')}</h3>
                <div className="space-y-2 text-sm">
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.hashBlock.misconception1')}</p>
                    <p className="text-green-400">{t('experiments.hashBlock.misconception1Fix')}</p>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded">
                    <p className="text-red-400 mb-1">{t('experiments.hashBlock.misconception2')}</p>
                    <p className="text-green-400">{t('experiments.hashBlock.misconception2Fix')}</p>
                  </div>
                </div>
              </div>

              {/* Risk warning */}
              <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded">
                <h3 className="font-bold text-yellow-400 mb-2">⚠️ {t('experiments.hashBlock.riskWarning')}</h3>
                <p className="text-gray-300 text-sm">
                  {t('experiments.hashBlock.riskText')}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
