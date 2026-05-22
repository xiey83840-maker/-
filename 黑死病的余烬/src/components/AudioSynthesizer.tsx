/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Music, Bell, Wind, AlertCircle, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AudioSynthesizerProps {
  isPlaying: boolean;
  onTogglePlaying: (playing: boolean) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
}

export default function AudioSynthesizer({
  isPlaying,
  onTogglePlaying,
  volume,
  onVolumeChange
}: AudioSynthesizerProps) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  
  // Audio control collapsible & mute states
  const [isMuted, setIsMuted] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);
  
  // Audio sources
  const droneOscsRef = useRef<OscillatorNode[]>([]);
  const droneGainRef = useRef<GainNode | null>(null);
  
  const [bellVol, setBellVol] = useState(0.8);
  const [droneVol, setDroneVol] = useState(0.4);
  const [fluteVol, setFluteVol] = useState(0.6);
  
  const melodyTimerRef = useRef<NodeJS.Timeout | null>(null);
  const bellTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Audio Context on demand
  const initAudio = () => {
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') return;
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioContextRef.current = ctx;
      
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, ctx.currentTime);
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // Create ambient drone
      createDrone(ctx, masterGain);
      
      // Start periodic melodies or bell charges
      scheduleMelody();
      scheduleBell();
    } catch (e) {
      console.error("Failed to initialize Web Audio API:", e);
    }
  };

  // Sync Master Volume
  useEffect(() => {
    if (masterGainRef.current && audioContextRef.current && audioContextRef.current.state !== 'closed') {
      const targetVolume = isMuted ? 0 : volume;
      try {
        masterGainRef.current.gain.setValueAtTime(targetVolume, audioContextRef.current.currentTime);
      } catch (e) {
        console.warn("Failed to set master gain value:", e);
      }
    }
  }, [volume, isMuted]);

  // Sync Play / Pause state
  useEffect(() => {
    let active = true;
    let suspendTimeout: NodeJS.Timeout | null = null;

    if (isPlaying) {
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        initAudio();
      } else if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume().catch((err) => {
          console.warn("Failed to resume AudioContext:", err);
        });
      }
      
      // Unmute drone
      if (droneGainRef.current && audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try {
          droneGainRef.current.gain.linearRampToValueAtTime(
            droneVol * 0.15,
            audioContextRef.current.currentTime + 2.0
          );
        } catch (e) {
          console.warn("Failed to set drone gain:", e);
        }
      }
    } else {
      // Mute drone
      if (droneGainRef.current && audioContextRef.current && audioContextRef.current.state !== 'closed') {
        try {
          droneGainRef.current.gain.linearRampToValueAtTime(
            0,
            audioContextRef.current.currentTime + 0.8
          );
        } catch (e) {
          console.warn("Failed to mute drone gain:", e);
        }
      }
      if (audioContextRef.current && audioContextRef.current.state === 'running') {
        // We defer suspension so that lingering SFX can decay
        suspendTimeout = setTimeout(() => {
          if (active && !isPlaying && audioContextRef.current && audioContextRef.current.state === 'running') {
            audioContextRef.current.suspend().catch((err) => {
              console.warn("Failed to suspend AudioContext on pause:", err);
            });
          }
        }, 1000);
      }
    }

    return () => {
      active = false;
      if (suspendTimeout) {
        clearTimeout(suspendTimeout);
      }
    };
  }, [isPlaying]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (melodyTimerRef.current) clearInterval(melodyTimerRef.current);
      if (bellTimerRef.current) clearInterval(bellTimerRef.current);
      if (audioContextRef.current) {
        const ctx = audioContextRef.current;
        if (ctx.state !== 'closed') {
          try {
            ctx.close().catch((err) => {
              console.warn("Error closing AudioContext on unmount:", err);
            });
          } catch (e) {
            console.warn("Failed to trigger close on AudioContext:", e);
          }
        }
        audioContextRef.current = null;
      }
    };
  }, []);

  // Update specific channel volumes
  useEffect(() => {
    if (droneGainRef.current && audioContextRef.current && isPlaying) {
      droneGainRef.current.gain.setValueAtTime(droneVol * 0.15, audioContextRef.current.currentTime);
    }
  }, [droneVol]);

  // Synthesize Ominous Cathedral Organ Drone
  const createDrone = (ctx: AudioContext, destination: AudioNode) => {
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(isPlaying ? droneVol * 0.15 : 0, ctx.currentTime);
    
    // Add low pass filter for deep rumble
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, ctx.currentTime);
    
    droneGain.connect(filter);
    filter.connect(destination);
    droneGainRef.current = droneGain;

    // Use multiple low detuned triangle waves
    const frequencies = [65.41, 130.81, 98.00, 196.00]; // C2, C3, G2, G3 (sub chord)
    
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      // detune slightly for choral beating
      osc.detune.setValueAtTime((idx - 1.5) * 6, ctx.currentTime);
      
      const oscGain = ctx.createGain();
      // Wave volume distribution
      oscGain.gain.setValueAtTime(idx === 0 ? 0.8 : 0.4 / idx, ctx.currentTime);
      
      // Hook a subtle LFO to the oscillator gain to make the sound wave pulse
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.1 + idx * 0.05, ctx.currentTime); // very slow
      
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.12, ctx.currentTime);
      
      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);
      
      osc.connect(oscGain);
      oscGain.connect(droneGain);
      
      lfo.start();
      osc.start();
      
      droneOscsRef.current.push(osc);
    });
  };

  // Synthesize Ominous Wooden Flute melody (Pied Piper's haunt)
  const playPiperFluteMelody = () => {
    const ctx = audioContextRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !isPlaying || fluteVol === 0) return;

    const baseTime = ctx.currentTime;
    
    // An eerie medieval minor pentatonic sequence
    const notes = [261.63, 311.13, 392.00, 415.30, 311.13, 369.99, 293.66, 261.63]; // C4, D#4, G4, G#4, D#4, F#4, D4, C4
    const noteDurs = [0.6, 0.4, 0.6, 0.4, 1.0, 0.5, 0.5, 1.2];
    
    let timeOffset = 0;
    
    notes.forEach((freq, i) => {
      const noteTime = baseTime + timeOffset;
      const duration = noteDurs[i];
      timeOffset += duration + 0.1;
      
      // 1. Core woodwind oscillator
      const osc = ctx.createOscillator();
      osc.type = 'triangle'; // triangle gives hollow wind pipe timbre
      osc.frequency.setValueAtTime(freq, noteTime);
      
      // Subtle vibrato (medieval flute tremor)
      const vibrato = ctx.createOscillator();
      vibrato.type = 'sine';
      vibrato.frequency.setValueAtTime(5.5, noteTime); // 5.5 Hz vibrato
      
      const vibratoGain = ctx.createGain();
      vibratoGain.gain.setValueAtTime(3.5, noteTime); // small pitch swing
      
      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.frequency);
      
      // 2. Breath whisper noise track (creates dusty realistic blow sound)
      const bufferSize = ctx.sampleRate * duration;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(freq * 2.0, noteTime); // track harmonic spectrum
      noiseFilter.Q.setValueAtTime(10, noteTime);
      
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.015 * fluteVol, noteTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, noteTime + duration);
      
      noiseNode.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(master);
      
      // 3. Flute Main Envelope
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, noteTime);
      gainNode.gain.linearRampToValueAtTime(0.20 * fluteVol, noteTime + 0.08); // soft flute attack
      gainNode.gain.setValueAtTime(0.20 * fluteVol, noteTime + duration - 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, noteTime + duration); // smooth release

      // 4. Hollow resonator filter
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(freq, noteTime);
      windFilter.Q.setValueAtTime(3.0, noteTime);
      
      osc.connect(windFilter);
      windFilter.connect(gainNode);
      gainNode.connect(master);
      
      // Start/Stop nodes
      vibrato.start(noteTime);
      osc.start(noteTime);
      noiseNode.start(noteTime);
      
      vibrato.stop(noteTime + duration);
      osc.stop(noteTime + duration);
      noiseNode.stop(noteTime + duration);
    });
  };

  // Synthesize Bells of Belfry (Plague Toll)
  const triggerBellToll = () => {
    const ctx = audioContextRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !isPlaying || bellVol === 0) return;

    const baseTime = ctx.currentTime;
    
    // Church bell contains odd inharmonically detuned frequencies
    const fundamental = 92.50; // F#2 deep toll
    // Multipliers for bells: 1 (f), 2 (octave), 2.4 (minor 3rd - crucial), 3 (fifth), 4.2
    const ratios = [0.5, 1.0, 1.2, 1.5, 2.0, 2.4, 3.0, 3.8, 4.2];
    const decay = 8.0; // long ring

    const bellGain = ctx.createGain();
    bellGain.gain.setValueAtTime(0, baseTime);
    bellGain.gain.linearRampToValueAtTime(0.35 * bellVol, baseTime + 0.01); // explosive strike
    bellGain.gain.exponentialRampToValueAtTime(0.0001, baseTime + decay);
    
    bellGain.connect(master);
    
    ratios.forEach((ratio, i) => {
      const osc = ctx.createOscillator();
      // Sine and triangle combined for thick bronze bell hit
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(fundamental * ratio, baseTime);
      
      // Detune slightly for heavy ancient beating bronze
      osc.detune.setValueAtTime((i % 3 - 1) * 8, baseTime);
      
      const nodeGain = ctx.createGain();
      // higher partials decay faster
      const partitionVolume = (1.5 / (i + 1)) * (i === 5 ? 0.7 : 0.4); // emphasize minor 3rd partial (idx 5)
      nodeGain.gain.setValueAtTime(partitionVolume, baseTime);
      nodeGain.gain.exponentialRampToValueAtTime(0.0002, baseTime + (decay / (i * 0.45 + 1)));

      osc.connect(nodeGain);
      nodeGain.connect(bellGain);
      osc.start(baseTime);
      osc.stop(baseTime + decay + 0.5);
    });
  };

  // Periodic scheduling
  const scheduleMelody = () => {
    if (melodyTimerRef.current) clearInterval(melodyTimerRef.current);
    
    // Play melody once every 28 seconds
    melodyTimerRef.current = setInterval(() => {
      if (isPlaying) {
        playPiperFluteMelody();
      }
    }, 28000);
    
    // Play first melody after short wait to avoid overloading
    setTimeout(() => {
      if (isPlaying) playPiperFluteMelody();
    }, 4000);
  };

  const scheduleBell = () => {
    if (bellTimerRef.current) clearInterval(bellTimerRef.current);
    
    // Bell chimes once every 24 seconds
    bellTimerRef.current = setInterval(() => {
      if (isPlaying) {
        triggerBellToll();
      }
    }, 24000);

    setTimeout(() => {
      if (isPlaying) triggerBellToll();
    }, 1500);
  };

  // Synthesize Interactive Parchment Roll SFX (filtered white noise)
  const triggerParchmentSFX = () => {
    const ctx = audioContextRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || !isPlaying) return;

    const baseTime = ctx.currentTime;
    const duration = 0.5;

    // Create noise source
    const bufferSize = ctx.sampleRate * duration;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;

    // Highpass + Bandpass filter cascade mimics paper friction
    const filter1 = ctx.createBiquadFilter();
    filter1.type = 'highpass';
    filter1.frequency.setValueAtTime(300, baseTime);

    const filter2 = ctx.createBiquadFilter();
    filter2.type = 'bandpass';
    filter2.frequency.setValueAtTime(1200, baseTime);
    filter2.frequency.exponentialRampToValueAtTime(800, baseTime + duration);
    filter2.Q.setValueAtTime(1.5, baseTime);

    const sfxGain = ctx.createGain();
    sfxGain.gain.setValueAtTime(0, baseTime);
    sfxGain.gain.linearRampToValueAtTime(0.04, baseTime + 0.05); // swift attack
    sfxGain.gain.linearRampToValueAtTime(0.02, baseTime + 0.2);
    sfxGain.gain.exponentialRampToValueAtTime(0.0001, baseTime + duration);

    noiseNode.connect(filter1);
    filter1.connect(filter2);
    filter2.connect(sfxGain);
    sfxGain.connect(master);

    noiseNode.start(baseTime);
    noiseNode.stop(baseTime + duration);
  };

  // Handle manual BGM Toggle
  const handleToggle = () => {
    if (!isPlaying) {
      // User clicked play, we must initialize or resume
      onTogglePlaying(true);
      // Trigger sounds immediately
      setTimeout(() => {
        triggerBellToll();
      }, 300);
    } else {
      onTogglePlaying(false);
    }
  };

  return (
    <div className={`bg-[#1a1512]/95 border-2 border-[#362a1f] rounded-xl shadow-2xl flex flex-col font-serif text-[#c5b399] tracking-wide transition-all hover:border-[#52412f] select-none ${isCollapsed ? 'p-2.5 w-64 md:w-72' : 'p-4 max-w-sm w-full'}`}>
      {/* ALWAYS SHOW: Compact Row / Header Bar */}
      <div className="flex items-center justify-between gap-2.5 w-full">
        <div className="flex items-center gap-1.5 shrink-0">
          {isPlaying && !isMuted ? (
            <div className="flex items-end gap-0.5 h-3.5 w-4 pb-0.5">
              <span className="w-0.5 bg-red-500 h-2 animate-[pulse_1s_infinite_100ms] rounded-full" />
              <span className="w-0.5 bg-red-400 h-3 animate-[pulse_1.2s_infinite_300ms] rounded-full" />
              <span className="w-0.5 bg-red-400 h-1.5 animate-[pulse_0.8s_infinite_200ms] rounded-full" />
              <span className="w-0.5 bg-red-300 h-2.5 animate-[pulse_1.1s_infinite_400ms] rounded-full" />
            </div>
          ) : (
            <Music className="w-3.5 h-3.5 text-[#8b7355] shrink-0" />
          )}
          <span className="text-[11px] font-sans font-bold text-[#8b7355] tracking-tight">
            背景音频
          </span>
        </div>

        <div className="flex items-center gap-1 bg-black/35 p-0.5 rounded border border-[#2d2117]/60 shrink-0">
          {/* Play/Pause BGM button */}
          <button
            onClick={handleToggle}
            id="audio-synth-toggle-btn"
            className={`px-2 py-0.5 text-[9px] font-sans border rounded transition-all cursor-pointer ${
              isPlaying 
                ? 'bg-[#a83232]/10 border-[#a83232]/50 text-red-200 hover:bg-[#a83232]/20' 
                : 'bg-[#211a13] border-transparent text-stone-500 hover:text-stone-300'
            }`}
            title={isPlaying ? "暂停中世纪合成器" : "开启合成器"}
          >
            {isPlaying ? "吟唱" : "静置"}
          </button>

          {/* Mute All Toggle Button */}
          <button
            onClick={() => setIsMuted(prev => !prev)}
            id="audio-mute-all-btn"
            className={`px-1.5 py-0.5 text-[9px] font-sans border rounded transition-all cursor-pointer flex items-center gap-1 ${
              isMuted
                ? 'bg-red-950/40 border-red-800 text-red-300 hover:bg-red-900/30 font-bold'
                : 'bg-[#211a13] border-transparent text-amber-200/80 hover:text-[#ebdcc6]'
            }`}
            title={isMuted ? "解除一键静音" : "一键静音 (保持滑块位置)"}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3 h-3 text-red-400 shrink-0" />
                <span>静音中</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3 h-3 text-amber-500 shrink-0" />
                <span>鸣奏</span>
              </>
            )}
          </button>

          {/* Collapsible Trigger toggle button */}
          <button
            onClick={() => setIsCollapsed(prev => !prev)}
            id="audio-expand-toggle-btn"
            className={`p-1 border rounded transition-all cursor-pointer ${
              !isCollapsed 
                ? 'border-amber-700 bg-amber-950/20 text-amber-100' 
                : 'border-transparent bg-[#211a13] text-[#8b7355] hover:text-amber-200'
            }`}
            title={isCollapsed ? "展开细节调节页面" : "折叠声音设置"}
          >
            <SlidersHorizontal className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Collapsible details and sliders block (collapses with motion) */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden flex flex-col gap-3 mt-3 border-t border-[#362a1f]/80 pt-3"
          >
            {/* Audio info */}
            <div className="text-[10px] text-[#8b7355] leading-relaxed flex items-center gap-1.5 bg-[#120e0b] p-1.5 rounded border border-[#231b14] select-none font-sans">
              <AlertCircle className="w-3.5 h-3.5 text-[#8b7355] shrink-0" />
              <span>纯Web Audio波形实时合成，提供高保真中世纪宿命声场。</span>
            </div>

            {/* Manual sound triggers */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => { initAudio(); triggerBellToll(); }}
                disabled={!isPlaying || isMuted}
                id="bell-toll-btn"
                className="flex flex-col items-center justify-center p-1.5 rounded bg-[#231b14] border border-[#3e3023] hover:border-[#8b7355] transition-all group disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-[#8b7355] group-hover:text-red-400 group-hover:animate-bounce transition-colors mb-0.5" />
                <span className="text-[9px] text-[#c5b399] font-sans">丧钟 (Bell)</span>
              </button>

              <button
                onClick={() => { initAudio(); playPiperFluteMelody(); }}
                disabled={!isPlaying || isMuted}
                id="piper-flute-btn"
                className="flex flex-col items-center justify-center p-1.5 rounded bg-[#231b14] border border-[#3e3023] hover:border-[#8b7355] transition-all group disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <Wind className="w-3.5 h-3.5 text-[#8b7355] group-hover:text-blue-400 transition-colors mb-0.5" />
                <span className="text-[9px] text-[#c5b399] font-sans">笛音 (Flute)</span>
              </button>

              <button
                onClick={() => { initAudio(); triggerParchmentSFX(); }}
                disabled={!isPlaying || isMuted}
                id="paper-sfx-btn"
                className="flex flex-col items-center justify-center p-1.5 rounded bg-[#231b14] border border-[#3e3023] hover:border-[#8b7355] transition-all group disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-[#8b7355] group-hover:text-yellow-400 mb-0.5 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
                <span className="text-[9px] text-[#c5b399] font-sans">翻书 (Scroll)</span>
              </button>
            </div>

            {/* Slider Controls */}
            <div className="flex flex-col gap-2 mt-1">
              {/* Master Volume */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[9px] text-[#8b7355] uppercase font-sans">
                  <span>总音量 (Master)</span>
                  <span>{Math.round(volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  disabled={isMuted}
                  className="w-full h-1 bg-[#231b14] rounded-lg appearance-none cursor-pointer accent-[#a83232] disabled:opacity-30"
                />
              </div>

              {/* Dynamic volumes organ and flute */}
              {isPlaying && (
                <div className="flex flex-col gap-2 pt-1 border-t border-[#362a1f]/40">
                  {/* Drone volume */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[9px] text-[#8b7355] font-sans">
                      <span>低音风琴 (Cathedral Organ)</span>
                      <span>{Math.round(droneVol * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={droneVol}
                      onChange={(e) => setDroneVol(parseFloat(e.target.value))}
                      disabled={isMuted}
                      className="w-full h-1 bg-[#191410] rounded-lg appearance-none cursor-pointer accent-[#8b7355] disabled:opacity-30"
                    />
                  </div>

                  {/* Piper volume */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[9px] text-[#8b7355] font-sans">
                      <span>彩衣笛魂 (Piper's Reed)</span>
                      <span>{Math.round(fluteVol * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={fluteVol}
                      onChange={(e) => setFluteVol(parseFloat(e.target.value))}
                      disabled={isMuted}
                      className="w-full h-1 bg-[#191410] rounded-lg appearance-none cursor-pointer accent-[#8b7355] disabled:opacity-30"
                    />
                  </div>

                  {/* Bell channel volume */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex justify-between text-[9px] text-[#8b7355] font-sans">
                      <span>丧钟回音 (Belfry Toll)</span>
                      <span>{Math.round(bellVol * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={bellVol}
                      onChange={(e) => setBellVol(parseFloat(e.target.value))}
                      disabled={isMuted}
                      className="w-full h-1 bg-[#191410] rounded-lg appearance-none cursor-pointer accent-[#8b7355] disabled:opacity-30"
                    />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
