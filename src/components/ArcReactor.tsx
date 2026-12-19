/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mic, Activity, Cpu, Volume2 } from 'lucide-react';

export type ReactorState = 'idle' | 'listening' | 'computing' | 'speaking';

interface ArcReactorProps {
  state: ReactorState;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  audioLevel?: number; // 0 to 100
}

export const ArcReactor: React.FC<ArcReactorProps> = ({
  state,
  onClick,
  size = 'md',
  audioLevel = 0,
}) => {
  const dimensions = {
    sm: 'w-36 h-36',
    md: 'w-56 h-56 sm:w-64 sm:h-64',
    lg: 'w-64 h-64 sm:w-80 sm:h-80',
  }[size];

  // Dynamic glow & spin based on state
  const stateColor = {
    idle: '#ff1a35',
    listening: '#ff3344',
    computing: '#ff0022',
    speaking: '#ff4455',
  }[state];

  const stateLabel = {
    idle: 'SYSTEM STANDBY',
    listening: 'AUDIO SCAN ACTIVE',
    computing: 'NEURAL PROCESSING',
    speaking: 'VOCAL SYNTHESIS',
  }[state];

  const StateIcon = {
    idle: Cpu,
    listening: Mic,
    computing: Activity,
    speaking: Volume2,
  }[state];

  return (
    <div className="relative flex flex-col items-center justify-center select-none py-2">
      {/* Outer Glow Halo */}
      <div
        className={`absolute rounded-full transition-all duration-700 pointer-events-none ${
          state === 'listening' || state === 'speaking'
            ? 'w-72 h-72 sm:w-96 sm:h-96 bg-red-600/25 blur-3xl'
            : state === 'computing'
            ? 'w-72 h-72 sm:w-96 sm:h-96 bg-red-600/35 blur-2xl animate-pulse'
            : 'w-56 h-56 sm:w-72 sm:h-72 bg-red-950/20 blur-2xl'
        }`}
      />

      {/* Interactive Reactor Shell */}
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick?.()}
        className={`relative ${dimensions} flex items-center justify-center cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-full`}
        aria-label={`Ultron AI Reactor Core. State: ${state}. Click to interact.`}
      >
        {/* Layer 1: Outermost Hexagonal / Segmented Target Ring */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 w-full h-full text-red-600/30 animate-spin-slow pointer-events-none"
        >
          <circle
            cx="100"
            cy="100"
            r="94"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 8"
          />
          <circle
            cx="100"
            cy="100"
            r="88"
            fill="none"
            stroke="rgba(255, 30, 60, 0.4)"
            strokeWidth="1"
          />
          {/* Tick marks */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
              key={angle}
              x1="100"
              y1="6"
              x2="100"
              y2="14"
              stroke="#ff1a35"
              strokeWidth="2"
              transform={`rotate(${angle} 100 100)`}
            />
          ))}
        </svg>

        {/* Layer 2: Counter-Rotating Mechanical Iris Arcs */}
        <svg
          viewBox="0 0 200 200"
          className={`absolute inset-0 w-full h-full pointer-events-none transition-transform ${
            state === 'computing'
              ? 'animate-spin-fast'
              : state === 'listening'
              ? 'animate-spin-medium'
              : 'animate-spin-slow-reverse'
          }`}
        >
          {/* Three Segmented Energy Arcs */}
          <path
            d="M 100,20 A 80,80 0 0,1 170,140"
            fill="none"
            stroke="#ff1a35"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="filter drop-shadow-[0_0_8px_rgba(255,26,53,0.8)]"
          />
          <path
            d="M 100,180 A 80,80 0 0,1 30,60"
            fill="none"
            stroke="#ff1a35"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="filter drop-shadow-[0_0_8px_rgba(255,26,53,0.8)]"
          />
          <circle
            cx="100"
            cy="100"
            r="70"
            fill="none"
            stroke="rgba(255, 50, 75, 0.25)"
            strokeWidth="2"
            strokeDasharray="16 10"
          />
        </svg>

        {/* Layer 3: Dynamic Audio Reactive Ring */}
        <div
          className={`absolute rounded-full border border-red-500/40 transition-all duration-150 pointer-events-none ${
            state === 'listening' || state === 'speaking' ? 'animate-ping opacity-60' : 'opacity-0'
          }`}
          style={{
            width: `${Math.min(96, 68 + audioLevel * 0.35)}%`,
            height: `${Math.min(96, 68 + audioLevel * 0.35)}%`,
          }}
        />

        {/* Layer 4: Heavy Carbon Core Housing */}
        <div className="relative w-[65%] h-[65%] rounded-full bg-gradient-to-br from-[#1c0409] via-[#090103] to-[#000000] border-2 border-red-600/60 shadow-[inset_0_0_24px_rgba(255,26,53,0.45)] flex items-center justify-center p-2 group-hover:border-red-500 transition-all">
          {/* Internal Plasma Glow & Reactor Sphere */}
          <div
            className={`w-full h-full rounded-full flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300 ${
              state === 'computing'
                ? 'bg-red-950/60 shadow-[0_0_35px_rgba(255,26,53,0.9)] animate-pulse'
                : state === 'listening'
                ? 'bg-red-900/50 shadow-[0_0_30px_rgba(255,26,53,0.8)]'
                : state === 'speaking'
                ? 'bg-red-900/40 shadow-[0_0_25px_rgba(255,50,75,0.7)]'
                : 'bg-red-950/30 shadow-[0_0_15px_rgba(255,26,53,0.4)]'
            }`}
          >
            {/* Plasma Energy Radiance Lines */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,30,60,0.6)_0%,rgba(130,10,20,0.3)_45%,transparent_80%)]" />

            {/* Glowing Ultron Emblem or Central Core Icon */}
            <div className="relative z-10 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/60 border border-red-500/60 flex items-center justify-center text-red-500 group-hover:text-red-400 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(255,26,53,0.6)]">
                <StateIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span className="text-[10px] sm:text-[11px] font-mono tracking-widest text-red-400 font-semibold mt-1 uppercase">
                {state === 'idle' ? 'ULTRON' : state}
              </span>
            </div>

            {/* Sound Wave Bars when speaking or listening */}
            {(state === 'speaking' || state === 'listening') && (
              <div className="absolute bottom-2 flex items-center gap-1 z-10">
                {[4, 8, 14, 20, 15, 9, 5].map((height, i) => (
                  <span
                    key={i}
                    className="w-1 bg-red-400 rounded-full transition-all duration-75 shadow-[0_0_6px_#ff1a35]"
                    style={{
                      height: `${Math.max(3, (height * (audioLevel + 20)) / 70)}px`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status HUD readout below core */}
      <div className="mt-3 flex items-center gap-2 px-3 py-1 bg-black/60 border border-red-950 rounded-full text-xs font-mono text-red-400/90 tracking-wider">
        <span
          className="w-2 h-2 rounded-full"
          style={{
            backgroundColor: stateColor,
            boxShadow: `0 0 8px ${stateColor}`,
          }}
        />
        <span>{stateLabel}</span>
      </div>
    </div>
  );
};
