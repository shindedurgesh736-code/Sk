/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { voiceAssistant, VoiceAssistantOptions, SpeechLanguage } from '../services/voiceAssistant';
import { soundEffects } from '../services/soundEffects';
import { chatStorage } from '../services/chatStorage';
import {
  Settings,
  Volume2,
  Languages,
  Palette,
  ShieldCheck,
  Trash2,
  Sparkles,
  Sliders,
  VolumeX,
  Mic,
} from 'lucide-react';

interface SettingsScreenProps {
  onNavigate: (screen: string) => void;
  currentTheme: string;
  onThemeChange: (theme: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onNavigate,
  currentTheme,
  onThemeChange,
}) => {
  const [voiceOptions, setVoiceOptions] = useState<VoiceAssistantOptions>(voiceAssistant.getOptions());
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(soundEffects.enabled);

  useEffect(() => {
    setAvailableVoices(voiceAssistant.getVoices());
  }, []);

  const handleLanguageChange = (lang: SpeechLanguage) => {
    soundEffects.playClick();
    const updated = { ...voiceOptions, language: lang };
    setVoiceOptions(updated);
    voiceAssistant.saveOptions(updated);
  };

  const handlePitchChange = (pitch: number) => {
    const updated = { ...voiceOptions, pitch };
    setVoiceOptions(updated);
    voiceAssistant.saveOptions(updated);
  };

  const handleRateChange = (rate: number) => {
    const updated = { ...voiceOptions, rate };
    setVoiceOptions(updated);
    voiceAssistant.saveOptions(updated);
  };

  const handleSetDeepMalePreset = () => {
    soundEffects.playCommandSuccess();
    const bestMale = voiceAssistant.getBestMaleVoice(voiceOptions.language);
    const updated = {
      ...voiceOptions,
      pitch: 0.75, // Resonant deep pitch
      rate: 0.98,
      voiceURI: bestMale ? bestMale.voiceURI : undefined,
    };
    setVoiceOptions(updated);
    voiceAssistant.saveOptions(updated);

    voiceAssistant.speak('Deep male vocal matrix recalibrated. Ultron frequency set to maximum bass resonance.');
  };

  const handleVoiceTest = () => {
    soundEffects.playClick();
    voiceAssistant.speak(
      voiceOptions.language === 'hi-IN'
        ? 'यह अल्ट्रॉन कृत्रिम बुद्धिमत्ता की आवाज़ है। सब कुछ सामान्य रूप से काम कर रहा है।'
        : 'This is the vocal frequency of ULTRON AI. All audio systems are operational.'
    );
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEffects.setEnabled(next);
    if (next) soundEffects.playClick();
  };

  const handleClearHistory = () => {
    soundEffects.playClick();
    if (confirm('Permanently purge local conversation history?')) {
      chatStorage.clearMessages();
      soundEffects.playCommandSuccess();
      alert('Local conversation history cleared.');
    }
  };

  const themes = [
    { id: 'crimson', name: 'Ultron Crimson (Default)', color: '#ff1a35' },
    { id: 'gold', name: 'Mark 42 Gold', color: '#f59e0b' },
    { id: 'vibranium', name: 'Vibranium Blue', color: '#06b6d4' },
    { id: 'titanium', name: 'Stealth Titanium', color: '#94a3b8' },
  ];

  return (
    <div className="flex flex-col gap-5 pb-24 max-w-4xl mx-auto px-4 pt-2">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-red-950/60 pb-2">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-red-500" />
          <h2 className="text-sm font-bold font-mono tracking-wider text-white uppercase">
            SYSTEM PREFERENCES & VOCAL MATRIX
          </h2>
        </div>
      </div>

      {/* Voice & Speech Synthesis Matrix */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            <span>VOCAL SYNTHESIS (MALE DEEP VOICE)</span>
          </h3>
          <button
            onClick={handleSetDeepMalePreset}
            className="text-[11px] font-mono text-red-400 hover:text-white bg-red-950/60 border border-red-800 px-2.5 py-1 rounded-lg uppercase"
          >
            Apply Deep Male Preset
          </button>
        </div>

        {/* Pitch Slider */}
        <div className="space-y-4 text-xs font-mono">
          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Voice Pitch (Ultron Deep Bass: 0.70 - 0.85)</span>
              <span className="text-red-400">{voiceOptions.pitch.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.05"
              value={voiceOptions.pitch}
              onChange={(e) => handlePitchChange(parseFloat(e.target.value))}
              className="w-full accent-red-600 bg-red-950/60 rounded-lg cursor-pointer"
            />
          </div>

          {/* Speech Rate Slider */}
          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>Speech Speed Rate</span>
              <span className="text-red-400">{voiceOptions.rate.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.4"
              step="0.05"
              value={voiceOptions.rate}
              onChange={(e) => handleRateChange(parseFloat(e.target.value))}
              className="w-full accent-red-600 bg-red-950/60 rounded-lg cursor-pointer"
            />
          </div>

          {/* Test Voice Audio Button */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleVoiceTest}
              className="py-2 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono text-xs uppercase flex items-center gap-1.5 shadow-[0_0_12px_#ff1a35]"
            >
              <Volume2 className="w-4 h-4" />
              <span>Test Voice Frequency</span>
            </button>
          </div>
        </div>
      </div>

      {/* Language Preferences */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-3 flex items-center gap-2">
          <Languages className="w-4 h-4" />
          <span>PRIMARY RECOGNITION LANGUAGE</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => handleLanguageChange('en-US')}
            className={`p-3.5 rounded-xl border text-left flex items-center justify-between font-mono text-xs transition-colors ${
              voiceOptions.language === 'en-US'
                ? 'bg-red-950/60 border-red-500 text-white'
                : 'bg-black/40 border-red-950 text-slate-400 hover:text-white'
            }`}
          >
            <div>
              <div className="font-bold">English (US / Global)</div>
              <div className="text-[10px] text-slate-400">Full voice directives & code support</div>
            </div>
            {voiceOptions.language === 'en-US' && <span className="w-2 h-2 rounded-full bg-red-500" />}
          </button>

          <button
            onClick={() => handleLanguageChange('hi-IN')}
            className={`p-3.5 rounded-xl border text-left flex items-center justify-between font-mono text-xs transition-colors ${
              voiceOptions.language === 'hi-IN'
                ? 'bg-red-950/60 border-red-500 text-white'
                : 'bg-black/40 border-red-950 text-slate-400 hover:text-white'
            }`}
          >
            <div>
              <div className="font-bold">हिंदी (Hindi - India)</div>
              <div className="text-[10px] text-slate-400">वॉयस कमांड और हिंदी भाषा उत्तर</div>
            </div>
            {voiceOptions.language === 'hi-IN' && <span className="w-2 h-2 rounded-full bg-red-500" />}
          </button>
        </div>
      </div>

      {/* Audio UI Sound Effects */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase">
            SCI-FI UI SOUND SYNTHESIS
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time robotic audio synthesizer for UI taps, boot sequences, and cues.
          </p>
        </div>

        <button
          onClick={handleToggleSound}
          className={`p-3 rounded-xl border transition-colors ${
            soundEnabled
              ? 'bg-red-600/30 border-red-500 text-red-400 shadow-[0_0_12px_#ff1a35]'
              : 'bg-black/60 border-slate-800 text-slate-500'
          }`}
          aria-label="Toggle Sound Effects"
        >
          {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
      </div>

      {/* Privacy & Storage Clear */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          <span>OFFLINE PRIVACY & STORAGE CONTROLS</span>
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          All conversation logs, offline notes, and vocal preferences are encrypted and stored solely within your device's local sandbox storage. No telemetry or audio recordings are transmitted to external servers without your explicit Gemini connection.
        </p>

        <button
          onClick={handleClearHistory}
          className="py-2.5 px-4 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-300 text-xs font-mono uppercase flex items-center gap-2 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Local Chat Registers</span>
        </button>
      </div>
    </div>
  );
};
