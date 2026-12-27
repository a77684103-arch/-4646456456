import { Camera, RefreshCw, Settings, Timer, Zap, ZapOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { GalleryPhoto } from '../../types';
import { playShutterSound } from '../../utils/audioSynth';
import { GalleryPhotoArt } from '../Artwork';

interface CameraAppProps {
  latestPhoto: GalleryPhoto;
  onCapturePhoto: (photo: GalleryPhoto) => void;
  onOpenGallery: () => void;
}

const MODES = ['Ночь', 'Портрет', 'Камера', 'Видео', 'Панорама'] as const;

export function CameraApp({ latestPhoto, onCapturePhoto, onOpenGallery }: CameraAppProps) {
  const [mode, setMode] = useState<(typeof MODES)[number]>('Камера');
  const [zoom, setZoom] = useState<'0.5x' | '1x' | '2x'>('1x');
  const [flashOn, setFlashOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasLiveCamera, setHasLiveCamera] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [capturedToast, setCapturedToast] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let active = true;
    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasLiveCamera(true);
        }
      } catch {
        setHasLiveCamera(false);
      }
    };
    void startCamera();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [facingMode]);

  const handleShutter = () => {
    playShutterSound();
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 180);

    let dataUrl: string | undefined;
    if (hasLiveCamera && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      }
    }

    onCapturePhoto({
      id: `cam_${Date.now()}`,
      title: `Снимок ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      group: 'Сегодня • 27 декабря',
      location: mode === 'Портрет' ? 'Портрет' : 'Камера Pixel',
      artKey: mode === 'Ночь' ? 'river' : mode === 'Портрет' ? 'portrait' : 'park',
      dataUrl,
      category: 'Фото',
    });

    setCapturedToast(true);
    window.setTimeout(() => setCapturedToast(false), 1500);
  };

  const scaleVal = zoom === '2x' ? 1.35 : zoom === '0.5x' ? 0.92 : 1;

  return (
    <div className="relative h-full w-full flex flex-col bg-[#110d0b] text-white pt-10 pb-8">
      {/* Top toolbar */}
      <div className="px-6 py-3 flex items-center justify-between text-white/85">
        <button
          onClick={() => setFlashOn((v) => !v)}
          aria-label="Toggle flash"
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
        >
          {flashOn ? <Zap className="w-4 h-4 text-[#ffd4a3]" /> : <ZapOff className="w-4 h-4" />}
        </button>
        <button aria-label="Timer" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer">
          <Timer className="w-4 h-4" />
        </button>
        <button
          onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
          aria-label="Switch lens"
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
        >
          <Camera className="w-4 h-4" />
        </button>
        <button aria-label="Camera settings" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer">
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Viewfinder */}
      <div className="relative flex-1 mx-0 rounded-[28px] overflow-hidden bg-[#2b211e]">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ transform: `scale(${scaleVal}) ${facingMode === 'user' ? 'scaleX(-1)' : ''}` }}
          className={`w-full h-full object-cover transition-transform duration-300 ${hasLiveCamera ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
        />

        {/* Scenic autumn park fallback matching Phone 4 in reference image 8 */}
        {!hasLiveCamera && (
          <div
            style={{ transform: `scale(${scaleVal})` }}
            className={`w-full h-full transition-transform duration-300 ${mode === 'Ночь' ? 'brightness-75 contrast-125' : mode === 'Портрет' ? 'saturate-110' : ''}`}
          >
            <GalleryPhotoArt
              photo={{
                id: 'vf',
                title: 'Autumn park',
                group: 'Сегодня • 27 декабря',
                location: '',
                artKey: 'park',
                category: 'Фото',
              }}
              className="w-full h-full"
            />
          </div>
        )}

        {/* Shutter Flash Overlay */}
        {shutterFlash && <div className="absolute inset-0 bg-white/85 pointer-events-none" />}

        {capturedToast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md text-[11.5px] font-medium animate-pop-in">
            Сохранено в Галерею
          </div>
        )}

        {/* Zoom Pills */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 rounded-full bg-black/45 backdrop-blur-md">
          {(['1x', '2x', '0.5x'] as const).map((z) => (
            <button
              key={z}
              onClick={() => setZoom(z)}
              className={`w-9 h-7 rounded-full text-[11px] font-semibold font-mono-num transition cursor-pointer ${
                zoom === z ? 'bg-[#f6c7b2] text-[#2b211e]' : 'text-white/85 hover:bg-white/10'
              }`}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      {/* Mode switcher */}
      <div className="flex items-center justify-center gap-3 py-4 overflow-x-auto no-scrollbar px-3">
        {MODES.map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-3 py-1 rounded-full text-[12px] font-medium whitespace-nowrap transition cursor-pointer ${
              mode === m ? 'bg-[#f6c7b2] text-[#2b211e]' : 'text-white/75 hover:text-white'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Shutter Controls */}
      <div className="px-8 pb-3 flex items-center justify-between">
        <button
          onClick={onOpenGallery}
          aria-label="Open gallery"
          className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/40 cursor-pointer active:scale-90 transition"
        >
          <GalleryPhotoArt photo={latestPhoto} className="w-full h-full" />
        </button>

        <button
          onClick={handleShutter}
          aria-label="Take photo"
          className="w-[70px] h-[70px] rounded-full border-[4px] border-white p-1 flex items-center justify-center active:scale-90 transition cursor-pointer"
        >
          <span className="w-full h-full rounded-full bg-[#c86d51]" />
        </button>

        <button
          onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
          aria-label="Flip camera"
          className="w-12 h-12 rounded-full bg-white/12 flex items-center justify-center hover:bg-white/20 active:rotate-180 transition duration-300 cursor-pointer"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
