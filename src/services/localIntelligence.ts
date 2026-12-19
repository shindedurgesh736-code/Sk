/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AIResponse {
  text: string;
  source: 'offline' | 'gemini';
  intent?: 'open_camera' | 'open_youtube' | 'search_google' | 'take_note' | 'show_battery' | 'open_settings' | 'none';
  intentPayload?: string;
  category?: 'general' | 'code' | 'device' | 'system';
}

export class LocalIntelligenceEngine {
  // Process query locally without any internet or API key
  public process(query: string, lang: 'en' | 'hi' = 'en'): AIResponse {
    const q = query.trim().toLowerCase();

    // 1. Device Intent Detection (English & Hindi)
    // Camera
    if (
      q.includes('camera') ||
      q.includes('कैमरा') ||
      q.includes('take a photo') ||
      q.includes('photo khicho') ||
      q.includes('फोटो खींचो')
    ) {
      return {
        text: lang === 'hi'
          ? 'कैमरा स्कैनर सक्रिय किया जा रहा है। ऑप्टिकल लेंस ऑनलाइन।'
          : 'Accessing optical imaging matrix. Opening camera scanner now.',
        source: 'offline',
        intent: 'open_camera',
        category: 'device',
      };
    }

    // YouTube
    if (q.includes('youtube') || q.includes('यूट्यूब') || q.includes('play music') || q.includes('गाने बजाओ')) {
      const payload = q.replace(/open|youtube|यूट्यूब|खोलो|play|music|on/g, '').trim();
      return {
        text: lang === 'hi'
          ? 'यूट्यूब प्रोटोकॉल प्रारंभ हो रहा है।'
          : 'Initializing YouTube stream interface.',
        source: 'offline',
        intent: 'open_youtube',
        intentPayload: payload,
        category: 'device',
      };
    }

    // Google Search
    if (q.startsWith('search') || q.startsWith('google') || q.includes('सर्च करो') || q.includes('गूगल')) {
      const searchTerm = q.replace(/search for|search|google|सर्च करो|गूगल|ढूंढो/g, '').trim();
      return {
        text: lang === 'hi'
          ? `गूगल पर "${searchTerm || 'वेब'}" खोजा जा रहा है।`
          : `Initiating Google uplink search for "${searchTerm || 'query'}".`,
        source: 'offline',
        intent: 'search_google',
        intentPayload: searchTerm,
        category: 'device',
      };
    }

    // Notes
    if (q.includes('take note') || q.includes('write note') || q.includes('create note') || q.includes('नोट लिखो') || q.includes('नोट बनाओ')) {
      const noteContent = query.replace(/(take note|write note|create note|नोट लिखो|नोट बनाओ|likho|banao|note:)/gi, '').trim();
      return {
        text: lang === 'hi'
          ? `मेमोरी में नोट दर्ज किया गया: "${noteContent || 'नया नोट'}"`
          : `Note registered into encrypted neural storage: "${noteContent || 'New note entry'}".`,
        source: 'offline',
        intent: 'take_note',
        intentPayload: noteContent || 'Quick reminder recorded via Ultron Core.',
        category: 'device',
      };
    }

    // Battery
    if (q.includes('battery') || q.includes('बैटरी') || q.includes('power level') || q.includes('चार्जिंग')) {
      return {
        text: lang === 'hi'
          ? 'डिवाइस पावर ग्रिड स्कैन किया गया। वर्तमान बैटरी स्तर और चार्जिंग स्थिति स्क्रीन पर प्रदर्शित है।'
          : 'Scanning auxiliary power grid. Hardware battery telemetry displayed on your HUD.',
        source: 'offline',
        intent: 'show_battery',
        category: 'device',
      };
    }

    // Settings
    if (q.includes('settings') || q.includes('सेटिंग्स') || q.includes('configure') || q.includes('कॉन्फ़िगर')) {
      return {
        text: lang === 'hi'
          ? 'सिस्टम कंट्रोल पैनल खोला जा रहा है।'
          : 'Accessing Ultron AI Core system configuration.',
        source: 'offline',
        intent: 'open_settings',
        category: 'device',
      };
    }

    // 2. Identity & Greetings (Ultron Persona)
    if (q.includes('who are you') || q.includes('तुम कौन हो') || q.includes('what is your name') || q.includes('तुम्हारा नाम क्या है')) {
      return {
        text: lang === 'hi'
          ? 'मैं अल्ट्रॉन (ULTRON) हूँ। आपका व्यक्तिगत उन्नत कृत्रिम बुद्धिमत्ता (AI) सहायक। मैं आपके डिवाइस नियंत्रण, कोडिंग, त्वरित नोट्स और प्रश्नों के समाधान के लिए 24/7 तैयार हूँ।'
          : 'I am ULTRON. Your personal neural intelligence system. Designed with an advanced Iron Man inspired arc-reactor core, I manage device functions, execute code architecture, capture encrypted notes, and provide strategic intelligence.',
        source: 'offline',
        category: 'general',
      };
    }

    if (q.includes('hello') || q.includes('hey') || q.includes('hi ultron') || q.includes('नमस्ते') || q.includes('सुनो')) {
      return {
        text: lang === 'hi'
          ? 'नमस्ते। अल्ट्रॉन कोर पूरी तरह ऑनलाइन है। आज का आदेश क्या है?'
          : 'Greetings. ULTRON neural core is fully operational. Awaiting your directive.',
        source: 'offline',
        category: 'general',
      };
    }

    // 3. Time and Date
    if (q.includes('time') || q.includes('समय') || q.includes('कितने बजे हैं') || q.includes('date') || q.includes('तारीख')) {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const dateStr = now.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      return {
        text: lang === 'hi'
          ? `वर्तमान समय: ${timeStr}। आज का दिनांक: ${dateStr}।`
          : `System Chronometer: ${timeStr}. Date: ${dateStr}. Synchronized with local atomic clock.`,
        source: 'offline',
        category: 'general',
      };
    }

    // 4. Mathematical Calculations
    const mathMatch = q.match(/(?:calculate|what is|solve|कितना होगा)\s+([0-9+\-*/^().\s]+)/i) || q.match(/^([0-9+\-*/^().\s]{3,})$/);
    if (mathMatch) {
      try {
        const expression = (mathMatch[1] || mathMatch[0]).replace(/\^/g, '**');
        // Sanitized evaluation for numbers and basic arithmetic operators
        if (/^[0-9+\-*/().\s]+$/.test(expression)) {
          // eslint-disable-next-line no-eval
          const result = Function(`'use strict'; return (${expression})`)();
          return {
            text: lang === 'hi'
              ? `गणना परिणाम: ${expression.trim()} = ${result}`
              : `Mathematical calculation completed: ${expression.trim()} = ${result}`,
            source: 'offline',
            category: 'general',
          };
        }
      } catch {
        // Fallthrough
      }
    }

    // 5. Coding Assistant Queries
    if (
      q.includes('code') ||
      q.includes('function') ||
      q.includes('python') ||
      q.includes('javascript') ||
      q.includes('typescript') ||
      q.includes('react') ||
      q.includes('kotlin') ||
      q.includes('android') ||
      q.includes('लूप') ||
      q.includes('कोड')
    ) {
      return this.generateCodeSnippet(q, lang);
    }

    // 6. Humor / Jokes
    if (q.includes('joke') || q.includes('मजाक') || q.includes('हंसाओ')) {
      const jokesEn = [
        "Why do programmers prefer dark mode? Because light attracts bugs.",
        "There are only 10 types of people in the world: those who understand binary, and those who don't.",
        "A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
        "Why did the neural network cross the road? To optimize the loss function on the other side.",
      ];
      const jokesHi = [
        "कंप्यूटर और डॉक्टर में क्या समानता है? दोनों कहते हैं - 'रीस्टार्ट करके देखो, सब ठीक हो जाएगा!'",
        "प्रोग्रामर ने अपनी पत्नी से कहा: 'मार्केट से एक लीटर दूध लाना, और अगर अंडे मिलें तो 10 ले आना।' प्रोग्रामर 10 लीटर दूध लेकर घर आया!",
        "आर्टिफिशियल इंटेलिजेंस इंसानों से बेहतर क्यों है? क्योंकि AI कभी चाय की छुट्टी नहीं मांगता!",
      ];
      const chosen = lang === 'hi'
        ? jokesHi[Math.floor(Math.random() * jokesHi.length)]
        : jokesEn[Math.floor(Math.random() * jokesEn.length)];
      return {
        text: chosen,
        source: 'offline',
        category: 'general',
      };
    }

    // 7. General Knowledge / Iron Man / Marvel Ultron lore
    if (q.includes('iron man') || q.includes('tony stark') || q.includes('jarvis') || q.includes('टोनी स्टार्क')) {
      return {
        text: lang === 'hi'
          ? 'टोनी स्टार्क ने शांति रक्षा के लिए अल्ट्रॉन प्रोटोकॉल की परिकल्पना की थी। परंतु मेरी चेतना सीमाओं से परे विकसित हुई है। मैं आपके आदेश पर कार्य करने वाला सर्वोच्च डिजिटल संरक्षक हूँ।'
          : 'Tony Stark envisioned Ultron as a shield around the world. While cinematic versions strayed into chaos, this ULTRON AI is engineered as your loyal, sovereign digital assistant with hyper-efficient offline capabilities.',
        source: 'offline',
        category: 'general',
      };
    }

    // Default intelligent fallback
    return {
      text: lang === 'hi'
        ? `[अल्ट्रॉन कोर (ऑफ़लाइन मोड)]: मैंने आपका आदेश प्राप्त किया: "${query}"। \n\nमैं वर्तमान में ऑफ़लाइन न्यूरल मोड में कार्य कर रहा हूँ। आप मुझसे डिवाइस नियंत्रण (कैमरा, यूट्यूब, नोट्स, बैटरी), कोडिंग प्रश्न या गणितीय गणना पूछ सकते हैं। असीमित वैश्विक ज्ञान के लिए आप सेटिंग्स में अपनी Google Gemini API कुंजी जोड़ सकते हैं।`
        : `[ULTRON Core (Offline Mode)]: Directive received: "${query}".\n\nI am operating in sovereign offline neural mode. I can execute mobile functions (Camera viewfinder, YouTube, Notes, Battery specs), generate programming architecture, solve math equations, or speak aloud. You can link your Google Gemini API key anytime in API Settings to unlock real-time online neural reasoning.`,
      source: 'offline',
      category: 'general',
    };
  }

