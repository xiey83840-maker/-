/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Skull, 
  ArrowLeft, 
  Save, 
  HelpCircle, 
  Award, 
  RotateCcw, 
  Activity, 
  Compass, 
  Scale, 
  ChevronRight, 
  Play, 
  User, 
  Bookmark, 
  MapPin, 
  CheckCircle2, 
  Clock 
} from 'lucide-react';

import { Tendency, GameState, SaveSlot } from './types';
import { CHAPTERS } from './data/chapters';
import { ENDINGS, getPsychologicalProfile } from './data/endings';

import ScrollLayout from './components/ScrollLayout';
import SidebarLore from './components/SidebarLore';
import SaveLoadSystem from './components/SaveLoadSystem';
import AudioSynthesizer from './components/AudioSynthesizer';
import CanvasParticles from './components/CanvasParticles';

export default function App() {
  // Screeen Router: START | PLAY | ENDING
  const [screen, setScreen] = useState<'START' | 'PLAY' | 'ENDING'>('START');
  
  // Game Play States
  const [currentChapterId, setCurrentChapterId] = useState<string>('chapter1');
  const [activeEndingId, setActiveEndingId] = useState<string>('ending1');
  const [playerName, setPlayerName] = useState<string>('朝圣探索家');
  const [inventory, setInventory] = useState<string[]>([]);
  const [historyStack, setHistoryStack] = useState<{
    chapterId: string;
    tendencies: { [key in Tendency]: number };
    inventory: string[];
  }[]>([]);

  // Tendency metrics
  const [tendencies, setTendencies] = useState<{ [key in Tendency]: number }>({
    RATIONAL: 0,
    SENTIMENTAL: 0,
    EXPLORATIVE: 0,
    CAUTIOUS: 0
  });

  // UI States
  const [isScrollUnrolling, setIsScrollUnrolling] = useState<boolean>(true);
  const [isSaveLoadOpen, setIsSaveLoadOpen] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  
  // BGM Synthesizer Settings
  const [isPlayingBgm, setIsPlayingBgm] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(0.3); // Safe background level

  const currentChapter = CHAPTERS[currentChapterId] || CHAPTERS.chapter1;

  // Trigger brief unrolling reload animation on chapter shifts
  const triggerUnrollEffect = () => {
    setIsScrollUnrolling(false);
    setTimeout(() => {
      setIsScrollUnrolling(true);
    }, 100);
  };

  useEffect(() => {
    triggerUnrollEffect();
  }, [currentChapterId]);

  // Handle choice selection with state history snapshots for flawless rollback
  const handleChoice = (targetChapterId: string, tendencyEffects: any) => {
    // 1. Take state history snapshot of current frame
    const snapshot = {
      chapterId: currentChapterId,
      tendencies: { ...tendencies },
      inventory: [...inventory]
    };
    setHistoryStack(prev => [...prev, snapshot]);

    // 2. Increment score parameters
    const nextTendencies = { ...tendencies };
    if (tendencyEffects) {
      Object.keys(tendencyEffects).forEach(key => {
        const k = key as Tendency;
        nextTendencies[k] = (nextTendencies[k] || 0) + (tendencyEffects[k] || 0);
      });
    }
    setTendencies(nextTendencies);

    // 3. Inject inventory rewards procedurally based on narrative progressions
    const nextInventory = [...inventory];
    if (currentChapterId === 'chapter1' && targetChapterId === 'chapter2') {
      nextInventory.push('鸟嘴配饰');
    }
    if (currentChapterId === 'chapter1' && targetChapterId === 'chapter3') {
      nextInventory.push('倒吊银戒');
    }
    if (currentChapterId === 'chapter4' && targetChapterId === 'chapter6') {
      nextInventory.push('历史密卷');
    }
    if (currentChapterId === 'chapter5' && targetChapterId === 'chapter6') {
      nextInventory.push('带血铁铲');
    }
    if (currentChapterId === 'chapter6' && targetChapterId === 'chapter7') {
      nextInventory.push('黄金大键');
      nextInventory.push('蔷薇蜡信');
    }
    setInventory(nextInventory);

    // 4. Route state
    if (targetChapterId.startsWith('ending')) {
      setActiveEndingId(targetChapterId);
      setScreen('ENDING');
    } else {
      setCurrentChapterId(targetChapterId);
    }
  };

  // Rollback Action ("Go Back") - restores former snapshot parameters perfectly
  const handleRollback = () => {
    if (historyStack.length === 0) return;

    const previousSnapshot = historyStack[historyStack.length - 1];
    setHistoryStack(prev => prev.slice(0, -1));

    setCurrentChapterId(previousSnapshot.chapterId);
    setTendencies(previousSnapshot.tendencies);
    setInventory(previousSnapshot.inventory);
  };

  // Complete Game Reset
  const handleRestart = () => {
    setCurrentChapterId('chapter1');
    setTendencies({
      RATIONAL: 0,
      SENTIMENTAL: 0,
      EXPLORATIVE: 0,
      CAUTIOUS: 0
    });
    setInventory([]);
    setHistoryStack([]);
    setScreen('PLAY');
  };

  // Re-hydrate full state from save system trigger
  const handleLoadState = (
    loadedChapterId: string,
    loadedTendencies: GameState['tendencies'],
    loadedInventory: string[],
    loadedHistory: string[]
  ) => {
    setCurrentChapterId(loadedChapterId);
    setTendencies(loadedTendencies);
    setInventory(loadedInventory);
    
    // Rebuild active snapshot tracking based on stored arrays if needed or clear stack safely
    setHistoryStack([]);
    setScreen('PLAY');
  };

  // Render crop speaker avatar representing characters visually in pixel alignments
  const renderSpeakerAvatar = () => {
    const speaker = currentChapter.speaker;
    let imgPath = '/src/assets/images/cover_art_1779479409585.png'; // default
    let borderColor = 'border-amber-900';
    let pulseColor = 'shadow-amber-500/10';

    if (speaker === '瘟疫医生') {
      imgPath = '/src/assets/images/plague_doctor_1779479449749.png';
      borderColor = 'border-emerald-800';
      pulseColor = 'shadow-emerald-500/20';
    } else if (speaker === '老妇人') {
      imgPath = '/src/assets/images/medieval_witch_1779479468045.png';
      borderColor = 'border-purple-800';
      pulseColor = 'shadow-purple-500/20';
    } else if (speaker === '花衣吹笛人') {
      imgPath = '/src/assets/images/pied_piper_vintage_1779481102930.png';
      borderColor = 'border-red-800';
      pulseColor = 'shadow-red-500/20';
    } else if (speaker === '骷髅死神') {
      imgPath = '/src/assets/images/danse_macabre_1779481004727.png';
      borderColor = 'border-orange-850';
      pulseColor = 'shadow-orange-500/20';
    }

    return (
      <div className={`relative flex flex-col items-center p-3 rounded-xl border-2 ${borderColor} bg-[#140b05] shadow-lg ${pulseColor} w-32 shrink-0 self-center md:self-start select-none overflow-hidden`}>
        {/* Animated ambient glow behind */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />
        
        {/* Pixel picture block */}
        <div className="w-24 h-24 rounded border border-[#52412f] bg-stone-900 overflow-hidden relative z-20">
          <img
            src={imgPath}
            alt={speaker}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-110 object-top hover:scale-120 transition-transform duration-500"
          />
        </div>
        
        {/* Label banner */}
        <span className="mt-2 text-xs font-bold text-amber-100 tracking-wider z-20 uppercase font-sans border-t border-[#3e3023]/60 pt-1 w-full text-center">
          {speaker}
        </span>
      </div>
    );
  };

  // Profile calculations for metrics panel
  const getTendencyRatios = () => {
    const totalRS = (tendencies.RATIONAL + tendencies.SENTIMENTAL) || 1;
    const totalEC = (tendencies.EXPLORATIVE + tendencies.CAUTIOUS) || 1;
    
    return {
      rationalPct: Math.round((tendencies.RATIONAL / totalRS) * 100),
      sentimentalPct: Math.round((tendencies.SENTIMENTAL / totalRS) * 100),
      explorePct: Math.round((tendencies.EXPLORATIVE / totalEC) * 100),
      cautionPct: Math.round((tendencies.CAUTIOUS / totalEC) * 100)
    };
  };

  const ratios = getTendencyRatios();

  return (
    <div className="relative min-h-screen bg-[#070504] text-[#c5b399] flex flex-col font-serif overflow-x-hidden selection:bg-[#a83232] selection:text-white">
      {/* Canvas Particle Overlay layers */}
      {screen === 'PLAY' && (
        <CanvasParticles effect={currentChapter.canvasEffect || 'pulse'} />
      )}

      {/* Persistent top-level Audio block positioned in the layout */}
      <div className="absolute top-4 right-4 z-40 hidden md:block">
        <AudioSynthesizer 
          isPlaying={isPlayingBgm} 
          onTogglePlaying={setIsPlayingBgm}
          volume={masterVolume}
          onVolumeChange={setMasterVolume}
        />
      </div>

      {/* Save state manager module modal overlay */}
      <SaveLoadSystem
        isOpen={isSaveLoadOpen}
        onClose={() => setIsSaveLoadOpen(false)}
        gameState={{
          currentChapterId,
          choiceHistory: historyStack.map(s => s.chapterId),
          tendencies,
          inventory,
          playerName,
          bgmVolume: masterVolume,
          isBgmPlaying: isPlayingBgm,
          activeSaveSlot: null
        }}
        onLoadState={handleLoadState}
        chapterTitle={CHAPTERS[currentChapterId]?.title || '开篇'}
      />

      {/* =================== START SCREEN =================== */}
      {screen === 'START' && (
        <div 
          className="relative flex-1 flex flex-col justify-between p-6 bg-cover bg-center"
          style={{
            backgroundImage: 'linear-gradient(to bottom, rgba(5,3,2,0.85) 20%, rgba(5,3,2,0.96) 90%), url("/src/assets/images/cover_art_1779479409585.png")',
            backgroundSize: 'cover',
            backgroundPosition: 'center 40%'
          }}
        >
          {/* Main heading crown */}
          <div className="w-full max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center pt-8 border-b border-[#362b1e]/40 pb-6 gap-6 md:gap-0">
            <div className="flex items-center gap-3 select-none">
              <span className="p-2.5 bg-[#a83232]/10 border-2 border-[#a83232]/50 text-[#a83232] rounded-xl shadow-inner shadow-black scale-105">
                <Skull className="w-6 h-6 animate-pulse" />
              </span>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold uppercase tracking-widest text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] leading-none font-serif">
                  黑死病的余烬
                </h1>
                <p className="text-[10px] md:text-xs text-[#8b7355] tracking-widest uppercase font-sans mt-1">
                  The Ashes of Plague • 互动历史解密小说
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowInstructions(prev => !prev)}
                id="toggle-instructions-btn"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#52412f] bg-[#1a130e] text-[#c5b399] rounded-lg hover:border-amber-800 hover:text-amber-100 transition-all cursor-pointer shadow"
              >
                <HelpCircle className="w-4 h-4 text-amber-600" />
                <span>剧本指南</span>
              </button>
              
              <button
                onClick={() => setIsSaveLoadOpen(true)}
                id="start-load-save-btn"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-amber-600 bg-gradient-to-r from-amber-900 to-amber-950 text-amber-100 rounded-lg hover:border-amber-500 transition-all cursor-pointer shadow-md"
              >
                <Bookmark className="w-4 h-4 text-amber-400" />
                <span>载入旧卷宗</span>
              </button>
            </div>
          </div>

          {/* Core Menu Container */}
          <div className="w-full max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8 items-start my-auto py-10 z-20">
            {/* Left side column: Character Name and Launch commands */}
            <div className="lg:col-span-3 flex flex-col gap-6 bg-[#16100b]/90 border-2 border-[#3d2e1f] p-6 md:p-8 rounded-2xl shadow-2xl backdrop-blur-sm self-center">
              <div className="border-b border-[#312519] pb-4">
                <h4 className="text-xs uppercase font-serif font-bold text-[#8b7355] tracking-widest leading-none mb-1">
                  探险者身份录 (Adventure Registry)
                </h4>
                <p className="text-xs text-stone-500 font-sans leading-normal">
                  写下你踏入中世纪阴暗孤宅的绰号，我们将以此开启故事卷轴。
                </p>
              </div>

              {/* Name custom panel */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-amber-200 select-none">探求者尊号：</label>
                <div className="flex gap-2 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none select-none">
                    <User className="w-4 h-4 text-stone-600" />
                  </span>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value.slice(0, 15) || '朝圣探险家')}
                    placeholder="请输入你的名号..."
                    id="player-name-input"
                    className="w-full bg-[#0a0705] border border-[#52412f] rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#e3dac9] font-sans focus:outline-none focus:border-amber-600 transition-all shadow-inner"
                  />
                </div>
              </div>

              {/* Action trigger button */}
              <button
                onClick={() => {
                  setScreen('PLAY');
                  setIsPlayingBgm(true); // Auto boot audio
                }}
                id="start-explore-adventure-btn"
                className="w-full py-4 rounded-xl text-lg font-bold font-serif text-[#ebdcc6] bg-gradient-to-r from-red-900 via-[#802222] to-red-950 hover:from-red-800 hover:to-red-900 border-2 border-[#ad4141] hover:border-red-500 shadow-2xl transition-all cursor-pointer flex items-center justify-center gap-2 group tracking-widest scale-100 hover:scale-[1.01]"
              >
                <Play className="w-5 h-5 text-amber-400 fill-amber-400 group-hover:scale-110 transition-transform" />
                <span>开启荒城漫行</span>
                <ChevronRight className="w-4 h-4 text-red-300" />
              </button>

              <div className="text-center">
                <span className="text-[10px] text-stone-600 font-sans block">
                  ※ 鸣奏警告：本游戏包含中世纪暗黑底色和高保真合成复古声效。
                </span>
              </div>
            </div>

            {/* Right side column: Lore/Endings index preview */}
            <div className="lg:col-span-2 bg-[#120c08]/90 border border-[#3e3020] rounded-2xl p-6 shadow-2xl flex flex-col gap-5 text-xs text-[#a08d75]">
              <div className="border-b border-[#312519] pb-2">
                <h4 className="text-xs uppercase font-serif font-bold text-amber-100 tracking-wider">
                  多主线结局纲要 (The Map of Endings)
                </h4>
              </div>

              <div className="flex flex-col gap-3.5">
                <div className="flex gap-2.5 items-start">
                  <span className="text-red-400 font-bold font-mono">End I</span>
                  <div>
                    <span className="font-bold text-[#c5b399] font-serif block">永恒的禁锢 (Bad End)</span>
                    <span className="text-[10px] text-stone-500 leading-relaxed font-sans">
                      在第一阶段无法忍受幻境而选择仓惶撞窗逃跑时，将永远禁锢在这座幽宅的阴影中。
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5 items-start">
                  <span className="text-orange-400 font-bold font-mono">End II</span>
                  <div>
                    <span className="font-bold text-[#c5b399] font-serif block">迷信的牺牲品 (Normal End)</span>
                    <span className="text-[10px] text-stone-500 leading-relaxed font-sans">
                      如果盲从宗教、粗暴冲击彩衣吹笛人，或是在风暴前未悟真理硬闯，将被无尽烈鼠噬食。
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5 items-start">
                  <span className="text-green-400 font-bold font-mono">End III</span>
                  <div>
                    <span className="font-bold text-amber-200 font-serif block">破晓的生还者 (True End)</span>
                    <span className="text-[10px] text-stone-500 leading-relaxed font-sans">
                      向彩衣吹笛者表达守约诚心、直面黑雾慷慨吟颂人类理智之真理，救赎亡魂，光荣退场。
                    </span>
                  </div>
                </div>
              </div>

              {/* Instructions expanded inline if active */}
              {showInstructions && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-black/40 border border-[#2d2116] p-3 rounded text-[11px] leading-relaxed font-sans mt-1"
                >
                  <p className="font-serif text-[#c5b399] font-bold mb-1">倾向系统说明：</p>
                  你做出的所有选择都会记录在你的心理罗盘上：
                  <ul className="list-disc list-inside mt-1 flex flex-col gap-1 text-stone-400">
                    <li><strong className="text-amber-100 font-serif">理性：</strong> 追求客观事实，冷静客观分析</li>
                    <li><strong className="text-amber-100 font-serif">感性：</strong> 同情悲伤生民，依凭直觉灵感</li>
                    <li><strong className="text-amber-100 font-serif">探索：</strong> 勇探密室深井，搜求历史秘辛</li>
                    <li><strong className="text-amber-100 font-serif">保守：</strong> 寻求旧规安全，依循传统指引</li>
                  </ul>
                </motion.div>
              )}
            </div>
          </div>

          {/* Footer copyright */}
          <div className="w-full max-w-5xl mx-auto border-t border-[#362b1e]/30 pt-4 pb-4 text-center text-[10px] text-stone-600 font-sans">
            本剧本深度取材自 1348 欧洲爆发之瘟疫黑死病、哈梅尔花衣吹笛人、中世纪女巫审判及“死亡之舞”木雕绘画艺术等历史真案。
          </div>
        </div>
      )}


      {/* =================== CORE PLAY STAGE =================== */}
      {screen === 'PLAY' && (
        <div className="flex-1 w-full flex flex-col justify-start">
          
          {/* Main Stage Top Navigation Control panel HUD */}
          <div className="w-full bg-[#110b07] border-b border-[#2e2318] px-4 py-3 sticky top-0 z-30 shadow-lg flex flex-wrap gap-4 items-center justify-between">
            {/* Left elements: rollback/name */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setScreen('START')}
                id="back-to-menu-btn"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded bg-[#1e140d] border border-[#403123] text-stone-300 hover:text-white transition-all cursor-pointer"
              >
                <span>返回主页</span>
              </button>

              {/* History Rollback */}
              <button
                onClick={handleRollback}
                disabled={historyStack.length === 0}
                id="rollback-choice-btn"
                className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded border transition-all cursor-pointer ${
                  historyStack.length > 0 
                  ? 'bg-amber-950/20 border-amber-800 text-amber-200 hover:bg-amber-900/30' 
                  : 'bg-stone-900 border-stone-850 text-stone-600 opacity-40 cursor-not-allowed'
                }`}
                title="返回上一抉择，回退倾向得分"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>返回上一部</span>
              </button>
            </div>

            {/* Middle: Name indicator */}
            <div className="flex items-center gap-2.5 px-3 py-1 bg-[#1c120a] border border-[#3e2f20] rounded-full text-xs font-sans">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[#8b7355] font-serif pr-1">探秘客:</span>
              <span className="font-bold text-amber-100">{playerName}</span>
            </div>

            {/* Right: triggers Save/Collapse */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSaveLoadOpen(true)}
                id="top-hud-save-btn"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#52412f] bg-[#221810] text-[#c5b399] rounded-lg hover:border-amber-800 transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-amber-500" />
                <span>历史存盘</span>
              </button>

              <button
                onClick={() => setSidebarCollapsed(prev => !prev)}
                id="toggle-sidebar-collapse-btn"
                className="flex items-center justify-center p-1.5 border border-[#443527] bg-[#1a120b] text-[#c5b399] hover:text-white hover:border-[#6d553f] transition-all rounded cursor-pointer"
                title={sidebarCollapsed ? "展开旁注考据" : "叠收考据面板"}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </button>
            </div>
          </div>

          {/* Main screen content columns splitting story and lore details */}
          <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start relative z-20">
            
            {/* Column 1 (Left 2-slot block): Current Inventory/Quest state indicators */}
            <div className="col-span-1 lg:col-span-2 flex flex-col gap-4">
              {/* Inventory Sack */}
              <div className="bg-[#150f0b]/90 border border-[#3e3020] p-4 rounded-xl shadow-lg flex flex-col gap-3 font-sans select-none">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#8b7355] flex items-center gap-1.5 border-b border-[#3b2d1f] pb-1.5">
                  <Activity className="w-3.5 h-3.5 text-orange-500" />
                  随身背囊 (Sack)
                </span>
                
                {inventory.length === 0 ? (
                  <span className="text-[11px] text-stone-600 italic block py-2">
                    背囊空无一物...
                  </span>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {inventory.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center gap-1.5 text-xs text-amber-100 bg-[#2b1f14]/50 border border-[#443323] px-2 py-1 rounded"
                      >
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tendency Compass HUD metrics */}
              <div className="bg-[#150f0b]/90 border border-[#3e3020] p-4 rounded-xl shadow-lg flex flex-col gap-3.5 select-none text-[11px] font-sans">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#8b7355] flex items-center gap-1.5 border-b border-[#3b2d1f] pb-1.5">
                  <Compass className="w-3.5 h-3.5 text-blue-400" />
                  决策倾向罗盘
                </span>

                {/* Rationality vs Sentimental bar */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between font-serif text-[10px] tracking-normal mb-0.5">
                    <span className="text-emerald-300 font-bold">理性 ({ratios.rationalPct}%)</span>
                    <span className="text-pink-300 font-bold">感性 ({ratios.sentimentalPct}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#2a1d13] rounded-full overflow-hidden flex">
                    <div 
                      className="bg-emerald-600 h-full transition-all duration-500" 
                      style={{ width: `${ratios.rationalPct}%` }}
                    />
                    <div 
                      className="bg-pink-600 h-full transition-all duration-500" 
                      style={{ width: `${ratios.sentimentalPct}%` }}
                    />
                  </div>
                </div>

                {/* Explore vs Caution bar */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between font-serif text-[10px] tracking-normal mb-0.5">
                    <span className="text-sky-300 font-bold">探索 ({ratios.explorePct}%)</span>
                    <span className="text-amber-400 font-bold">保守 ({ratios.cautionPct}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#2a1d13] rounded-full overflow-hidden flex">
                    <div 
                      className="bg-sky-600 h-full transition-all duration-500" 
                      style={{ width: `${ratios.explorePct}%` }}
                    />
                    <div 
                      className="bg-amber-600 h-full transition-all duration-500" 
                      style={{ width: `${ratios.cautionPct}%` }}
                    />
                  </div>
                </div>

                {/* Audio Synth for Mobile */}
                <div className="md:hidden pt-2 border-t border-[#312519]">
                  <AudioSynthesizer 
                    isPlaying={isPlayingBgm} 
                    onTogglePlaying={setIsPlayingBgm}
                    volume={masterVolume}
                    onVolumeChange={setMasterVolume}
                  />
                </div>
              </div>
            </div>

            {/* Column 2 (Middle parchment scroll 7-slot block): Main Screen text content */}
            <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">
              
              {/* Massive wide scene atmospheric window displaying generated scene art */}
              <div className="relative border-4 border-[#3e3020] bg-black rounded-2xl overflow-hidden h-64 md:h-80 shadow-2xl flex items-center justify-center">
                <img
                  src={currentChapter.bgImage}
                  alt={currentChapter.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90 brightness-[0.7] focus:scale-105 transition-all duration-1000"
                />
                
                {/* Vignette dark screen framework */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e0a07] via-transparent to-[#0e0a07]/50 mix-blend-multiply" />
                
                {/* Visualizer marker overlay */}
                <div className="absolute top-4 left-4 flex items-center gap-1 px-2.5 py-1 bg-black/60 border border-[#52412f]/40 text-[10px] text-amber-200 tracking-wider uppercase backdrop-blur font-sans rounded-full">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>{currentChapter.sceneTitle || "荒旧古迹"}</span>
                </div>

                <div className="absolute bottom-4 right-4 flex items-center gap-1.5 px-2 bg-black/50 border border-stone-800 rounded py-0.5 text-[9px] text-[#8b7355] font-sans">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Era • 1348</span>
                </div>
              </div>

              {/* The Parchment dynamic Scroll Layout */}
              <ScrollLayout isUnrolling={isScrollUnrolling}>
                <div className="flex flex-col gap-6 text-[#2c1e11]">
                  
                  {/* Current Active dialog speaker & visual badges details */}
                  <div className="flex flex-col md:flex-row gap-6 border-b border-[#7d6148]/30 pb-5">
                    {/* Speaker 立绘 */}
                    {renderSpeakerAvatar()}

                    {/* Dialog content area */}
                    <div className="flex-1 flex flex-col gap-3">
                      <div className="flex justify-between items-center bg-[#8f7457]/10 p-1.5 rounded border border-[#7d6148]/15">
                        <span className="text-xs font-bold font-sans text-amber-950 uppercase tracking-widest pl-1">
                          叙事段落 (NARRATIVE DIALOGUE)
                        </span>
                        <span className="text-[10px] text-stone-600 font-mono italic">
                          ID: {currentChapterId}
                        </span>
                      </div>
                      
                      {/* Dialogue body */}
                      <p className="text-sm leading-relaxed text-justify indent-6 tracking-normal whitespace-pre-wrap font-serif font-bold text-stone-900 pr-1 select-text">
                        {currentChapter.paragraph}
                      </p>
                    </div>
                  </div>

                  {/* Multiple choices option stack */}
                  <div className="flex flex-col gap-3 mt-1.5 md:pl-2">
                    <span className="text-xs uppercase font-sans font-bold text-emerald-950 tracking-widest leading-none mb-1">
                      选择前行的分岔印记 (Player Decisions):
                    </span>

                    {currentChapter.choices.map((choice, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleChoice(choice.targetChapterId, choice.tendencyEffects)}
                        id={`current-chapter-choice-${idx}-btn`}
                        className="w-full text-left p-3.5 rounded-xl bg-gradient-to-r from-[#ebdca6] to-[#e1cd93] hover:from-[#f4e6b5] hover:to-[#ebdbad] border border-[#a89063] hover:border-amber-700 shadow-[0_3px_5px_rgba(0,0,0,0.15)] flex gap-3 text-sm text-stone-900 font-serif font-bold tracking-normal transition-all duration-300 transform md:hover:-translate-y-0.5 cursor-pointer relative overflow-hidden group select-none"
                      >
                        {/* Interactive red spot on hover */}
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#a83232] translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        
                        <span className="p-1 px-2 rounded-full bg-[#1c120a] group-hover:bg-[#a83232] text-amber-200 text-xs text-center shrink-0 leading-none h-6 flex items-center justify-center font-mono font-bold transition-transform group-hover:scale-105">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        
                        <span className="flex-1 leading-snug">{choice.text}</span>
                      </button>
                    ))}
                  </div>

                </div>
              </ScrollLayout>

            </div>

            {/* Column 3 (Right 3-slot block): History / Lore details side bar */}
            {!sidebarCollapsed && (
              <div className="col-span-1 lg:col-span-3">
                <SidebarLore lore={currentChapter.lore} />
              </div>
            )}

          </div>

        </div>
      )}


      {/* =================== ENDING CARD =================== */}
      {screen === 'ENDING' && (
        <div 
          className="relative flex-1 flex flex-col justify-center items-center p-6 bg-[#000]"
          style={{
            backgroundImage: 'radial-gradient(circle at center, #1b0e0a 0%, #030202 100%)',
            boxShadow: 'inset 0 0 100px rgba(0,0,0,0.95)'
          }}
        >
          {/* Real-time ending backdrop canvas particles for deep horror */}
          <CanvasParticles effect={activeEndingId === 'ending3' ? 'pulse' : activeEndingId === 'ending1' ? 'blood' : 'mist'} />

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-3xl bg-[#1a0f0a] border-4 border-[#732a19] p-8 rounded-3xl shadow-[0_20px_60px_rgba(115,42,25,0.4)] relative z-20 flex flex-col gap-6"
            style={{
              backgroundImage: 'linear-gradient(185deg, #180905 0%, #0d0402 100%)'
            }}
          >
            {/* Header with Ending Prefix badge */}
            <div className="text-center border-b border-[#47190f] pb-5">
              <span className="px-3.5 py-1 rounded bg-[#a83232]/10 border border-[#a83232]/50 text-red-400 font-mono text-xs uppercase tracking-widest font-bold">
                {ENDINGS[activeEndingId]?.suffix || "Outcome"}
              </span>
              <h2 className="text-2xl md:text-3.5xl font-bold font-serif text-amber-100 tracking-wider mt-3">
                {ENDINGS[activeEndingId]?.title || "命运的折痕"}
              </h2>
              <p className="text-xs text-[#a38662] mt-1 italic font-sans">
                {ENDINGS[activeEndingId]?.subtitle || "迷离在尘埃之下的未知抉择"}
              </p>
            </div>

            {/* Widescreen story recap */}
            <div className="bg-[#0c0503] border border-[#3e1810] p-5 md:p-6 rounded-xl flex flex-col gap-3.5 max-h-72 overflow-y-auto custom-scrollbar select-text">
              <p className="text-xs md:text-sm text-[#d1bfac] leading-relaxed text-justify indent-6 whitespace-pre-wrap">
                {ENDINGS[activeEndingId]?.paragraph}
              </p>
            </div>

            {/* Psychological Compass Profile Summary based on calculated scores */}
            <div className="bg-gradient-to-r from-[#21120a] to-[#120703] border border-[#522316] rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* Radial Metrics */}
              <div className="md:col-span-1 flex flex-col gap-3 select-none">
                <span className="text-[10px] uppercase font-sans font-bold text-amber-500 tracking-wider">
                  决策综合数理 (Worldview Stats)
                </span>
                
                <div className="flex flex-col gap-1 text-[11px] font-sans text-stone-300">
                  <div className="flex justify-between">
                    <span>抗辩理性:</span>
                    <span className="text-emerald-400">{ratios.rationalPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>同理感性:</span>
                    <span className="text-pink-400">{ratios.sentimentalPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>深谷探索:</span>
                    <span className="text-sky-400">{ratios.explorePct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>保守避险:</span>
                    <span className="text-amber-500">{ratios.cautionPct}%</span>
                  </div>
                </div>
              </div>

              {/* Personality Profiling based on dom tendency ratios */}
              <div className="md:col-span-2 border-t md:border-t-0 md:border-l border-[#522316] pt-4 md:pt-0 md:pl-6 flex flex-col gap-1.5">
                <span className="text-[10px] uppercase font-sans font-bold text-[#8b7355] tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  心智罗盘鉴定 (Psychological Profile)
                </span>
                
                {(() => {
                  const profile = getPsychologicalProfile(
                    tendencies.RATIONAL,
                    tendencies.SENTIMENTAL,
                    tendencies.EXPLORATIVE,
                    tendencies.CAUTIOUS
                  );
                  return (
                    <>
                      <h4 className="text-md font-bold font-serif text-amber-200">
                        {profile.title}
                      </h4>
                      <p className="text-xs text-[#a08d75] leading-relaxed font-sans text-justify">
                        {profile.desc}
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Actions panel */}
            <div className="flex items-center justify-center gap-4 border-t border-[#47190f] pt-5">
              <button
                onClick={() => setScreen('START')}
                id="end-back-to-home-btn"
                className="px-5 py-2.5 text-xs rounded-lg border border-[#52412f] bg-[#1a120c] font-sans font-bold text-stone-400 hover:text-white transition-all cursor-pointer"
              >
                返回主菜单
              </button>

              <button
                onClick={handleRestart}
                id="restart-adventure-btn"
                className="px-6 py-3 text-sm rounded-lg bg-gradient-to-r from-red-800 to-red-950 border border-red-500 hover:border-red-400 font-sans font-bold text-amber-100 shadow-lg flex items-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5 transition-all"
              >
                <RotateCcw className="w-4 h-4 text-amber-400 animate-spin-slow" />
                <span>重整行装再进深宅 (Try Again)</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
