/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArcReactor } from '../components/ArcReactor';
import { soundEffects } from '../services/soundEffects';
import { ShieldAlert, ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [bootStep, setBootStep] = useState(0);
  const [progress, setProgress] = useState(15);

  const steps = [
    'INITIALIZING NEURAL REGISTERS...',
    'CALIBRATING ARC REACTOR PLASMA CORE...',
    'SYNCHRONIZING HINDI & ENGLISH SPEECH SYNTHESIS...',
    'MOUNTING LOCAL DEVICE INTENT CONTROLLERS...',
    'SYSTEM READY. ULTRON AI ONLINE.',
  ];

  useEffect(() => {
    soundEffects.playBoot();

    const interval = setInterval(() => {
      setBootStep((prev) => {
        if (prev < steps.length - 1) {
          setProgress((p) => Math.min(100, p + 22));
          return prev + 1;
        } else {
          setProgress(100);
          clearInterval(interval);
          return prev;
        }
      });
    }, 600);

    return () => clearInterval(interval);
  }, []);

  const handleStart = () => {
    soundEffects.playCommandSuccess();
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050002] flex flex-col items-center justify-between p-6 sm:p-10 select-none overflow-hidden">
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,26,53,0.12)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,26,53,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,26,53,0.03)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Top Brand Bar */}
      <div className="w-full max-w-md flex items-center justify-between z-10 pt-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
          <span className="text-xs font-mono tracking-widest text-red-500 uppercase">ULTRON OS // v1.0.0</span>
        </div>
        <span className="text-xs font-mono text-red-400/80">SECURE BOOT</span>
      </div>

      {/* Center Arc Reactor & Identity */}
      <div className="flex flex-col items-center text-center my-auto z-10">
        <ArcReactor state="computing" size="lg" audioLevel={60} />

        <h1 className="text-3xl sm:text-4xl font-black tracking-wider text-white uppercase mt-4 text-glow-red">
          ULTRON <span className="text-red-500">AI</span>
        </h1>
        <p className="text-xs sm:text-sm text-red-300/70 font-mono tracking-widest mt-1">
          YOUR PERSONAL NEURAL INTELLIGENCE ASSISTANT
        </p>

        {/* Progress Bar & Telemetry */}
        <div className="w-64 sm:w-80 mt-6">
          <div className="flex justify-between text-[11px] font-mono text-red-400 mb-1.5">
            <span className="truncate max-w-[200px]">{steps[bootStep]}</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-red-950/80 rounded-full overflow-hidden border border-red-900/40">
            <div
              className="h-full bg-gradient-to-r from-red-700 via-red-500 to-red-400 rounded-full transition-all duration-300 shadow-[0_0_10px_#ff1a35]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="w-full max-w-xs z-10 pb-6 flex flex-col items-center">
        <button
          onClick={handleStart}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-semibold text-sm tracking-wider uppercase shadow-[0_0_24px_rgba(255,26,53,0.5)] active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <span>ENTER ULTRON INTERFACE</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mt-4 text-[10px] font-mono text-slate-500">
          <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
          <span>OFFLINE NEURAL MATRIX READY</span>
        </div>
      </div>
    </div>
  );
};
