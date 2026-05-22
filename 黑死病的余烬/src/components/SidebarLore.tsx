/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LoreItem } from '../types';
import { BookOpen, ShieldAlert, Compass, User, Feather, Cross } from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarLoreProps {
  lore: LoreItem;
  className?: string;
}

export default function SidebarLore({ lore, className = '' }: SidebarLoreProps) {
  // Map illustration type to appropriate image path if available
  const getThumbnail = (type: LoreItem['illustrationType']) => {
    switch (type) {
      case 'doctor':
        return '/src/assets/images/plague_doctor_1779479449749.png';
      case 'witch':
        return '/src/assets/images/medieval_witch_1779479468045.png';
      case 'piper':
        return '/src/assets/images/pied_piper_vintage_1779481102930.png';
      case 'danse':
        return '/src/assets/images/danse_macabre_1779481004727.png';
      case 'plague':
        return '/src/assets/images/medieval_plague_1779481082286.png';
      default:
        // Default / Cover
        return '/src/assets/images/cover_art_1779479409585.png';
    }
  };

  const getIcon = (type: LoreItem['illustrationType']) => {
    switch (type) {
      case 'doctor':
        return <User className="w-4 h-4 text-emerald-300" />;
      case 'witch':
        return <Compass className="w-4 h-4 text-purple-300" />;
      case 'piper':
        return <Feather className="w-4 h-4 text-amber-300" />;
      case 'flagellant':
        return <ShieldAlert className="w-4 h-4 text-red-300" />;
      case 'danse':
        return <Cross className="w-4 h-4 text-amber-500" />;
      default:
        return <BookOpen className="w-4 h-4 text-[#c5b399]" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.5 }}
      className={`relative bg-[#1c140e] border-2 border-[#52412f] text-[#c5b399] p-5 rounded-xl shadow-2xl flex flex-col gap-4 max-w-sm w-full font-serif ${className} select-none overflow-hidden`}
      style={{
        boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8), 0 10px 25px rgba(0,0,0,0.7)',
        backgroundImage: 'linear-gradient(135deg, #1c140e 0%, #17100b 100%)'
      }}
    >
      {/* Red Medieval Wax Seal Wax Stamp design overlay */}
      <div className="absolute -top-6 -right-6 w-16 h-16 bg-[#a83232] rounded-full opacity-10 blur-sm pointer-events-none" />
      <div className="absolute top-3 right-3 w-8 h-8 rounded-full border border-[#852727] bg-gradient-to-br from-[#c93d3d] to-[#4f0c0c] flex items-center justify-center text-[10px] text-white font-bold font-mono shadow-md">
        𝔖
      </div>

      {/* Decorative filigree header */}
      <div className="flex items-center gap-2 border-b border-[#52412f]/60 pb-3">
        <span className="p-1.5 bg-[#a83232]/15 border border-[#a83232]/30 rounded">
          {getIcon(lore.illustrationType)}
        </span>
        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-amber-100 flex items-center gap-1.5 font-sans">
            旁注考据 (Historical Chronicle)
          </h4>
          <span className="text-[10px] text-[#8b7355] block -mt-0.5">黑死病时期的历史真相与传说</span>
        </div>
      </div>

      {/* Narrative Thumbnail */}
      <div className="relative group overflow-hidden border border-[#52412f] rounded bg-black/40 h-28 shrink-0 flex items-center justify-center">
        <img
          src={getThumbnail(lore.illustrationType)}
          alt={lore.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#130d09] via-transparent to-transparent opacity-90" />
        <div className="absolute bottom-1.5 left-2 right-2 flex justify-between items-end">
          <span className="text-[10px] px-1.5 py-0.5 bg-black/60 text-[#d0bfab] uppercase font-sans tracking-wider border border-[#52412f]/40 rounded">
            {lore.illustrationType || 'lore'}
          </span>
          <span className="text-[9px] text-[#8b7355] font-sans">© Codeex 1348</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-md font-bold text-amber-200 border-b border-[#3b2d1f] pb-1 font-serif tracking-normal">
          {lore.title}
        </h3>
        {lore.subtitle && (
          <p className="text-[11px] text-[#a08d75] italic -mt-1 font-sans">
            {lore.subtitle}
          </p>
        )}
      </div>

      {/* Main explanation body text content */}
      <p className="text-xs text-[#a39480] leading-relaxed font-sans text-justify indent-4 overflow-y-auto max-h-[220px] pr-1.5 custom-scrollbar">
        {lore.content}
      </p>

      {/* Antiquarian citation footer details */}
      {lore.source && (
        <div className="border-t border-[#3b2d1f] pt-2.5 mt-auto flex items-center justify-between text-[10px] text-[#816c52] italic">
          <span className="flex items-center gap-1 font-sans">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-700" />
            典籍引用:
          </span>
          <span className="font-serif text-[9px] font-bold text-stone-500 break-all">{lore.source}</span>
        </div>
      )}
    </motion.div>
  );
}
