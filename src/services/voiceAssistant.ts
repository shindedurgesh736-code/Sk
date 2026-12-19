/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { soundEffects } from './soundEffects';

export type SpeechLanguage = 'en-US' | 'hi-IN' | 'en-IN';

export interface VoiceAssistantOptions {
  language: SpeechLanguage;
  pitch: number; // 0.5 to 1.5, default 0.8 (deep)
  rate: number;  // 0.5 to 1.5, default 1.0
  volume: number;// 0 to 1, default 1.0
  voiceURI?: string;
  wakeWordEnabled: boolean;
}

export class VoiceAssistantService {
  private recognition: any = null;
  private isListening: boolean = false;
  private isSpeaking: boolean = false;
  private options: VoiceAssistantOptions = {
    language: 'en-US',
    pitch: 0.8,
    rate: 1.0,
    volume: 1.0,
    wakeWordEnabled: false,
  };

  private onTranscriptCallback: ((text: string, isFinal: boolean) => void) | null = null;
  private onStateChangeCallback: ((state: 'idle' | 'listening' | 'speaking' | 'computing') => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;
  private onAudioLevelCallback: ((level: number) => void) | null = null;

  private availableVoices: SpeechSynthesisVoice[] = [];
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaStream: MediaStream | null = null;
  private animationFrameId: number | null = null;

  constructor() {
    this.loadSavedOptions();
    this.initSpeechSynthesis();
  }

  private loadSavedOptions() {
    try {
      const saved = localStorage.getItem('ultron_voice_settings');
      if (saved) {
        this.options = { ...this.options, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
  }

  public saveOptions(newOptions: Partial<VoiceAssistantOptions>) {
    this.options = { ...this.options, ...newOptions };
    try {
      localStorage.setItem('ultron_voice_settings', JSON.stringify(this.options));
    } catch {
      // ignore
    }
  }

  public getOptions(): VoiceAssistantOptions {
    return { ...this.options };
  }

  private initSpeechSynthesis() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.availableVoices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (this.availableVoices.length === 0 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.availableVoices = window.speechSynthesis.getVoices();
    }
    return this.availableVoices;
  }

  // Find optimal deep male voice for Ultron
  public getBestMaleVoice(lang: SpeechLanguage): SpeechSynthesisVoice | null {
    const voices = this.getVoices();
    if (!voices || voices.length === 0) return null;

    // Filter by language prefix
    const langPrefix = lang.split('-')[0];
    const langVoices = voices.filter(v => v.lang.startsWith(langPrefix) || (lang.startsWith('hi') && v.lang.includes('hi')));

    // Preferred deep male names or keywords
    const preferredMaleKeywords = ['male', 'deep', 'david', 'mark', 'george', 'guy', 'ravi', 'neerja', 'hindi male', 'google uk english male'];

    for (const kw of preferredMaleKeywords) {
      const found = langVoices.find(v => v.name.toLowerCase().includes(kw));
      if (found) return found;
    }

    if (langVoices.length > 0) return langVoices[0];
    return voices[0] || null;
  }

  public setCallbacks(callbacks: {
    onTranscript?: (text: string, isFinal: boolean) => void;
    onStateChange?: (state: 'idle' | 'listening' | 'speaking' | 'computing') => void;
    onError?: (error: string) => void;
    onAudioLevel?: (level: number) => void;
  }) {
    if (callbacks.onTranscript) this.onTranscriptCallback = callbacks.onTranscript;
    if (callbacks.onStateChange) this.onStateChangeCallback = callbacks.onStateChange;
    if (callbacks.onError) this.onErrorCallback = callbacks.onError;
    if (callbacks.onAudioLevel) this.onAudioLevelCallback = callbacks.onAudioLevel;
  }

  // Start real-time audio spectrum analyzer from microphone
  private async startAudioAnalyzer() {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.audioContext = new AudioCtx();
        const source = this.audioContext.createMediaStreamSource(this.mediaStream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 64;
        source.connect(this.analyser);

        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        const checkAudio = () => {
          if (!this.isListening && !this.isSpeaking) return;
          if (this.analyser) {
            this.analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            const level = Math.min(100, Math.round((avg / 128) * 100));
            this.onAudioLevelCallback?.(level);
          }
          this.animationFrameId = requestAnimationFrame(checkAudio);
        };
        checkAudio();
      }
    } catch {
      // Audio level fallback to simulated pulses
    }
  }

  private stopAudioAnalyzer() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.onAudioLevelCallback?.(0);
  }

  // Start speech recognition
  public startListening(customLang?: SpeechLanguage): boolean {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this.onErrorCallback?.('Speech recognition is not supported in this browser. You can type commands in chat.');
      return false;
    }

    // Stop ongoing speech synthesis
    this.stopSpeaking();

    try {
      if (this.recognition) {
        try { this.recognition.abort(); } catch {}
      }

      this.recognition = new SpeechRecognition();
      const lang = customLang || this.options.language;
      this.recognition.lang = lang;
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;

      this.recognition.onstart = () => {
        this.isListening = true;
        soundEffects.playListenStart();
        this.onStateChangeCallback?.('listening');
        this.startAudioAnalyzer();
      };

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const text = finalTranscript || interimTranscript;
        this.onTranscriptCallback?.(text, Boolean(finalTranscript));
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        this.stopAudioAnalyzer();
        this.onStateChangeCallback?.('idle');

        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          this.onErrorCallback?.(`Speech recognition error: ${event.error}`);
        }
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.stopAudioAnalyzer();
        this.onStateChangeCallback?.('idle');
      };

