/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { geminiService, SUPPORTED_MODELS } from '../services/geminiService';
import { soundEffects } from '../services/soundEffects';
import {
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Activity,
  Sparkles,
  ExternalLink,
  ShieldAlert,
  Save,
  Trash2,
  Cpu,
} from 'lucide-react';

export const ApiSettingsScreen: React.FC = () => {
  const [config, setConfig] = useState(geminiService.getConfig());
  const [inputKey, setInputKey] = useState(config.apiKey);
  const [showKey, setShowKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    sampleResponse?: string;
  } | null>(null);

  const handleSaveKey = () => {
    soundEffects.playCommandSuccess();
    geminiService.setApiKey(inputKey);
    setConfig(geminiService.getConfig());
    setTestResult({
      success: true,
      message: 'Gemini API key saved to device registers.',
    });
  };

  const handleTestConnection = async () => {
    soundEffects.playClick();
    setIsTesting(true);
    setTestResult(null);

    const result = await geminiService.testConnection(inputKey);
    setIsTesting(false);
    setConfig(geminiService.getConfig());

    if (result.success) {
      soundEffects.playCommandSuccess();
    } else {
      soundEffects.playError();
    }

    setTestResult({
      success: result.success,
      message: result.message,
      sampleResponse: result.sampleResponse,
    });
  };

  const handleDisconnect = () => {
    soundEffects.playClick();
    if (confirm('Disconnect and remove Gemini API credentials?')) {
      geminiService.disconnect();
      setInputKey('');
      setConfig(geminiService.getConfig());
      setTestResult({
        success: false,
        message: 'Gemini API Disconnected. Ultron will operate in sovereign offline mode.',
      });
    }
  };

  const handleModelChange = (modelId: string) => {
    soundEffects.playClick();
    geminiService.setModel(modelId);
    setConfig(geminiService.getConfig());
  };

  return (
    <div className="flex flex-col gap-5 pb-24 max-w-4xl mx-auto px-4 pt-2">
      {/* Screen Title */}
      <div className="flex items-center justify-between border-b border-red-950/60 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-red-500" />
          <h2 className="text-sm font-bold font-mono tracking-wider text-white uppercase">
            GEMINI API NEURAL LINK // INTEGRATION SETTINGS
          </h2>
        </div>
        <span className="text-[10px] font-mono text-red-400 bg-red-950/50 border border-red-900 px-2 py-0.5 rounded">
          OPTIONAL CLOUD EXPANSION
        </span>
      </div>

      {/* Main Connection Status Banner */}
      <div
        className={`rounded-2xl p-5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
          config.status === 'CONNECTED'
            ? 'bg-red-950/30 border-red-500/50 shadow-[0_0_25px_rgba(255,26,53,0.25)]'
            : config.status === 'ERROR'
            ? 'bg-red-950/40 border-red-800'
            : 'bg-glass-card border-red-950'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
              config.status === 'CONNECTED'
                ? 'bg-red-600/30 border-red-500 text-red-400'
                : 'bg-black/60 border-slate-800 text-slate-500'
            }`}
          >
            {config.status === 'CONNECTED' ? (
              <CheckCircle2 className="w-6 h-6 text-red-400" />
            ) : config.status === 'ERROR' ? (
              <XCircle className="w-6 h-6 text-red-500" />
            ) : (
              <Activity className="w-6 h-6 text-slate-500" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  config.status === 'CONNECTED'
                    ? 'bg-red-500 animate-ping'
                    : config.status === 'ERROR'
                    ? 'bg-red-600'
                    : 'bg-slate-600'
                }`}
              />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                {config.status === 'CONNECTED'
                  ? 'Gemini Neural Link Active'
                  : config.status === 'CONNECTING'
                  ? 'Testing Neural Handshake...'
                  : 'Gemini API Not Connected'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-mono">
              {config.status === 'CONNECTED'
                ? `Online reasoning enabled via ${config.model}. Offline fallback ready.`
                : 'Ultron is operating in sovereign 100% offline local neural mode.'}
            </p>
          </div>
        </div>

        {config.status === 'CONNECTED' && (
          <button
            onClick={handleDisconnect}
            className="py-1.5 px-3 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-800 text-xs font-mono text-red-300 flex items-center gap-1.5 shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </button>
        )}
      </div>

      {/* API Key Configuration Card */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-2 flex items-center gap-2">
          <Key className="w-4 h-4" />
          <span>GEMINI API KEY REGISTRATION</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
          Attach your Google Gemini API key here when ready. The application does not require a key to function; all local voice, notes, camera, intents, and offline chat work without internet.
        </p>

        {/* Input Field with Show/Hide */}
        <div className="relative flex items-center bg-black/70 border border-red-950 rounded-xl mb-3 focus-within:border-red-600">
          <input
            type={showKey ? 'text' : 'password'}
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="Paste your Gemini API Key (e.g. AIzaSy...)"
            className="w-full bg-transparent px-3.5 py-3 text-xs sm:text-sm font-mono text-white placeholder-slate-600 focus:outline-none"
          />
          <button
            onClick={() => setShowKey(!showKey)}
            className="px-3 text-slate-500 hover:text-red-400 transition-colors"
            aria-label="Toggle API Key visibility"
          >
            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleSaveKey}
            disabled={!inputKey.trim()}
            className="py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-semibold uppercase flex items-center gap-1.5 shadow-[0_0_12px_#ff1a35] disabled:opacity-40 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save API Key</span>
          </button>

          <button
            onClick={handleTestConnection}
            disabled={!inputKey.trim() || isTesting}
            className="py-2.5 px-4 rounded-xl bg-red-950/60 hover:bg-red-900/80 border border-red-800 text-white text-xs font-mono font-semibold uppercase flex items-center gap-1.5 disabled:opacity-40 transition-all"
          >
            <Activity className={`w-4 h-4 ${isTesting ? 'animate-spin' : ''}`} />
            <span>{isTesting ? 'Testing Connection...' : 'Test API Connection'}</span>
          </button>

          {config.status !== 'DISCONNECTED' && (
            <button
              onClick={handleDisconnect}
              className="py-2.5 px-3 rounded-xl bg-black/40 hover:bg-red-950/60 border border-slate-800 hover:border-red-900 text-slate-400 hover:text-red-300 text-xs font-mono uppercase transition-colors"
            >
              Reset
            </button>
          )}
        </div>

        {/* Test Connection Results Notice */}
        {testResult && (
          <div
            className={`mt-4 p-3 rounded-xl border text-xs font-mono ${
              testResult.success
                ? 'bg-red-950/30 border-red-700 text-red-300'
                : 'bg-red-950/50 border-red-900 text-red-400'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {testResult.success ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              <span>{testResult.message}</span>
            </div>
            {testResult.sampleResponse && (
              <p className="mt-1.5 text-slate-300 italic border-t border-red-900/60 pt-1.5">
                Echo: "{testResult.sampleResponse}"
              </p>
            )}
          </div>
        )}
      </div>

      {/* Model Selection Grid */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-3 flex items-center gap-2">
          <Cpu className="w-4 h-4" />
          <span>NEURAL MODEL SELECTION</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SUPPORTED_MODELS.map((m) => (
            <div
              key={m.id}
              onClick={() => handleModelChange(m.id)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                config.model === m.id
                  ? 'bg-red-950/60 border-red-500 shadow-[0_0_15px_rgba(255,26,53,0.2)]'
                  : 'bg-black/40 border-red-950 hover:border-red-900'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-white font-mono">{m.name}</span>
                {config.model === m.id && (
                  <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_6px_#ff1a35]" />
                )}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{m.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Step by Step Guide to Get API Key */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-3 flex items-center justify-between">
          <span>HOW TO GET A FREE GEMINI API KEY</span>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[11px] text-red-400 hover:text-white"
          >
            <span>Google AI Studio</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </h3>

        <ol className="space-y-2.5 text-xs text-slate-300 font-mono list-decimal list-inside leading-relaxed">
          <li>
            Visit <span className="text-red-400">aistudio.google.com/app/apikey</span> and sign in with your Google account.
          </li>
          <li>Click <strong className="text-white">Create API Key</strong> in a new or existing Google Cloud project.</li>
          <li>Copy the generated key (starts with <code className="text-red-400">AIzaSy...</code>).</li>
          <li>Paste the key into the input field above and tap <strong className="text-white">Save API Key</strong>.</li>
          <li>Tap <strong className="text-white">Test API Connection</strong> to verify your neural link!</li>
        </ol>

        <div className="mt-4 p-3 rounded-xl bg-black/60 border border-red-950 text-[11px] font-mono text-slate-400 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span>
            Production Security Standard: When compiling an Android APK for public distribution, keep your API key secure behind your backend proxy. Never hardcode private keys into publicly shared APK packages.
          </span>
        </div>
      </div>
    </div>
  );
};
