/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SplashScreen } from './screens/SplashScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ChatScreen } from './screens/ChatScreen';
import { VoiceScreen } from './screens/VoiceScreen';
import { ControlScreen } from './screens/ControlScreen';
import { NotesScreen } from './screens/NotesScreen';
import { ApiSettingsScreen } from './screens/ApiSettingsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { AboutScreen } from './screens/AboutScreen';
import { CameraViewfinder } from './components/CameraViewfinder';
import { ApkBuilderModal } from './components/ApkBuilderModal';
import { soundEffects } from './services/soundEffects';
import { mobileControl } from './services/mobileControl';
import {
  Home,
  MessageSquare,
  Mic,
  Smartphone,
  FileText,
  Settings,
  Sparkles,
  Info,
  Radio,
} from 'lucide-react';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<string>('home');
  const [cameraActive, setCameraActive] = useState(false);
  const [showApkModal, setShowApkModal] = useState(false);
  const [theme, setTheme] = useState('crimson');

  // Navigate with sound effect
  const navigateTo = (screen: string) => {
    soundEffects.playClick();
    setCurrentScreen(screen);
  };

  // Action dispatcher from Voice or Chat commands
  const handleSystemAction = (intent: string, payload?: string) => {
    switch (intent) {
      case 'open_camera':
        setCameraActive(true);
        break;
      case 'open_youtube':
        mobileControl.openYouTube(payload);
        break;
      case 'search_google':
        mobileControl.openGoogleSearch(payload || 'Ultron AI');
        break;
      case 'open_settings':
        navigateTo('settings');
        break;
      case 'show_battery':
        navigateTo('control');
        break;
      case 'take_note':
        navigateTo('notes');
        break;
      default:
        break;
    }
  };

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#050002] text-slate-100 flex flex-col font-sans select-none">
      {/* Top Navigation Bar: Compliant with Universal Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-black/85 backdrop-blur-md border-b border-red-950/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0 focus:outline-none"
            aria-label="Ultron AI Home"
          >
            <div className="w-7 h-7 rounded-lg bg-red-600/20 border border-red-600/50 flex items-center justify-center text-red-500 shadow-[0_0_10px_rgba(255,26,53,0.5)]">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <span className="text-base sm:text-lg font-black tracking-wider text-white uppercase text-glow-red">
              ULTRON <span className="text-red-500">AI</span>
            </span>
          </div>

          {/* Zone 2: 4-5 Clean single-line text links (responsive desktop view) */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-mono font-medium text-slate-400">
            <button
              onClick={() => navigateTo('home')}
              className={`hover:text-red-400 transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === 'home' ? 'text-red-400 font-bold' : ''
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => navigateTo('chat')}
              className={`hover:text-red-400 transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === 'chat' ? 'text-red-400 font-bold' : ''
              }`}
            >
              AI Chat
            </button>
            <button
              onClick={() => navigateTo('voice')}
              className={`hover:text-red-400 transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === 'voice' ? 'text-red-400 font-bold' : ''
              }`}
            >
              Voice HUD
            </button>
            <button
              onClick={() => navigateTo('control')}
              className={`hover:text-red-400 transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === 'control' ? 'text-red-400 font-bold' : ''
              }`}
            >
              Device Control
            </button>
            <button
              onClick={() => navigateTo('notes')}
              className={`hover:text-red-400 transition-colors whitespace-nowrap shrink-0 ${
                currentScreen === 'notes' ? 'text-red-400 font-bold' : ''
              }`}
            >
              Offline Notes
            </button>
          </nav>

          {/* Zone 3: 1 Primary contextual action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                soundEffects.playClick();
                setShowApkModal(true);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 bg-red-600 hover:bg-red-500 text-white shadow-[0_0_12px_#ff1a35]"
              title="Build & Download Android APK directly in-app"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Build APK</span>
            </button>

            <button
              onClick={() => navigateTo('api_settings')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                currentScreen === 'api_settings'
                  ? 'bg-red-600 text-white shadow-[0_0_12px_#ff1a35]'
                  : 'bg-red-950/40 text-red-300 border border-red-900/60 hover:bg-red-900/50 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-red-400" />
              <span>Gemini Link</span>
            </button>

            <button
              onClick={() => navigateTo('about')}
              className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-red-950/40 transition-colors ${
                currentScreen === 'about' ? 'text-red-400' : ''
              }`}
              title="Android Build Guide & About"
              aria-label="About App"
            >
              <Info className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigateTo('settings')}
              className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-red-950/40 transition-colors ${
                currentScreen === 'settings' ? 'text-red-400' : ''
              }`}
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Screen Content Viewport */}
      <main className="flex-1 w-full max-w-6xl mx-auto pt-3">
        {currentScreen === 'home' && (
          <HomeScreen
            onNavigate={navigateTo}
            onQuickVoiceCommand={() => navigateTo('voice')}
            onOpenApkBuilder={() => setShowApkModal(true)}
          />
        )}
        {currentScreen === 'chat' && (
          <ChatScreen onOpenAction={handleSystemAction} />
        )}
        {currentScreen === 'voice' && (
          <VoiceScreen onOpenAction={handleSystemAction} />
        )}
        {currentScreen === 'control' && (
          <ControlScreen
            onOpenCamera={() => setCameraActive(true)}
            onNavigate={navigateTo}
          />
        )}
        {currentScreen === 'notes' && (
          <NotesScreen onQuickVoiceNote={() => navigateTo('voice')} />
        )}
        {currentScreen === 'api_settings' && <ApiSettingsScreen />}
        {currentScreen === 'settings' && (
          <SettingsScreen
            onNavigate={navigateTo}
            currentTheme={theme}
            onThemeChange={setTheme}
          />
        )}
        {currentScreen === 'about' && (
          <AboutScreen onOpenApkBuilder={() => setShowApkModal(true)} />
        )}
      </main>

      {/* In-App APK Builder Modal */}
      {showApkModal && (
        <ApkBuilderModal onClose={() => setShowApkModal(false)} />
      )}

      {/* Camera Viewfinder Modal when active */}
      {cameraActive && (
        <CameraViewfinder
          onClose={() => setCameraActive(false)}
          onPhotoCaptured={() => {
            soundEffects.playCommandSuccess();
          }}
        />
      )}

      {/* Fixed Mobile Bottom Tab Bar (Ergonomic Thumb Zone Pattern 1) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-md border-t border-red-950/80 md:hidden"
        aria-label="Mobile Navigation Bar"
      >
        <div className="grid grid-cols-5 items-center h-16 max-w-md mx-auto px-1">
          {/* Tab 1: Home */}
          <button
            onClick={() => navigateTo('home')}
            className={`flex flex-col items-center justify-center min-h-[48px] py-1 transition-colors ${
              currentScreen === 'home' ? 'text-red-500' : 'text-slate-400 hover:text-slate-200'
            }`}
            aria-label="Home Dashboard"
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-mono font-medium tracking-tight mt-1">Home</span>
          </button>

          {/* Tab 2: Chat */}
          <button
            onClick={() => navigateTo('chat')}
            className={`flex flex-col items-center justify-center min-h-[48px] py-1 transition-colors ${
              currentScreen === 'chat' ? 'text-red-500' : 'text-slate-400 hover:text-slate-200'
            }`}
            aria-label="AI Chat"
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[10px] font-mono font-medium tracking-tight mt-1">Chat</span>
          </button>

          {/* Tab 3: Central Voice Assistant Button */}
          <button
            onClick={() => navigateTo('voice')}
            className="flex flex-col items-center justify-center -mt-4 min-h-[48px]"
            aria-label="Voice Assistant"
          >
            <div
              className={`w-13 h-13 rounded-full flex items-center justify-center border-2 transition-all shadow-lg ${
                currentScreen === 'voice'
                  ? 'bg-red-600 border-white text-white shadow-[0_0_20px_#ff1a35] scale-105'
                  : 'bg-gradient-to-br from-red-900 to-black border-red-600/80 text-red-400 shadow-[0_0_12px_rgba(255,26,53,0.5)]'
              }`}
            >
              <Mic className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-mono font-bold tracking-tight text-red-400 mt-1">
              VOICE
            </span>
          </button>

          {/* Tab 4: Control */}
          <button
            onClick={() => navigateTo('control')}
            className={`flex flex-col items-center justify-center min-h-[48px] py-1 transition-colors ${
              currentScreen === 'control' ? 'text-red-500' : 'text-slate-400 hover:text-slate-200'
            }`}
            aria-label="Mobile Device Control"
          >
            <Smartphone className="w-5 h-5" />
            <span className="text-[10px] font-mono font-medium tracking-tight mt-1">Control</span>
          </button>

          {/* Tab 5: Notes */}
          <button
            onClick={() => navigateTo('notes')}
            className={`flex flex-col items-center justify-center min-h-[48px] py-1 transition-colors ${
              currentScreen === 'notes' ? 'text-red-500' : 'text-slate-400 hover:text-slate-200'
            }`}
            aria-label="Offline Notes"
          >
            <FileText className="w-5 h-5" />
            <span className="text-[10px] font-mono font-medium tracking-tight mt-1">Notes</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
