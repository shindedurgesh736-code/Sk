import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Server-side Gemini API proxy middleware
      {
        name: 'gemini-api-server',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            // Serve real APK download directly
            if (req.url === '/ULTRON_AI_Assistant_v1.0.0.apk' || req.url === '/api/download-apk') {
              const apkFile = path.resolve(__dirname, 'public/ULTRON_AI_Assistant_v1.0.0.apk');
              if (fs.existsSync(apkFile)) {
                const stat = fs.statSync(apkFile);
                res.writeHead(200, {
                  'Content-Type': 'application/vnd.android.package-archive',
                  'Content-Length': stat.size,
                  'Content-Disposition': 'attachment; filename="ULTRON_AI_Assistant_v1.0.0.apk"',
                  'Cache-Control': 'no-cache',
                });
                fs.createReadStream(apkFile).pipe(res);
                return;
              }
            }

            if (!req.url?.startsWith('/api/gemini/')) {
              return next();
            }

            // Read JSON body
            let body = '';
            req.on('data', chunk => { body += chunk; });
            req.on('end', async () => {
              try {
                const data = body ? JSON.parse(body) : {};
                const customKey = (req.headers['x-gemini-key'] as string) || data.apiKey;
                const apiKey = customKey || process.env.GEMINI_API_KEY;

                if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
                  res.statusCode = 400;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({
                    success: false,
                    error: 'KEY_NOT_FOUND',
                    message: 'Gemini API key is not connected. The application will operate in local offline Ultron Core mode.'
                  }));
                  return;
                }

                const { GoogleGenAI } = await import('@google/genai');
                const ai = new GoogleGenAI({
                  apiKey,
                  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
                });

                if (req.url === '/api/gemini/test') {
                  const model = data.model || 'gemini-helium';
                  const startTime = Date.now();
                  const interaction = await ai.interactions.create({
                    model,
                    input: 'Ultron neural link test. Respond in 5 words confirming connection.',
                    store: false,
                  });
                  const latencyMs = Date.now() - startTime;
                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({
                    success: true,
                    status: 'CONNECTED',
                    model,
                    latencyMs,
                    sampleResponse: interaction.output_text,
                  }));
                  return;
                }

                if (req.url === '/api/gemini/generate') {
                  const model = data.model || 'gemini-helium';
                  const prompt = data.prompt || '';
                  const systemInstruction = data.systemInstruction ||
                    'You are ULTRON, a personal AI assistant. You speak with commanding intelligence, futuristic authority, and helpfulness. Support English and Hindi fluently. Format code clearly.';

                  const interaction = await ai.interactions.create({
                    model,
                    input: prompt,
                    system_instruction: systemInstruction,
                    store: false,
                  });

                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({
                    success: true,
                    text: interaction.output_text || 'Acknowledged.',
                    model,
                    source: 'gemini',
                  }));
                  return;
                }

                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'Endpoint not found' }));
              } catch (err: any) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({
                  success: false,
                  error: 'GEMINI_EXECUTION_ERROR',
                  message: err.message || 'Gemini processing failed',
                }));
              }
            });
          });
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
