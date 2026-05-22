/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Save, FolderOpen, Trash2, X, BookmarkCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SaveSlot, GameState } from '../types';

interface SaveLoadSystemProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  onLoadState: (loadedState: GameState['currentChapterId'], tendencies: GameState['tendencies'], inventory: GameState['inventory'], history: GameState['choiceHistory']) => void;
  chapterTitle: string;
}

export default function SaveLoadSystem({
  isOpen,
  onClose,
  gameState,
  onLoadState,
  chapterTitle
}: SaveLoadSystemProps) {
  const [slots, setSlots] = useState<SaveSlot[]>([]);

  // Load slots from localStorage on load & open
  useEffect(() => {
    const loadedSlots: SaveSlot[] = [];
    for (let i = 1; i <= 3; i++) {
      const data = localStorage.getItem(`ashes_of_plague_slot_${i}`);
      if (data) {
        try {
          loadedSlots.push(JSON.parse(data));
        } catch (e) {
          console.error(`Failed parsing slot ${i}:`, e);
        }
      }
    }
    setSlots(loadedSlots);
  }, [isOpen]);

  // Handle saving to slot
  const handleSave = (slotId: number) => {
    const newSlot: SaveSlot = {
      id: slotId,
      timestamp: new Date().toLocaleString('zh-CN', { hour12: false }),
      chapterTitle,
      gameState: {
        currentChapterId: gameState.currentChapterId,
        choiceHistory: [...gameState.choiceHistory],
        tendencies: { ...gameState.tendencies },
        inventory: [...gameState.inventory],
        playerName: gameState.playerName
      }
    };

    localStorage.setItem(`ashes_of_plague_slot_${slotId}`, JSON.stringify(newSlot));
    
    // Update local slots list state
    setSlots(prev => {
      const filtered = prev.filter(s => s.id !== slotId);
      return [...filtered, newSlot].sort((a, b) => a.id - b.id);
    });
  };

  // Handle loading from slot
  const handleLoad = (slot: SaveSlot) => {
    onLoadState(
      slot.gameState.currentChapterId,
      slot.gameState.tendencies,
      slot.gameState.inventory,
      slot.gameState.choiceHistory
    );
    onClose();
  };

  // Handle wiping slot
  const handleWipe = (slotId: number) => {
    localStorage.removeItem(`ashes_of_plague_slot_${slotId}`);
    setSlots(prev => prev.filter(s => s.id !== slotId));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 transition-opacity">
          {/* Main Slate frame box */}
          <motion.div
            initial={{ scale: 0.9, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 15, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            id="saveload-modal-container"
            className="bg-[#1c130b] border-4 border-[#52412f] text-[#c5b399] p-6 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] max-w-lg w-full font-serif select-none relative"
            style={{
              backgroundImage: 'radial-gradient(circle at center, #261b10 0%, #110905 100%)',
              boxShadow: 'inset 0 0 40px rgba(0,0,0,0.9), 0 25px 50px rgba(0,0,0,0.9)'
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#5a4835] pb-3 mb-5">
              <div className="flex items-center gap-2">
                <BookmarkCheck className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold font-serif text-amber-100 tracking-wider">
                  档案卷宗槽 (Plague Record Slots)
                </h3>
              </div>
              <button
                onClick={onClose}
                id="close-save-load-btn"
                className="p-1 px-1.5 rounded bg-[#322315] hover:bg-red-900 border border-[#52412f] text-[#c5b399] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Introduction info */}
            <p className="text-xs text-[#8b7355] leading-relaxed mb-4 text-justify font-sans border-b border-[#3b2d1f] pb-3">
              你可以在此将当前在黑死病余烬里的所有倾向分、决策链及当前章节存入羊皮书简（共三个空余槽位），即便页面被刷新或重置，档案仍将长存。
            </p>

            {/* Grid of Slots */}
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map(slotNum => {
                const slotData = slots.find(s => s.id === slotNum);
                
                return (
                  <div
                    key={slotNum}
                    className={`border-2 p-3.5 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition-colors ${
                      slotData 
                        ? 'border-[#8b7355] bg-[#271d13]/60 hover:bg-[#271d13]' 
                        : 'border-[#3b2d1f]/40 bg-[#120a06]/80 border-dashed'
                    }`}
                  >
                    {/* Slot Info metadata */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-sans font-bold bg-[#4e3a27] text-amber-200 px-1.5 py-0.5 rounded leading-none">
                          卷宗 #{slotNum}
                        </span>
                        {slotData && (
                          <span className="text-[10px] text-stone-500 font-mono">
                            {slotData.timestamp}
                          </span>
                        )}
                      </div>
                      
                      <div className="mt-1">
                        {slotData ? (
                          <p className="text-sm font-bold text-amber-100 tracking-normal leading-snug">
                            {slotData.chapterTitle}
                          </p>
                        ) : (
                          <p className="text-xs font-sans italic text-stone-500">
                            - 暂无荒原档案 -
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#3a2b1f]/40 flex-wrap shrink-0">
                      {/* Save Button */}
                      <button
                        onClick={() => handleSave(slotNum)}
                        id={`save-slot-${slotNum}-btn`}
                        className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs rounded bg-[#4e3a27] hover:bg-[#836343] border border-[#6f5338] text-[#fbf0df] font-sans font-bold transition-all cursor-pointer shadow-sm shadow-black"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>存档</span>
                      </button>

                      {/* Load Button */}
                      {slotData ? (
                        <button
                          onClick={() => handleLoad(slotData)}
                          id={`load-slot-${slotNum}-btn`}
                          className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs rounded bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-600 hover:to-amber-800 border border-amber-500 text-stone-100 font-sans font-bold transition-all cursor-pointer shadow-sm shadow-black"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>读档</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs rounded bg-stone-900 border border-stone-800 text-stone-600 font-sans opacity-45 cursor-not-allowed cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>读档</span>
                        </button>
                      )}

                      {/* Delete Button */}
                      {slotData && (
                        <button
                          onClick={() => handleWipe(slotNum)}
                          id={`wipe-slot-${slotNum}-btn`}
                          className="px-2.5 py-1.5 rounded bg-black/40 hover:bg-red-950/80 border border-stone-800 hover:border-red-800 text-stone-500 hover:text-red-200 transition-all cursor-pointer"
                          title="彻底抹去档案"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-5 text-center">
              <span className="text-[10px] text-stone-500 font-sans">
                黑死病的余烬 © Grim Medieval Studio, 1348
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
