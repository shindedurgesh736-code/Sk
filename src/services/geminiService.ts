/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { localIntelligence, AIResponse } from './localIntelligence';

export type GeminiConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR';

export interface GeminiConfig {
  apiKey: string;
  model: string;
  systemInstruction: string;
  status: GeminiConnectionStatus;
  lastTestedAt?: number;
  lastLatencyMs?: number;
  lastError?: string;
}

const DEFAULT_SYSTEM_INSTRUCTION =
  'You are ULTRON, a powerful, commanding, yet loyal and highly intelligent personal AI assistant. You speak with robotic precision, futuristic authority, and strategic insight. You assist with coding, general intelligence, science, calculations, and device control. Fluently respond in English or Hindi depending on user language. Structure your answers with high clarity and avoid unnecessary fluff.';

export const SUPPORTED_MODELS = [
  { id: 'gemini-helium', name: 'Gemini Helium (Fast & Responsive - Recommended)', description: 'Ultra-low latency for real-time mobile assistant answers.' },
  { id: 'gemini-4-neon', name: 'Gemini 4 Neon (Deep Intelligence & Code)', description: 'Advanced mathematical logic and deep coding architecture.' },
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash Lite (Lightweight & Efficient)', description: 'Minimal resource usage, excellent for quick Q&A.' },
  { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon (Deep Reasoning)', description: 'Maximum depth reasoning for complex scientific queries.' },
];

class GeminiService {
  private config: GeminiConfig = {
    apiKey: '',
    model: 'gemini-helium',
    systemInstruction: DEFAULT_SYSTEM_INSTRUCTION,
    status: 'DISCONNECTED',
  };

  constructor() {
    this.loadConfig();
  }

  private loadConfig() {
    try {
      const stored = localStorage.getItem('ultron_gemini_config');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.config = { ...this.config, ...parsed };
      }
    } catch {
      // ignore
    }
  }

  public saveConfig(updates: Partial<GeminiConfig>) {
    this.config = { ...this.config, ...updates };
    try {
      localStorage.setItem('ultron_gemini_config', JSON.stringify(this.config));
    } catch {
      // ignore
    }
  }

  public getConfig(): GeminiConfig {
    return { ...this.config };
  }

  public setApiKey(apiKey: string) {
    this.saveConfig({ apiKey: apiKey.trim() });
  }

  public setModel(model: string) {
    this.saveConfig({ model });
  }

  public disconnect() {
    this.saveConfig({
      apiKey: '',
      status: 'DISCONNECTED',
      lastError: undefined,
      lastLatencyMs: undefined,
    });
  }

  // Ping test connection
  public async testConnection(apiKeyOverride?: string): Promise<{
    success: boolean;
    latencyMs?: number;
    message: string;
    sampleResponse?: string;
  }> {
    const key = apiKeyOverride !== undefined ? apiKeyOverride.trim() : this.config.apiKey;

    if (!key) {
      this.saveConfig({ status: 'DISCONNECTED', lastError: 'API key is empty.' });
      return { success: false, message: 'Please enter a valid Gemini API key to test.' };
    }

    this.saveConfig({ status: 'CONNECTING', lastError: undefined });

    try {
      const res = await fetch('/api/gemini/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-key': key,
        },
        body: JSON.stringify({
          apiKey: key,
          model: this.config.model,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        this.saveConfig({
          status: 'CONNECTED',
          lastTestedAt: Date.now(),
          lastLatencyMs: data.latencyMs,
          lastError: undefined,
          apiKey: key,
        });
        return {
          success: true,
          latencyMs: data.latencyMs,
          message: `Connection Verified! Latency: ${data.latencyMs}ms (${data.model})`,
          sampleResponse: data.sampleResponse,
        };
      } else {
        const errorMsg = data.message || data.error || 'Connection refused or key invalid.';
        this.saveConfig({ status: 'ERROR', lastError: errorMsg });
        return { success: false, message: errorMsg };
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Network error communicating with Gemini proxy.';
      this.saveConfig({ status: 'ERROR', lastError: errorMsg });
      return { success: false, message: errorMsg };
    }
  }

  // Main intelligence dispatcher: online Gemini if connected, else sovereign offline Ultron engine
  public async generate(prompt: string, lang: 'en' | 'hi' = 'en'): Promise<AIResponse> {
    // If user has not attached API key or is offline or disconnected, route to offline engine immediately
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const hasKey = Boolean(this.config.apiKey && this.config.apiKey.length > 5);

    // Check device intent first (e.g. camera, youtube, notes) even before network call
    const localResult = localIntelligence.process(prompt, lang);
    if (localResult.intent && localResult.intent !== 'none') {
      return localResult;
    }

    if (!isOnline || !hasKey || this.config.status === 'DISCONNECTED') {
      return localResult;
    }

    // Attempt Gemini online synthesis
    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-key': this.config.apiKey,
        },
        body: JSON.stringify({
          prompt,
          model: this.config.model,
          systemInstruction: this.config.systemInstruction,
          apiKey: this.config.apiKey,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `HTTP ${res.status}`);
      }

      const data = await res.json();
      return {
        text: data.text,
        source: 'gemini',
        category: 'general',
      };
    } catch (err: any) {
      // Graceful fallback to local intelligence engine with error notice
      return {
        text: `${localResult.text}\n\n[Note: Online Gemini query failed (${err.message || 'network'}). Served from sovereign Ultron offline engine.]`,
        source: 'offline',
        category: 'general',
      };
    }
  }
}

export const geminiService = new GeminiService();
