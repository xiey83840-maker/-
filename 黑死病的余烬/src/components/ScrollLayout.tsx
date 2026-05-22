/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ReactNode } from 'react';

interface ScrollLayoutProps {
  children: ReactNode;
  isUnrolling: boolean;
}

export default function ScrollLayout({ children, isUnrolling }: ScrollLayoutProps) {
  return (
    <div className="relative w-full max-w-4xl mx-auto py-8 px-4 flex flex-col items-center">
      
      {/* Top Scroll Cylinder (Wooden Roller Reel) */}
      <motion.div
        initial={{ scaleX: 0.8 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative w-[96%] h-6 bg-gradient-to-b from-[#1c120a] via-[#4a321e] to-[#140b05] rounded-full border-y border-[#67513d] flex justify-between items-center px-4 shadow-[0_4px_10px_rgba(0,0,0,0.7)] z-30"
      >
        {/* Metal Caps on ends */}
        <div className="absolute left-0 w-3 h-8 bg-gradient-to-r from-yellow-700 via-amber-500 to-yellow-900 rounded-l border border-yellow-800 -translate-x-1" />
        <div className="absolute right-0 w-3 h-8 bg-gradient-to-l from-yellow-700 via-amber-500 to-yellow-900 rounded-r border border-yellow-800 translate-x-1" />
        
        {/* Fine gold engravings on the wood reel */}
        <div className="w-8 h-1 bg-yellow-600/30 rounded-full" />
        <div className="w-24 h-0.5 bg-yellow-600/20 rounded-full" />
        <div className="w-8 h-1 bg-yellow-600/30 rounded-full" />
      </motion.div>

      {/* Main Parchment body with height unrolling simulation in motion */}
      <motion.div
        initial={{ height: 100, opacity: 0.8 }}
        animate={{ 
          height: isUnrolling ? 'auto' : 100, 
          opacity: 1 
        }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        className="w-full bg-[#f4ebd0] border-x-[12px] border-[#d8c39e] shadow-[0_15px_30px_rgba(0,0,0,0.8)] overflow-hidden relative"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 50%, rgba(244,235,208,0) 60%, rgba(28,18,10,0.18) 100%),
            linear-gradient(to right, rgba(0,0,0,0.1) 0%, rgba(255,255,255,0.15) 3%, rgba(0,0,0,0) 8%, rgba(0,0,0,0) 92%, rgba(255,255,255,0.1) 97%, rgba(0,0,0,0.15) 100%)
          `,
          boxShadow: 'inset 0 0 40px rgba(44,30,17,0.3), 0 20px 40px rgba(0,0,0,0.6)'
        }}
      >
        {/* Vintage Parchment Texture overlay */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />
        
        {/* Distressed Burned spots/spots of history */}
        <div className="absolute top-10 left-6 w-12 h-6 bg-amber-900/10 rounded-full blur-md mix-blend-multiply" />
        <div className="absolute bottom-20 right-8 w-16 h-8 bg-amber-900/12 rounded-full blur-lg mix-blend-multiply" />
        <div className="absolute top-[40%] right-4 w-6 h-12 bg-amber-900/10 rounded-full blur-sm mix-blend-multiply" />

        {/* Dynamic inner margin margins with gothic double borders */}
        <div className="p-6 md:p-10 border-[3px] border-[#7d6148]/30 m-3 h-full flex flex-col relative z-20">
          
          {/* Gothic corner flourishes */}
          <div className="absolute top-1 left-1 text-[#7d6148]/60 font-sans font-bold select-none text-md">✥</div>
          <div className="absolute top-1 right-1 text-[#7d6148]/60 font-sans font-bold select-none text-md">✥</div>
          <div className="absolute bottom-1 left-1 text-[#7d6148]/60 font-sans font-bold select-none text-md">✥</div>
          <div className="absolute bottom-1 right-1 text-[#7d6148]/60 font-sans font-bold select-none text-md">✥</div>

          <div className="relative z-10 w-full h-full flex flex-col justify-between">
            {children}
          </div>
        </div>
      </motion.div>

      {/* Bottom Scroll Cylinder (Wooden Roller Reel) */}
      <motion.div
        initial={{ scaleX: 0.8 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative w-[96%] h-6 bg-gradient-to-b from-[#140b05] via-[#4a321e] to-[#1c120a] rounded-full border-y border-[#67513d] flex justify-between items-center px-4 shadow-[0_-4px_10px_rgba(0,0,0,0.7)] z-30 -mt-0.5"
      >
        {/* Metal Caps on ends */}
        <div className="absolute left-0 w-3 h-8 bg-gradient-to-r from-yellow-700 via-amber-500 to-yellow-900 rounded-l border border-yellow-800 -translate-x-1" />
        <div className="absolute right-0 w-3 h-8 bg-gradient-to-l from-yellow-700 via-amber-500 to-yellow-900 rounded-r border border-yellow-800 translate-x-1" />
        
        {/* Gold stripes */}
        <div className="w-8 h-1 bg-yellow-600/30 rounded-full" />
        <div className="w-24 h-0.5 bg-yellow-600/20 rounded-full" />
        <div className="w-8 h-1 bg-yellow-600/30 rounded-full" />
      </motion.div>

    </div>
  );
}