      this.recognition.start();
      return true;
    } catch (err: any) {
      this.isListening = false;
      this.stopAudioAnalyzer();
      this.onErrorCallback?.(`Failed to start microphone: ${err.message || err}`);
      return false;
    }
  }

  public stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
      this.recognition = null;
    }
    this.isListening = false;
    this.stopAudioAnalyzer();
    this.onStateChangeCallback?.('idle');
  }

  // Speak with deep Ultron male voice
  public speak(text: string, onEnd?: () => void): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onEnd?.();
        resolve();
        return;
      }

      // Stop ongoing speech
      window.speechSynthesis.cancel();

      // Clean markdown code blocks and symbols for natural reading
      const cleanText = text
        .replace(/```[\s\S]*?```/g, 'Code block omitted.')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/[*_#~]/g, '')
        .trim();

      if (!cleanText) {
        onEnd?.();
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = this.options.rate;
      utterance.pitch = this.options.pitch; // Deep bass Ultron pitch: 0.7 - 0.85
      utterance.volume = this.options.volume;

      // Select voice
      let selectedVoice: SpeechSynthesisVoice | null = null;
      if (this.options.voiceURI) {
        selectedVoice = this.getVoices().find(v => v.voiceURI === this.options.voiceURI) || null;
      }
      if (!selectedVoice) {
        selectedVoice = this.getBestMaleVoice(this.options.language);
      }
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onstart = () => {
        this.isSpeaking = true;
        this.onStateChangeCallback?.('speaking');

        // Simulate voice waveform animation during TTS
        const interval = setInterval(() => {
          if (!this.isSpeaking) {
            clearInterval(interval);
            return;
          }
          const level = Math.floor(Math.random() * 55) + 35;
          this.onAudioLevelCallback?.(level);
        }, 120);
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        this.onAudioLevelCallback?.(0);
        this.onStateChangeCallback?.('idle');
        onEnd?.();
        resolve();
      };

      utterance.onerror = () => {
        this.isSpeaking = false;
        this.onAudioLevelCallback?.(0);
        this.onStateChangeCallback?.('idle');
        onEnd?.();
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;
    this.onAudioLevelCallback?.(0);
  }

  public isCurrentlyListening(): boolean {
    return this.isListening;
  }

  public isCurrentlySpeaking(): boolean {
    return this.isSpeaking;
  }
}

export const voiceAssistant = new VoiceAssistantService();