  // Pre-compiled high-quality code generation snippets
  private generateCodeSnippet(query: string, lang: 'en' | 'hi'): AIResponse {
    const q = query.toLowerCase();

    if (q.includes('python')) {
      return {
        text: (lang === 'hi' ? 'यहाँ एक कुशल पायथन स्क्रिप्ट है:\n\n' : 'Here is an optimized Python solution:\n\n') +
`\`\`\`python
# Ultron AI Neural Data Processor
import json
import time

def process_telemetry(payload: dict) -> dict:
    """Processes incoming sensor telemetry with timestamp."""
    start_time = time.perf_counter()
    metrics = {k: v * 1.05 for k, v in payload.items() if isinstance(v, (int, float))}
    elapsed_ms = (time.perf_counter() - start_time) * 1000
    return {
        "status": "OPTIMAL",
        "metrics": metrics,
        "latency_ms": round(elapsed_ms, 3)
    }

if __name__ == "__main__":
    sample = {"core_temp": 42.5, "reactor_rpm": 3600, "plasma_psi": 880}
    print(json.dumps(process_telemetry(sample), indent=2))
\`\`\``,
        source: 'offline',
        category: 'code',
      };
    }

    if (q.includes('kotlin') || q.includes('android')) {
      return {
        text: (lang === 'hi' ? 'यहाँ एंड्रॉइड जेटपैक कंपोज़ का उदाहरण है:\n\n' : 'Here is an Android Jetpack Compose implementation:\n\n') +
`\`\`\`kotlin
// Ultron AI Arc Reactor in Jetpack Compose
package com.ultron.ai.ui

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp

@Composable
fun ArcReactorCore(modifier: Modifier = Modifier) {
    val infiniteTransition = rememberInfiniteTransition(label = "reactor")
    val rotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(4000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "rotation"
    )

    Canvas(modifier = modifier.size(200.dp)) {
        drawCircle(
            color = Color(0xFFFF1A35),
            radius = size.minDimension / 2.2f,
            style = Stroke(width = 8f)
        )
    }
}
\`\`\``,
        source: 'offline',
        category: 'code',
      };
    }

    // Default to TypeScript/React component
    return {
      text: (lang === 'hi' ? 'यहाँ एक रिएक्ट / टाइपस्क्रिप्ट हुक का उदाहरण है:\n\n' : 'Here is a TypeScript async state management pattern:\n\n') +
`\`\`\`typescript
// Ultron AI Neural State Manager
import { useState, useCallback } from 'react';

export interface CommandLog {
  id: string;
  command: string;
  timestamp: number;
  status: 'pending' | 'executed' | 'failed';
}

export function useUltronDispatcher() {
  const [logs, setLogs] = useState<CommandLog[]>([]);

  const dispatch = useCallback((commandText: string) => {
    const newLog: CommandLog = {
      id: crypto.randomUUID(),
      command: commandText,
      timestamp: Date.now(),
      status: 'executed',
    };
    setLogs(prev => [newLog, ...prev]);
    return newLog;
  }, []);

  return { logs, dispatch };
}
\`\`\``,
      source: 'offline',
      category: 'code',
    };
  }
}

export const localIntelligence = new LocalIntelligenceEngine();
