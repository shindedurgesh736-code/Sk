/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Zap, X, Download, ShieldCheck } from 'lucide-react';
import { soundEffects } from '../services/soundEffects';

interface CameraViewfinderProps {
  onClose: () => void;
  onPhotoCaptured?: (dataUrl: string) => void;
}

export const CameraViewfinder: React.FC<CameraViewfinderProps> = ({ onClose, onPhotoCaptured }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasTorch, setHasTorch] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

  useEffect(() => {
    let activeStream: MediaStream | null = null;

    const startCamera = async () => {
      setError(null);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera hardware access is not supported in this browser.');
        }

        const constraints: MediaStreamConstraints = {
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        };

        const s = await navigator.mediaDevices.getUserMedia(constraints);
        activeStream = s;
        setStream(s);

        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }

        // Check if torch/flash is supported on track
        const videoTrack = s.getVideoTracks()[0];
        if (videoTrack) {
          const capabilities = (videoTrack.getCapabilities?.() as any) || {};
          setHasTorch(Boolean(capabilities.torch));
        }
      } catch (err: any) {
        setError(err.message || 'Unable to access camera. Check device permissions.');
      }
    };

    startCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode]);

  const toggleCameraFacing = () => {
    soundEffects.playClick();
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const toggleTorch = async () => {
    soundEffects.playClick();
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    if (track && hasTorch) {
      try {
        const next = !torchOn;
        await (track as any).applyConstraints({
          advanced: [{ torch: next }],
        });
        setTorchOn(next);
      } catch {
        // torch not supported on this device
      }
    }
  };

  const capturePhoto = () => {
    soundEffects.playCommandSuccess();
    setIsCapturing(true);

    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedPhoto(dataUrl);
        onPhotoCaptured?.(dataUrl);
      }
    }

    setTimeout(() => setIsCapturing(false), 300);
  };

  const downloadPhoto = () => {
    if (!capturedPhoto) return;
    soundEffects.playClick();
    const a = document.createElement('a');
    a.href = capturedPhoto;
    a.download = `ultron-scan-${Date.now()}.jpg`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-between p-4 sm:p-6 backdrop-blur-md">
      {/* Top HUD Bar */}
      <div className="w-full max-w-lg flex items-center justify-between text-xs font-mono text-red-400 bg-red-950/30 border border-red-900/50 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span className="tracking-wider uppercase font-semibold">OPTICAL SENSOR // ACTIVE</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/50 transition-colors"
          aria-label="Close Camera"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Viewfinder Frame */}
      <div className="relative w-full max-w-lg flex-1 my-3 rounded-2xl overflow-hidden border border-red-600/40 bg-black flex items-center justify-center shadow-[0_0_30px_rgba(255,26,53,0.25)]">
        {/* Flash animation */}
        {isCapturing && (
          <div className="absolute inset-0 bg-white z-30 transition-opacity duration-300 opacity-90" />
        )}

        {/* Video feed */}
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className={`w-full h-full object-cover ${capturedPhoto ? 'hidden' : 'block'}`}
        />

        {/* Captured Photo Preview */}
        {capturedPhoto && (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-black">
            <img
              src={capturedPhoto}
              alt="Ultron Scan Snapshot"
              className="max-h-full max-w-full object-contain"
            />
            <div className="absolute bottom-4 flex items-center gap-3 bg-black/80 px-4 py-2 rounded-xl border border-red-900">
              <button
                onClick={downloadPhoto}
                className="flex items-center gap-1.5 text-xs font-mono text-red-400 hover:text-white px-2 py-1"
              >
                <Download className="w-4 h-4" />
                <span>SAVE</span>
              </button>
              <button
                onClick={() => setCapturedPhoto(null)}
                className="flex items-center gap-1.5 text-xs font-mono text-slate-300 hover:text-white px-2 py-1"
              >
                <RefreshCw className="w-4 h-4" />
                <span>RETAKE</span>
              </button>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && !capturedPhoto && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-red-400 bg-red-950/40">
            <ShieldCheck className="w-12 h-12 mb-3 text-red-500 animate-pulse" />
            <p className="text-sm font-semibold mb-1">Camera Sensor Unavailable</p>
            <p className="text-xs text-slate-400 max-w-xs">{error}</p>
          </div>
        )}

        {/* Sci-Fi HUD Overlay (Corner Brackets & Reticle) */}
        {!capturedPhoto && (
          <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
            <div className="flex justify-between">
              <div className="w-6 h-6 border-t-2 border-l-2 border-red-500" />
              <div className="w-6 h-6 border-t-2 border-r-2 border-red-500" />
            </div>

            {/* Central Targeting Reticle */}
            <div className="self-center flex flex-col items-center justify-center text-red-500/60">
              <div className="w-20 h-20 rounded-full border border-dashed border-red-500/50 flex items-center justify-center animate-spin-slow">
                <div className="w-10 h-10 rounded-full border border-red-500/70" />
              </div>
              <span className="text-[10px] font-mono tracking-widest text-red-400 mt-2">TARGET LOCK</span>
            </div>

            <div className="flex justify-between">
              <div className="w-6 h-6 border-b-2 border-l-2 border-red-500" />
              <div className="w-6 h-6 border-b-2 border-r-2 border-red-500" />
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Bottom Controls Bar */}
      <div className="w-full max-w-lg flex items-center justify-around py-3 px-6 bg-red-950/20 border border-red-900/40 rounded-2xl">
        {/* Toggle Facing */}
        <button
          onClick={toggleCameraFacing}
          className="p-3 rounded-full text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-700 transition-colors"
          title="Switch Camera (Front/Back)"
          aria-label="Switch Camera"
        >
          <RefreshCw className="w-5 h-5" />
        </button>

        {/* Shutter / Capture Trigger */}
        <button
          onClick={capturePhoto}
          disabled={Boolean(capturedPhoto || error)}
          className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(255,26,53,0.7)] active:scale-95 transition-all disabled:opacity-50"
          aria-label="Capture Photo"
        >
          <div className="w-12 h-12 rounded-full border-2 border-white flex items-center justify-center">
            <Camera className="w-6 h-6 text-white" />
          </div>
        </button>

        {/* Flash / Torch */}
        <button
          onClick={toggleTorch}
          disabled={!hasTorch}
          className={`p-3 rounded-full transition-colors border ${
            torchOn
              ? 'bg-red-600 text-white border-red-400 shadow-[0_0_12px_#ff1a35]'
              : 'bg-slate-900/80 text-slate-400 border-slate-700 hover:text-white'
          } ${!hasTorch ? 'opacity-40 cursor-not-allowed' : ''}`}
          title={hasTorch ? 'Toggle Flashlight' : 'Torch unavailable'}
          aria-label="Toggle Flashlight"
        >
          <Zap className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
