/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArcReactor, ReactorState } from '../components/ArcReactor';
import { voiceAssistant, SpeechLanguage } from '../services/voiceAssistant';
import { geminiService } from '../services/geminiService';
import { chatStorage } from '../services/chatStorage';
import { soundEffects } from '../services/soundEffects';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Languages,
  Radio,
  Sparkles,
  Command,
} from 'lucide-react';

interface VoiceScreenProps {
  onOpenAction?: (intent: string, payload?: string) => void;
}

export const VoiceScreen: React.FC<VoiceScreenProps> = ({ onOpenAction }) => {
  const [reactorState, setReactorState] = useState<ReactorState>('idle');
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [transcript, setTranscript] = useState<string>('');
  const [ultronReply, setUltronReply] = useState<string>('Standing by for vocal command...');
  const [selectedLanguage, setSelectedLanguage] = useState<SpeechLanguage>('en-US');
  const [wakeWordEnabled, setWakeWordEnabled] = useState<boolean>(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  useEffect(() => {
    // Setup callbacks for voice assistant
    voiceAssistant.setCallbacks({
      onTranscript: (text, isFinal) => {
        setTranscript(text);
        if (isFinal && text.trim()) {
          processVocalCommand(text.trim());
        }
      },
      onStateChange: (state) => {
        setReactorState(state);
      },
      onError: (err) => {
        setErrorNotice(err);
        setTimeout(() => setErrorNotice(null), 5000);
      },
      onAudioLevel: (level) => {
        setAudioLevel(level);
      },
    });

    return () => {
      voiceAssistant.stopListening();
      voiceAssistant.stopSpeaking();
    };
  }, [selectedLanguage]);

  const processVocalCommand = async (commandText: string) => {
    voiceAssistant.stopListening();
    setReactorState('computing');

    // Register user command in chat history
    chatStorage.addMessage({
      sender: 'user',
      text: commandText,
    });

    const isHindi = selectedLanguage.startsWith('hi') || /[\u0900-\u097F]/.test(commandText);
    const langCode = isHindi ? 'hi' : 'en';

    try {
      const response = await geminiService.generate(commandText, langCode);
      setUltronReply(response.text);

      // Save to chat storage
      chatStorage.addMessage({
        sender: 'ultron',
        text: response.text,
        source: response.source,
        intent: response.intent,
      });

      // Speak reply aloud in deep Ultron voice
      voiceAssistant.speak(response.text, () => {
        setReactorState('idle');
      });

      // Trigger mobile intent if recognized
      if (response.intent && response.intent !== 'none') {
        setTimeout(() => {
          onOpenAction?.(response.intent!, response.intentPayload);
        }, 1200);
      }
    } catch {
      const failText = 'Neural computation failed. Reverting to standby.';
      setUltronReply(failText);
      voiceAssistant.speak(failText);
      setReactorState('idle');
    }
  };

  const toggleListening = () => {
    soundEffects.playClick();
    if (reactorState === 'listening') {
      voiceAssistant.stopListening();
      setReactorState('idle');
    } else {
      setTranscript('');
      setUltronReply('Listening to your voice...');
      const started = voiceAssistant.startListening(selectedLanguage);
      if (!started) {
        setReactorState('idle');
      }
    }
  };

  const toggleLanguage = () => {
    soundEffects.playClick();
    const next: SpeechLanguage = selectedLanguage === 'en-US' ? 'hi-IN' : 'en-US';
    setSelectedLanguage(next);
    voiceAssistant.saveOptions({ language: next });
    voiceAssistant.stopListening();
    setTranscript('');
    setUltronReply(next === 'hi-IN' ? 'हिंदी वॉयस रिकॉग्निशन सक्रिय।' : 'English Voice Recognition Active.');
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[calc(100vh-8.5rem)] max-w-xl mx-auto px-4 pb-20 select-none">
      {/* Top Voice Header & Language Switch */}
      <div className="w-full flex items-center justify-between py-2 border-b border-red-950/60">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-red-500 animate-pulse" />
          <span className="text-xs font-mono font-bold tracking-wider text-white uppercase">
            VOICE FREQUENCY SCANNER
          </span>
        </div>

        {/* Language & Voice Mode Selector */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/50 hover:bg-red-900/60 border border-red-800/60 text-xs font-mono text-red-200 transition-colors"
        >
          <Languages className="w-3.5 h-3.5 text-red-400" />
          <span>{selectedLanguage === 'hi-IN' ? 'हिंदी (HINDI)' : 'ENGLISH (EN)'}</span>
        </button>
      </div>

      {/* Center Animated Arc Reactor */}
      <div className="my-auto flex flex-col items-center text-center">
        <ArcReactor
          state={reactorState}
          size="lg"
          audioLevel={audioLevel}
          onClick={toggleListening}
        />

        {/* Real-time Transcript Bubble */}
        <div className="w-full max-w-md mt-6 px-4">
          <div className="bg-glass-card rounded-2xl p-4 border-red-900/40 min-h-[90px] flex flex-col justify-center text-center">
            {transcript ? (
              <div className="text-sm font-mono text-red-300 animate-pulse">
                "{transcript}"
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed font-mono">
                {ultronReply}
              </div>
            )}
          </div>
        </div>

        {errorNotice && (
          <div className="mt-3 text-xs font-mono text-red-400 bg-red-950/60 border border-red-900 px-3 py-1.5 rounded-lg max-w-sm">
            {errorNotice}
          </div>
        )}
      </div>

      {/* Bottom Voice Controls & Microphone HUD */}
      <div className="w-full flex flex-col items-center gap-4">
        {/* Main Mic Button */}
        <div className="relative">
          {reactorState === 'listening' && (
            <div className="absolute -inset-3 rounded-full bg-red-600/30 blur-md animate-ping pointer-events-none" />
          )}

          <button
            onClick={toggleListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg ${
              reactorState === 'listening'
                ? 'bg-red-600 text-white shadow-[0_0_35px_rgba(255,26,53,0.9)] scale-105'
                : 'bg-gradient-to-br from-red-950 via-red-900 to-black text-red-400 hover:text-white border-2 border-red-600/70 shadow-[0_0_20px_rgba(255,26,53,0.4)] hover:scale-105'
            }`}
            aria-label={reactorState === 'listening' ? 'Stop Listening' : 'Start Listening'}
          >
            {reactorState === 'listening' ? (
              <Mic className="w-8 h-8 animate-pulse text-white" />
            ) : (
              <Mic className="w-8 h-8" />
            )}
          </button>
        </div>

        <div className="text-center">
          <span className="text-xs font-mono font-semibold text-white tracking-widest uppercase">
            {reactorState === 'listening' ? 'LISTENING... TAP TO STOP' : 'TAP TO TRANSMIT VOICE DIRECTIVE'}
          </span>
          <p className="text-[11px] text-slate-400 font-mono mt-0.5">
            Wake Phrase: "Hey Ultron" or "सुनो अल्ट्रॉन"
          </p>
        </div>

        {/* Suggested Voice Commands */}
        <div className="w-full flex items-center justify-center gap-2 overflow-x-auto py-1">
          {[
            selectedLanguage === 'hi-IN' ? 'कैमरा खोलो' : 'Open Camera',
            selectedLanguage === 'hi-IN' ? 'बैटरी बताओ' : 'Battery Status',
            selectedLanguage === 'hi-IN' ? 'यूट्यूब खोलो' : 'Open YouTube',
            selectedLanguage === 'hi-IN' ? 'समय क्या है' : 'What time is it',
          ].map((cmd, i) => (
            <button
              key={i}
              onClick={() => processVocalCommand(cmd)}
              className="text-[10px] font-mono text-slate-400 hover:text-red-300 bg-black/60 border border-red-950 hover:border-red-800 px-2.5 py-1 rounded-full whitespace-nowrap"
            >
              "{cmd}"
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
