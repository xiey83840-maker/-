/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Tendency {
  RATIONAL = 'RATIONAL',       // 理性
  SENTIMENTAL = 'SENTIMENTAL', // 感性
  EXPLORATIVE = 'EXPLORATIVE', // 探索
  CAUTIOUS = 'CAUTIOUS'        // 保守
}

export interface Choice {
  text: string;
  targetChapterId: string;
  tendencyEffects: {
    [key in Tendency]?: number;
  };
  narrativeLead?: string; // narrative description after clicking
}

export interface LoreItem {
  title: string;
  subtitle?: string;
  source?: string;
  content: string;
  illustrationType?: 'doctor' | 'witch' | 'piper' | 'flagellant' | 'danse' | 'plague';
}

export interface Chapter {
  id: string;
  title: string;
  sceneTitle?: string;
  paragraph: string;
  speaker?: string;
  avatarSprite?: string; // Pixel art character designation
  bgImage?: string; // Path of generated pixel art or fallback
  canvasEffect?: 'pulse' | 'rats' | 'ghosts' | 'blood' | 'mist' | 'none'; // procedural canvas backing
  choices: Choice[];
  lore: LoreItem;
}

export interface GameState {
  currentChapterId: string;
  choiceHistory: string[]; // for rollback rollback functionality
  tendencies: {
    [key in Tendency]: number;
  };
  inventory: string[]; // e.g., 'secret_letter', 'golden_key', 'amulet', 'shovel'
  playerName: string;
  bgmVolume: number;
  isBgmPlaying: boolean;
  activeSaveSlot: number | null;
}

export interface SaveSlot {
  id: number;
  timestamp: string;
  gameState: {
    currentChapterId: string;
    choiceHistory: string[];
    tendencies: {
      [key in Tendency]: number;
    };
    inventory: string[];
    playerName: string;
  };
  chapterTitle: string;
}
