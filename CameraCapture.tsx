/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from "react";
import { Camera, RefreshCw, X, AlertTriangle, Image as ImageIcon } from "lucide-react";

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [currentCameraIndex, setCurrentCameraIndex] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    startCamera();
    detectDevices();

    return () => {
      stopCamera();
    };
  }, [currentCameraIndex]);

  const detectDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter((d) => d.kind === "videoinput");
      setCameras(videoDevices);
    } catch {
      // Non-blocking device enumeration error
    }
  };

  const startCamera = async () => {
    setLoading(true);
    setError(null);
    stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "environment" // Prefer rear camera
        }
      };

      // If we have specific enumerated camera selected
      if (cameras.length > 0 && cameras[currentCameraIndex]) {
        constraints.video = {
          deviceId: { exact: cameras[currentCameraIndex].deviceId }
        };
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setLoading(false);
    } catch (err: any) {
      console.error("Camera Access Error:", err);
      // Give a helpful, reassuring guidance when running inside a sandboxed preview iframe
      setError(
        "无法启动摄像头。这可能是因为您当前的浏览器标签处于预览沙箱限制中，或者摄像头被其他程序占用。您可以【在独立新窗口打开应用】或使用【相册/文件上传】和【一键导入样例错题】。"
      );
      setLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const switchCamera = () => {
    if (cameras.length > 1) {
      setCurrentCameraIndex((prev) => (prev + 1) % cameras.length);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        // Set canvas to actual video stream aspect size
        canvas.width = video.videoWidth || 645;
        canvas.height = video.videoHeight || 480;

        // Draw current video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert to high-quality jpeg base64
        const base64 = canvas.toDataURL("image/jpeg", 0.9);
        onCapture(base64);
        stopCamera();
      }
    }
  };

  return (
    <div className="fixed inset-0 min-h-screen bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-between p-4 md:p-6 text-white text-sans">
      {/* Upper header action area */}
      <div className="w-full max-w-2xl flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-emerald-400" />
          <span className="font-medium tracking-tight text-sm md:text-base">拍摄错题进行智能识别</span>
        </div>
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="p-2 cursor-pointer hover:bg-white/10 rounded-full transition-colors"
          title="关闭"
        >
          <X className="w-6 h-6 text-gray-300" />
        </button>
      </div>

      {/* Main visual viewfinder */}
      <div className="w-full max-w-2xl flex-1 flex items-center justify-center my-4 relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/40">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 text-xs">正在激活摄像头镜头...</p>
          </div>
        )}

        {error ? (
          <div className="p-6 md:p-8 max-w-md text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center animate-pulse">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <p className="text-sm text-gray-200 leading-relaxed font-sans">{error}</p>
            <div className="flex gap-3 justify-center mt-2 w-full">
              <button
                onClick={startCamera}
                className="px-4 py-2 text-xs bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> 重新加载
              </button>
              <button
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="px-4 py-2 text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5" /> 使用相册导入
              </button>
            </div>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover max-h-[60vh] max-w-full rounded-2xl"
          />
        )}

        {/* Framing HUD grid border for paper guidelines */}
        {!loading && !error && (
          <div className="absolute inset-6 pointer-events-none border-2 border-dashed border-emerald-500/30 rounded-lg flex items-center justify-center">
            <div className="text-[10px] text-emerald-400/60 bg-black/60 px-2 py-1 rounded font-mono tracking-widest uppercase">
              请将错题置于框内
            </div>
          </div>
        )}
      </div>

      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera bottom shoot action triggers */}
      <div className="w-full max-w-2xl flex items-center justify-center gap-6 pb-6 pt-2">
        {cameras.length > 1 && !error && (
          <button
            onClick={switchCamera}
            className="p-3.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 border border-white/10 rounded-full text-white cursor-pointer transition-all"
            title="切换镜头"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        )}

        <button
          onClick={handleCapture}
          disabled={loading || !!error}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all bg-emerald-500 hover:bg-emerald-400 active:scale-90 border-4 border-white ${
            loading || !!error ? "opacity-30 cursor-not-allowed uppercase" : "cursor-pointer"
          }`}
          title="拍照并识别"
        >
          <div className="w-6 h-6 bg-white rounded-full"></div>
        </button>

        <div className="w-12 h-12"></div> {/* symmetry balancer */}
      </div>
    </div>
  );
}
