/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { mobileControl } from '../services/mobileControl';
import { useDeviceStatus } from '../services/deviceStatus';
import { soundEffects } from '../services/soundEffects';
import {
  Camera,
  Youtube,
  Search,
  MapPin,
  MessageCircle,
  Phone,
  Mail,
  Settings,
  BatteryCharging,
  Cpu,
  Smartphone,
  ShieldCheck,
  ExternalLink,
  Vibrate,
} from 'lucide-react';

interface ControlScreenProps {
  onOpenCamera: () => void;
  onNavigate: (screen: string) => void;
}

export const ControlScreen: React.FC<ControlScreenProps> = ({ onOpenCamera, onNavigate }) => {
  const { battery, deviceInfo } = useDeviceStatus();
  const [searchQuery, setSearchQuery] = useState('');
  const [youtubeQuery, setYoutubeQuery] = useState('');

  const handleLaunchYouTube = () => {
    soundEffects.playClick();
    mobileControl.openYouTube(youtubeQuery);
  };

  const handleLaunchGoogle = () => {
    soundEffects.playClick();
    mobileControl.openGoogleSearch(searchQuery);
  };

  const handleHapticTest = () => {
    soundEffects.playCommandSuccess();
    mobileControl.triggerHaptic(80);
  };

  return (
    <div className="flex flex-col gap-5 pb-24 max-w-4xl mx-auto px-4 pt-2">
      {/* Screen Title */}
      <div className="flex items-center justify-between border-b border-red-950/60 pb-2">
        <div className="flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-red-500" />
          <h2 className="text-sm font-bold font-mono tracking-wider text-white uppercase">
            MOBILE DEVICE CONTROL PROTOCOLS
          </h2>
        </div>
        <span className="text-[10px] font-mono text-red-400 bg-red-950/50 border border-red-900 px-2 py-0.5 rounded">
          ANDROID INTENTS
        </span>
      </div>

      {/* Primary Hardware Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Optical Sensor / Camera */}
        <div className="bg-glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-red-900/40">
          <div>
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-600/40 flex items-center justify-center text-red-400">
                <Camera className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono text-red-400 uppercase">OPTICAL HUD</span>
            </div>
            <h3 className="text-sm font-bold text-white mt-3">Optical Camera Viewfinder</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Launch real-time camera viewfinder with sci-fi HUD crosshairs, snapshot photo capture, and torch controller.
            </p>
          </div>
          <button
            onClick={() => {
              soundEffects.playClick();
              onOpenCamera();
            }}
            className="mt-4 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(255,26,53,0.4)] active:scale-95 transition-all"
          >
            <Camera className="w-4 h-4" />
            <span>Launch Viewfinder</span>
          </button>
        </div>

        {/* Device Settings & Haptics */}
        <div className="bg-glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-red-900/40">
          <div>
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-600/40 flex items-center justify-center text-red-400">
                <Settings className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono text-red-400 uppercase">SYSTEM</span>
            </div>
            <h3 className="text-sm font-bold text-white mt-3">Android Settings & Haptic Pulse</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Trigger device vibration feedback and configure Android application permissions and speech synthesis.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              onClick={handleHapticTest}
              className="py-2 px-3 rounded-xl bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-red-200 text-xs font-mono uppercase flex items-center justify-center gap-1.5 transition-colors"
            >
              <Vibrate className="w-3.5 h-3.5" />
              <span>Vibrate Test</span>
            </button>
            <button
              onClick={() => {
                soundEffects.playClick();
                onNavigate('settings');
              }}
              className="py-2 px-3 rounded-xl bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-red-200 text-xs font-mono uppercase flex items-center justify-center gap-1.5 transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Deep Link Intent Launchers */}
      <div className="bg-glass-card rounded-2xl p-4 sm:p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-3">
          DEEP LINK APPLICATION INTENTS
        </h3>

        <div className="space-y-3">
          {/* YouTube Search Intent */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1 flex items-center bg-black/60 border border-red-950 rounded-xl px-3 py-2">
              <Youtube className="w-4 h-4 text-red-500 mr-2 shrink-0" />
              <input
                type="text"
                value={youtubeQuery}
                onChange={(e) => setYoutubeQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLaunchYouTube()}
                placeholder="Search YouTube or launch video stream..."
                className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full"
              />
            </div>
            <button
              onClick={handleLaunchYouTube}
              className="py-2 px-4 rounded-xl bg-red-900/60 hover:bg-red-800/80 border border-red-700 text-white text-xs font-mono uppercase flex items-center justify-center gap-1.5 shrink-0"
            >
              <span>Launch</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Google Search Intent */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1 flex items-center bg-black/60 border border-red-950 rounded-xl px-3 py-2">
              <Search className="w-4 h-4 text-red-400 mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLaunchGoogle()}
                placeholder="Google Search query (e.g. latest AI breakthroughs)..."
                className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full"
              />
            </div>
            <button
              onClick={handleLaunchGoogle}
              className="py-2 px-4 rounded-xl bg-red-900/60 hover:bg-red-800/80 border border-red-700 text-white text-xs font-mono uppercase flex items-center justify-center gap-1.5 shrink-0"
            >
              <span>Search</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Intent Grid (Maps, WhatsApp, Dialer, Mail) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            <button
              onClick={() => {
                soundEffects.playClick();
                mobileControl.openMaps();
              }}
              className="p-3 rounded-xl bg-black/40 border border-red-950 hover:border-red-800/60 flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white transition-colors"
            >
              <MapPin className="w-4 h-4 text-red-400" />
              <span>Google Maps</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                mobileControl.openWhatsApp();
              }}
              className="p-3 rounded-xl bg-black/40 border border-red-950 hover:border-red-800/60 flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                mobileControl.openDialer();
              }}
              className="p-3 rounded-xl bg-black/40 border border-red-950 hover:border-red-800/60 flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white transition-colors"
            >
              <Phone className="w-4 h-4 text-blue-400" />
              <span>Phone Dialer</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                mobileControl.openEmail('commander@ultron.ai', 'Ultron AI Directive');
              }}
              className="p-3 rounded-xl bg-black/40 border border-red-950 hover:border-red-800/60 flex items-center gap-2 text-xs font-mono text-slate-300 hover:text-white transition-colors"
            >
              <Mail className="w-4 h-4 text-purple-400" />
              <span>Email Uplink</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hardware Telemetry Specs */}
      <div className="bg-glass-card rounded-2xl p-4 sm:p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-3 flex items-center gap-2">
          <Cpu className="w-4 h-4" />
          <span>DEVICE HARDWARE SPECIFICATIONS</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-2.5 bg-black/40 rounded-xl border border-red-950">
            <span className="text-slate-500 text-[10px] block">PLATFORM OS</span>
            <span className="text-slate-200 font-semibold">{deviceInfo.platform}</span>
          </div>

          <div className="p-2.5 bg-black/40 rounded-xl border border-red-950">
            <span className="text-slate-500 text-[10px] block">CPU CORES</span>
            <span className="text-slate-200 font-semibold">{deviceInfo.cores} Logical Cores</span>
          </div>

          <div className="p-2.5 bg-black/40 rounded-xl border border-red-950">
            <span className="text-slate-500 text-[10px] block">DEVICE MEMORY</span>
            <span className="text-slate-200 font-semibold">{deviceInfo.memoryGb || 8} GB RAM</span>
          </div>

          <div className="p-2.5 bg-black/40 rounded-xl border border-red-950">
            <span className="text-slate-500 text-[10px] block">VIEWPORT RESOLUTION</span>
            <span className="text-slate-200 font-semibold">{deviceInfo.screenWidth} × {deviceInfo.screenHeight} px</span>
          </div>

          <div className="p-2.5 bg-black/40 rounded-xl border border-red-950">
            <span className="text-slate-500 text-[10px] block">TOUCH INTERFACE</span>
            <span className="text-slate-200 font-semibold">{deviceInfo.touchSupport ? 'ENABLED (MULTITOUCH)' : 'POINTER ONLY'}</span>
          </div>

          <div className="p-2.5 bg-black/40 rounded-xl border border-red-950">
            <span className="text-slate-500 text-[10px] block">POWER STATE</span>
            <span className="text-slate-200 font-semibold">{battery.level}% ({battery.charging ? 'CHARGING' : 'BATTERY'})</span>
          </div>
        </div>
      </div>
    </div>
  );
};
