/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArcReactor, ReactorState } from '../components/ArcReactor';
import { useDeviceStatus } from '../services/deviceStatus';
import { soundEffects } from '../services/soundEffects';
import { voiceAssistant } from '../services/voiceAssistant';
import { geminiService } from '../services/geminiService';
import { chatStorage } from '../services/chatStorage';
import {
  Mic,
  MessageSquare,
  Battery,
  BatteryCharging,
  Wifi,
  WifiOff,
  Cpu,
  Settings,
  Sparkles,
  Layers,
  ChevronRight,
  Shield,
} from 'lucide-react';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
  onQuickVoiceCommand?: () => void;
  onOpenApkBuilder?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onQuickVoiceCommand,
  onOpenApkBuilder,
}) => {
  const { battery, online, currentTime, deviceInfo } = useDeviceStatus();
  const [reactorState, setReactorState] = useState<ReactorState>('idle');
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const geminiConfig = geminiService.getConfig();
  const recentMessages = chatStorage.getMessages().slice(-3).reverse();

  // Format time and date for HUD
  const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateString = currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  const handleReactorTap = () => {
    soundEffects.playClick();
    if (onQuickVoiceCommand) {
      onQuickVoiceCommand();
    } else {
      onNavigate('voice');
    }
  };

  const handleSpeakWelcome = () => {
    soundEffects.playClick();
    setReactorState('speaking');
    voiceAssistant.speak(
      'I am ULTRON. Your personal neural intelligence system. Ready for your command.',
      () => setReactorState('idle')
    );
  };

  return (
    <div className="flex flex-col gap-5 pb-24 max-w-4xl mx-auto px-4 pt-3">
      {/* Top HUD Telemetry Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Date & Time Clock */}
        <div className="bg-glass-card rounded-xl p-3 flex flex-col justify-between">
          <div className="text-[11px] font-mono text-red-400/80 flex items-center gap-1.5 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            <span>Chronometer</span>
          </div>
          <div className="mt-1">
            <div className="text-lg font-bold font-mono tracking-tight text-white">{timeString}</div>
            <div className="text-[11px] text-slate-400 font-mono truncate">{dateString}</div>
          </div>
        </div>

        {/* Battery Health & Power */}
        <div className="bg-glass-card rounded-xl p-3 flex flex-col justify-between">
          <div className="text-[11px] font-mono text-red-400/80 flex items-center gap-1.5 uppercase">
            {battery.charging ? (
              <BatteryCharging className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            ) : (
              <Battery className="w-3.5 h-3.5 text-red-400" />
            )}
            <span>Power Grid</span>
          </div>
          <div className="mt-1">
            <div className="text-lg font-bold font-mono tracking-tight text-white flex items-center gap-1.5">
              <span>{battery.level}%</span>
              {battery.charging && <span className="text-[10px] text-red-400 font-normal">CHARGING</span>}
            </div>
            <div className="text-[11px] text-slate-400 font-mono truncate">
              {battery.supported ? 'HARDWARE BATTERY' : 'ESTIMATED LEVEL'}
            </div>
          </div>
        </div>

        {/* Network & Offline Status */}
        <div className="bg-glass-card rounded-xl p-3 flex flex-col justify-between">
          <div className="text-[11px] font-mono text-red-400/80 flex items-center gap-1.5 uppercase">
            {online ? <Wifi className="w-3.5 h-3.5 text-red-400" /> : <WifiOff className="w-3.5 h-3.5 text-amber-500" />}
            <span>Network Uplink</span>
          </div>
          <div className="mt-1">
            <div className="text-lg font-bold font-mono tracking-tight text-white flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${online ? 'bg-red-500 shadow-[0_0_8px_#ff1a35]' : 'bg-amber-500'}`} />
              <span className="text-sm uppercase">{online ? 'CONNECTED' : 'OFFLINE MODE'}</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono truncate">
              {online ? 'HYBRID NEURAL' : 'LOCAL ENGINE ONLY'}
            </div>
          </div>
        </div>

        {/* Gemini Engine Status */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            soundEffects.playClick();
            onNavigate('api_settings');
          }}
          className="bg-glass-card rounded-xl p-3 flex flex-col justify-between cursor-pointer hover:border-red-500/50 transition-colors"
        >
          <div className="text-[11px] font-mono text-red-400/80 flex items-center justify-between uppercase">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-red-400" />
              <span>Gemini Link</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          </div>
          <div className="mt-1">
            <div className="text-sm font-bold font-mono tracking-tight text-white flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  geminiConfig.status === 'CONNECTED' ? 'bg-red-500 shadow-[0_0_8px_#ff1a35]' : 'bg-slate-500'
                }`}
              />
              <span className="truncate">
                {geminiConfig.status === 'CONNECTED' ? 'ACTIVE' : 'NOT CONNECTED'}
              </span>
            </div>
            <div className="text-[11px] text-red-400 font-mono truncate">
              {geminiConfig.status === 'CONNECTED' ? geminiConfig.model : 'TAP TO CONFIGURE'}
            </div>
          </div>
        </div>
      </div>

      {/* Main Hero Arc Reactor Hub */}
      <div className="bg-glass-card rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center relative overflow-hidden border border-red-900/30">
        {/* Subtle decorative background watermarks */}
        <div className="absolute top-3 left-4 text-[10px] font-mono text-red-500/30 tracking-widest uppercase">
          CORE // MK-XLVI NEURAL REACTOR
        </div>
        <div className="absolute top-3 right-4 flex items-center gap-2">
          <button
            onClick={() => {
              soundEffects.playClick();
              onNavigate('settings');
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/40 transition-colors"
            title="System Settings"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Central Interactive Arc Reactor */}
        <div className="my-3">
          <ArcReactor
            state={reactorState}
            size="lg"
            audioLevel={audioLevel}
            onClick={handleReactorTap}
          />
        </div>

        {/* Welcome Message Display */}
        <div className="max-w-md mt-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
            ULTRON <span className="text-red-500 text-glow-red">AI</span>
          </h2>
          <p
            onClick={handleSpeakWelcome}
            className="text-xs sm:text-sm text-slate-300 mt-1 cursor-pointer hover:text-red-300 transition-colors leading-relaxed"
            title="Click to hear Ultron speak"
          >
            "I am ULTRON. Your personal neural intelligence system. Ready for your command."
          </p>
        </div>

        {/* Primary Command Triggers */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-sm mt-6">
          <button
            onClick={() => {
              soundEffects.playClick();
              onNavigate('voice');
            }}
            className="py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,26,53,0.5)] active:scale-95 transition-all"
          >
            <Mic className="w-4 h-4" />
            <span>Voice Command</span>
          </button>

          <button
            onClick={() => {
              soundEffects.playClick();
              onNavigate('chat');
            }}
            className="py-3 px-4 rounded-xl bg-red-950/60 hover:bg-red-900/60 text-red-200 border border-red-800/60 font-medium text-xs tracking-wider uppercase flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <MessageSquare className="w-4 h-4 text-red-400" />
            <span>AI Text Chat</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500 mt-4">
          <Shield className="w-3.5 h-3.5 text-red-400" />
          <span>Tap Arc Reactor or Microphone to speak in Hindi or English</span>
        </div>
      </div>

      {/* Quick Action Matrix (Mobile Tools & Features) */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          onClick={() => {
            soundEffects.playClick();
            onNavigate('control');
          }}
          className="bg-glass-card rounded-xl p-3.5 text-left hover:border-red-500/50 transition-colors group flex flex-col justify-between"
        >
          <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-red-800/40 flex items-center justify-center text-red-400 group-hover:text-white transition-colors">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="mt-2.5">
            <div className="text-xs font-semibold text-white">Device Control</div>
            <div className="text-[10px] text-slate-400 font-mono">Camera & Intents</div>
          </div>
        </button>

        <button
          onClick={() => {
            soundEffects.playClick();
            onNavigate('notes');
          }}
          className="bg-glass-card rounded-xl p-3.5 text-left hover:border-red-500/50 transition-colors group flex flex-col justify-between"
        >
          <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-red-800/40 flex items-center justify-center text-red-400 group-hover:text-white transition-colors">
            <Layers className="w-4 h-4" />
          </div>
          <div className="mt-2.5">
            <div className="text-xs font-semibold text-white">Offline Notes</div>
            <div className="text-[10px] text-slate-400 font-mono">Voice & Records</div>
          </div>
        </button>

        <button
          onClick={() => {
            soundEffects.playClick();
            if (onOpenApkBuilder) {
              onOpenApkBuilder();
            } else {
              onNavigate('about');
            }
          }}
          className="bg-glass-card rounded-xl p-3.5 text-left hover:border-red-500/50 transition-colors group flex flex-col justify-between"
        >
          <div className="w-8 h-8 rounded-lg bg-red-950/60 border border-red-800/40 flex items-center justify-center text-red-400 group-hover:text-white transition-colors">
            <Shield className="w-4 h-4" />
          </div>
          <div className="mt-2.5">
            <div className="text-xs font-semibold text-white">Build APK</div>
            <div className="text-[10px] text-red-400 font-mono">In-App Compiler</div>
          </div>
        </button>
      </div>

      {/* Conversation Preview / Recent Activity */}
      <div className="bg-glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-red-400" />
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider">
              Recent Neural Feed
            </h3>
          </div>
          <button
            onClick={() => {
              soundEffects.playClick();
              onNavigate('chat');
            }}
            className="text-[11px] font-mono text-red-400 hover:text-red-300 flex items-center gap-1"
          >
            <span>VIEW ALL</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {recentMessages.map((msg) => (
            <div
              key={msg.id}
              onClick={() => onNavigate('chat')}
              className="p-2.5 rounded-lg bg-black/40 border border-red-950 hover:border-red-900/60 transition-colors cursor-pointer flex items-start gap-2.5"
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${
                  msg.sender === 'ultron'
                    ? 'bg-red-600/30 text-red-400 border border-red-500/40'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {msg.sender === 'ultron' ? 'AI' : 'YOU'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-200 line-clamp-1">{msg.text}</p>
                <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-slate-500">
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {msg.source && (
                    <>
                      <span>·</span>
                      <span className="text-red-400/80">
                        {msg.source === 'offline' ? 'OFFLINE CORE' : 'GEMINI NEURAL'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
