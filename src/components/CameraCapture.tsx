'use client';

import { useRef, useState, useCallback, useEffect } from 'react';

interface CameraCaptureProps {
  onCapture: (imageData: string, mimeType: string) => void;
  onCancel: () => void;
}

export default function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [cameraAvailable, setCameraAvailable] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraAvailable(true);
      setCameraError(null);
    } catch {
      setCameraAvailable(false);
      setCameraError('Camera not available. Please upload a photo instead.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    startCamera();
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setPreview(dataUrl);
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  const confirmCapture = () => {
    if (!preview) return;

    // Extract base64 and mime type
    const matches = preview.match(/^data:(.+);base64,(.+)$/);
    if (matches) {
      onCapture(matches[2], matches[1]);
    }
  };

  const retake = () => {
    setPreview(null);
    startCamera();
  };

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Camera or Preview */}
      <div className="camera-container">
        {preview ? (
          <img src={preview} alt="Meal preview" className="camera-preview" />
        ) : cameraAvailable ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-video"
            />
            <div className="camera-overlay">
              <div className="camera-guide" />
              <div className="camera-actions">
                <button className="btn btn-ghost" onClick={onCancel}>
                  Cancel
                </button>
                <button className="camera-capture-btn" onClick={capturePhoto} aria-label="Take photo" />
                <button
                  className="btn btn-ghost"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📁
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="file-upload-area" onClick={() => fileInputRef.current?.click()}>
            <div className="file-upload-icon">📷</div>
            <div className="file-upload-text">
              {cameraError || 'Tap to upload a meal photo'}
            </div>
            <div className="file-upload-hint">JPG, PNG up to 10MB</div>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileUpload}
      />

      {/* Action buttons when preview is shown */}
      {preview && (
        <div className="flex gap-3 animate-slide-up">
          <button className="btn btn-secondary w-full" onClick={retake}>
            ↩ Retake
          </button>
          <button className="btn btn-primary w-full" onClick={confirmCapture}>
            ✨ Analyze Meal
          </button>
        </div>
      )}
    </div>
  );
}
