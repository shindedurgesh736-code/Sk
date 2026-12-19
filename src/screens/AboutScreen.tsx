/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { soundEffects } from '../services/soundEffects';
import {
  Shield,
  Smartphone,
  Terminal,
  Download,
  Copy,
  Check,
  Code,
  Layers,
  Cpu,
  PackageCheck,
} from 'lucide-react';

interface AboutScreenProps {
  onOpenApkBuilder?: () => void;
}

export const AboutScreen: React.FC<AboutScreenProps> = ({ onOpenApkBuilder }) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = (key: string, code: string) => {
    soundEffects.playClick();
    navigator.clipboard.writeText(code);
    setCopiedSection(key);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const debugApkCommands = `# 1. Install Capacitor Android bridge in your project
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Initialize Capacitor Configuration
npx cap init "ULTRON AI" "com.ultron.ai.assistant" --web-dir dist

# 3. Build Web Assets
npm run build

# 4. Add Android Platform
npx cap add android

# 5. Sync Project Assets & Plugins
npx cap sync android

# 6. Build Debug APK via Command Line
cd android
./gradlew assembleDebug

# Output APK Location:
# android/app/build/outputs/apk/debug/app-debug.apk`;

  const releaseApkCommands = `# 1. Generate Keystore Certificate (Run once)
keytool -genkey -v -keystore ultron-release-key.jks \\
  -keyalg RSA -keysize 2048 -validity 10000 \\
  -alias ultron-key

# 2. Build Production Release Bundle
npm run build
npx cap sync android
cd android
./gradlew assembleRelease

# 3. Sign the APK using apksigner
apksigner sign --ks ultron-release-key.jks \\
  --out app-release-signed.apk \\
  app/build/outputs/apk/release/app-release-unsigned.apk

# 4. Verify Signature
apksigner verify app-release-signed.apk`;

  const manifestXml = `<!-- android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.ultron.ai.assistant">

    <!-- Permissions for Ultron Camera, Audio & Network -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="ULTRON AI"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:label="ULTRON AI"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;

  return (
    <div className="flex flex-col gap-5 pb-24 max-w-4xl mx-auto px-4 pt-2">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-red-950/60 pb-2">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-red-500" />
          <h2 className="text-sm font-bold font-mono tracking-wider text-white uppercase">
            ABOUT ULTRON AI & ANDROID APK PACKAGING
          </h2>
        </div>
        <span className="text-[10px] font-mono text-red-400 bg-red-950/50 border border-red-900 px-2 py-0.5 rounded">
          v1.0.0 NATIVE
        </span>
      </div>

      {/* Hero Overview */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-black border border-red-600/50 flex items-center justify-center shadow-[0_0_15px_rgba(255,26,53,0.3)]">
            <Cpu className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-wide">
              ULTRON AI – YOUR PERSONAL AI ASSISTANT
            </h3>
            <p className="text-xs text-red-400 font-mono">
              Autonomous Sovereign Hybrid Architecture · Hindi & English Neural Intelligence
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-mono">
          ULTRON AI is engineered as a complete futuristic Android personal assistant. It is powered by an offline neural processing engine with voice recognition, male deep vocal synthesis, camera targeting viewfinder, mobile intents (YouTube, Google, Dialer, Maps), and encrypted local notes. It is prepared for immediate Google Gemini API expansion whenever you choose to attach your API key.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3 border-t border-red-950 text-xs font-mono">
          <div className="p-2 bg-black/40 rounded-lg border border-red-950">
            <span className="text-slate-500 text-[10px] block">OFFLINE ENGINE</span>
            <span className="text-red-400 font-semibold">100% FUNCTIONAL</span>
          </div>
          <div className="p-2 bg-black/40 rounded-lg border border-red-950">
            <span className="text-slate-500 text-[10px] block">SPEECH ENGINES</span>
            <span className="text-red-400 font-semibold">HI-IN & EN-US</span>
          </div>
          <div className="p-2 bg-black/40 rounded-lg border border-red-950">
            <span className="text-slate-500 text-[10px] block">MOBILE CONTROL</span>
            <span className="text-red-400 font-semibold">CAMERA + INTENTS</span>
          </div>
          <div className="p-2 bg-black/40 rounded-lg border border-red-950">
            <span className="text-slate-500 text-[10px] block">GEMINI INTEGRATION</span>
            <span className="text-red-400 font-semibold">READY TO ATTACH</span>
          </div>
        </div>

        {onOpenApkBuilder && (
          <div className="mt-4 pt-4 border-t border-red-950">
            <button
              onClick={() => {
                soundEffects.playClick();
                onOpenApkBuilder();
              }}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-mono text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,26,53,0.5)] active:scale-95 transition-all"
            >
              <Smartphone className="w-4 h-4" />
              <span>Launch In-App APK Compiler Console</span>
            </button>
          </div>
        )}
      </div>

      {/* GitHub Actions Automated Cloud APK Build for shindedurgesh736-code/King */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-500/60 shadow-[0_0_20px_rgba(255,26,53,0.2)]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <h3 className="text-xs font-bold font-mono tracking-wider text-white uppercase">
              GITHUB ACTIONS AUTOMATED APK BUILDER
            </h3>
          </div>
          <span className="text-[10px] font-mono text-red-300 bg-red-950/80 border border-red-800 px-2 py-0.5 rounded">
            PRE-CONFIGURED
          </span>
        </div>

        <p className="text-xs text-slate-300 font-mono leading-relaxed mb-3">
          We have configured <code className="text-red-400">.github/workflows/build-apk.yml</code> in this codebase. When you push to your repository <strong className="text-white">shindedurgesh736-code/King</strong>, GitHub Actions automatically compiles and packages your Android APK in the cloud:
        </p>

        <div className="bg-black/80 rounded-xl p-3 border border-red-950 font-mono text-xs space-y-2">
          <div className="flex items-center gap-2 text-slate-200">
            <span className="w-5 h-5 rounded-full bg-red-900/60 border border-red-700 flex items-center justify-center text-[10px] text-red-300 shrink-0">1</span>
            <span>Push or sync this project to your GitHub repo <strong className="text-white">shindedurgesh736-code/King</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <span className="w-5 h-5 rounded-full bg-red-900/60 border border-red-700 flex items-center justify-center text-[10px] text-red-300 shrink-0">2</span>
            <span>Go to <strong className="text-white">github.com/shindedurgesh736-code/King/actions</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <span className="w-5 h-5 rounded-full bg-red-900/60 border border-red-700 flex items-center justify-center text-[10px] text-red-300 shrink-0">3</span>
            <span>Click the latest <strong className="text-white">"Build Android APK"</strong> run</span>
          </div>
          <div className="flex items-center gap-2 text-slate-200">
            <span className="w-5 h-5 rounded-full bg-red-900/60 border border-red-700 flex items-center justify-center text-[10px] text-red-300 shrink-0">4</span>
            <span>Download <strong className="text-red-400">ULTRON-AI-Android-APK.zip</strong> and install the APK on your phone!</span>
          </div>
        </div>
      </div>

      {/* Debug APK Build Instructions */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            <span>1. DEBUG APK BUILD INSTRUCTIONS</span>
          </h3>
          <button
            onClick={() => handleCopy('debug', debugApkCommands)}
            className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white"
          >
            {copiedSection === 'debug' ? <Check className="w-3.5 h-3.5 text-red-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSection === 'debug' ? 'COPIED' : 'COPY'}</span>
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-3 font-mono">
          Run these commands on your machine or Android Studio to generate a runnable debug APK:
        </p>
        <pre className="p-3.5 rounded-xl bg-black/90 border border-red-950 text-slate-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
          <code>{debugApkCommands}</code>
        </pre>
      </div>

      {/* Release APK Build Instructions */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase flex items-center gap-2">
            <PackageCheck className="w-4 h-4" />
            <span>2. PRODUCTION SIGNED RELEASE APK INSTRUCTIONS</span>
          </h3>
          <button
            onClick={() => handleCopy('release', releaseApkCommands)}
            className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white"
          >
            {copiedSection === 'release' ? <Check className="w-3.5 h-3.5 text-red-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSection === 'release' ? 'COPIED' : 'COPY'}</span>
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-3 font-mono">
          Follow standard Android keystore signing procedures for Play Store and sideload distribution:
        </p>
        <pre className="p-3.5 rounded-xl bg-black/90 border border-red-950 text-slate-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
          <code>{releaseApkCommands}</code>
        </pre>
      </div>

      {/* AndroidManifest.xml */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase flex items-center gap-2">
            <Code className="w-4 h-4" />
            <span>3. ANDROID MANIFEST CONFIGURATION (AndroidManifest.xml)</span>
          </h3>
          <button
            onClick={() => handleCopy('manifest', manifestXml)}
            className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white"
          >
            {copiedSection === 'manifest' ? <Check className="w-3.5 h-3.5 text-red-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSection === 'manifest' ? 'COPIED' : 'COPY'}</span>
          </button>
        </div>
        <pre className="p-3.5 rounded-xl bg-black/90 border border-red-950 text-slate-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
          <code>{manifestXml}</code>
        </pre>
      </div>

      {/* Instant PWA 1-Click Installation Guide */}
      <div className="bg-glass-card rounded-2xl p-5 border border-red-900/40">
        <h3 className="text-xs font-bold font-mono tracking-wider text-red-400 uppercase mb-2 flex items-center gap-2">
          <Smartphone className="w-4 h-4" />
          <span>4. INSTANT ANDROID DIRECT INSTALLATION (PWA / Chrome APK)</span>
        </h3>
        <p className="text-xs text-slate-300 font-mono leading-relaxed">
          You can also install ULTRON AI directly to any Android smartphone without Android Studio:
        </p>
        <ul className="mt-2 space-y-1 text-xs text-slate-400 font-mono list-disc list-inside leading-relaxed">
          <li>Open this app in Chrome on your Android device.</li>
          <li>Tap the three vertical dots (⋮) in the top-right corner.</li>
          <li>Select <strong className="text-white">"Install app"</strong> or <strong className="text-white">"Add to Home screen"</strong>.</li>
          <li>Android will automatically compile the WebAPK and add the ULTRON AI icon with full edge-to-edge standalone display!</li>
        </ul>
      </div>
    </div>
  );
};
