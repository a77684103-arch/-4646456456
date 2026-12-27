import {
  BellOff,
  Camera,
  CloudSun,
  Delete,
  Flashlight,
  Lock,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { NotificationItem, SystemSettings } from '../types';
import { playDialTone, playHapticTick } from '../utils/audioSynth';
import { APP_MAP } from './appMeta';
import { WallpaperArt } from './Artwork';

const REQUIRED_PIN = '1488';

interface LockScreenProps {
  mode: 'lock' | 'pin';
  timeLabel: string;
  settings: SystemSettings;
  notifications: NotificationItem[];
  onOpenPin: () => void;
  onBackToLock: () => void;
  onUnlock: () => void;
  onOpenCamera: () => void;
  onToggleFlashlight: () => void;
}

const PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function LockScreen({
  mode,
  timeLabel,
  settings,
  notifications,
  onOpenPin,
  onBackToLock,
  onUnlock,
  onOpenCamera,
  onToggleFlashlight,
}: LockScreenProps) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const startYRef = useRef<number | null>(null);

  const [hh, mm] = timeLabel.split(':');

  // PIN Password Entry Menu
  if (mode === 'pin') {
    const handleDigit = (digit: string) => {
      if (pin.length >= 4) return;
      playDialTone(digit);
      playHapticTick();
      setPinError(false);
      const next = pin + digit;
      setPin(next);

      if (next.length === 4) {
        if (next === REQUIRED_PIN) {
          window.setTimeout(() => {
            setPin('');
            setPinError(false);
            onUnlock();
          }, 120);
        } else {
          window.setTimeout(() => {
            setPinError(true);
            setPin('');
          }, 180);
        }
      }
    };

    const handleBackspace = () => {
      playHapticTick();
      setPinError(false);
      setPin((p) => p.slice(0, -1));
    };

    const handleSubmit = () => {
      if (pin === REQUIRED_PIN) {
        setPin('');
        setPinError(false);
        onUnlock();
      } else {
        setPinError(true);
        setPin('');
      }
    };

    return (
      <div className="absolute inset-0 z-[53] overflow-hidden select-none animate-sheet-up">
        <div className="absolute inset-0">
          <WallpaperArt id={settings.wallpaper} dark={settings.darkMode} />
          <div className="absolute inset-0 bg-[#1a1412]/72 backdrop-blur-2xl" />
        </div>

        <div className="relative z-10 h-full flex flex-col items-center justify-between pt-12 pb-6 px-7 text-[#fff4ec]">
          <div className="flex flex-col items-center text-center">
            <div className="w-10 h-10 rounded-full bg-white/12 flex items-center justify-center mb-3">
              <Lock className="w-4 h-4 text-[#f6c7b2]" />
            </div>
            <h2 className="font-display text-[19px] font-semibold tracking-tight">
              Введите PIN-код
            </h2>
            <p
              className={`text-[12px] mt-1 min-h-[18px] transition-colors ${
                pinError ? 'text-[#ff9c8a] font-medium' : 'text-white/65'
              }`}
            >
              {pinError ? 'Неверный пароль. Попробуйте снова' : '4 цифры для разблокировки'}
            </p>

            {/* 4 PIN Dot Indicators */}
            <div
              className={`flex items-center gap-4 mt-4 ${pinError ? 'animate-pin-shake' : ''}`}
            >
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < pin.length;
                return (
                  <span
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                      filled
                        ? 'bg-[#f6c7b2] scale-110 shadow-[0_0_12px_rgba(246,199,178,0.65)]'
                        : pinError
                          ? 'border-2 border-[#ff9c8a]'
                          : 'border-2 border-white/45'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Material You Circular Keypad */}
          <div className="w-full max-w-[270px] grid grid-cols-3 gap-3 my-auto">
            {PIN_KEYS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="h-[58px] rounded-full bg-white/12 active:bg-[#f6c7b2] active:text-[#2b211e] text-[24px] font-display font-medium font-mono-num flex items-center justify-center transition-colors duration-100"
              >
                {d}
              </button>
            ))}

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Удалить цифру"
              className="h-[58px] rounded-full bg-white/8 active:bg-white/25 flex items-center justify-center transition-colors"
            >
              <Delete className="w-5 h-5 text-white/85" />
            </button>

            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-[58px] rounded-full bg-white/12 active:bg-[#f6c7b2] active:text-[#2b211e] text-[24px] font-display font-medium font-mono-num flex items-center justify-center transition-colors duration-100"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              className="h-[58px] rounded-full bg-[#c86d51] active:bg-[#f6c7b2] active:text-[#2b211e] text-white text-[14px] font-semibold flex items-center justify-center transition-colors"
            >
              OK
            </button>
          </div>

          {/* Bottom Back to Lock Screen */}
          <button
            type="button"
            onClick={() => {
              setPin('');
              setPinError(false);
              onBackToLock();
            }}
            className="text-[12.5px] font-medium text-white/75 active:text-white py-1 px-4"
          >
            Назад к экрану блокировки
          </button>
        </div>
      </div>
    );
  }

  // Main Lock Screen with live vertical drag-to-open PIN menu
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    startYRef.current = e.clientY;
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startYRef.current === null) return;
    const diff = e.clientY - startYRef.current;
    if (diff < 0) setDragY(diff);
    else setDragY(diff * 0.12);
  };

  const handlePointerUp = () => {
    if (dragY < -75) {
      playHapticTick();
      onOpenPin();
    }
    setDragY(0);
    setDragging(false);
    startYRef.current = null;
  };

  const progress = Math.min(1, Math.abs(Math.min(0, dragY)) / 220);

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="absolute inset-0 z-[52] overflow-hidden select-none touch-none"
      style={{
        opacity: 1 - progress * 0.75,
        transform: `translateY(${dragY * 0.38}px) scale(${1 - progress * 0.03})`,
        transition: dragging
          ? 'none'
          : 'transform 320ms cubic-bezier(0.2, 0.9, 0.25, 1.05), opacity 240ms ease',
      }}
    >
      <div className="absolute inset-0">
        <WallpaperArt id={settings.wallpaper} dark={settings.darkMode} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/32 via-black/14 to-black/50" />
      </div>

      <div className="relative z-10 h-full flex flex-col justify-between pt-12 pb-6 px-6 text-white">
        <div className="flex flex-col items-center text-center mt-1">
          <button
            type="button"
            onClick={onOpenPin}
            aria-label="Ввести пароль"
            className="mb-2.5 w-9 h-9 rounded-full bg-white/15 flex items-center justify-center active:scale-90 transition"
          >
            <Lock className="w-4 h-4" />
          </button>
          <p className="text-[14px] font-medium tracking-tight drop-shadow-sm">
            Sunday, Dec 27
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-[12.5px] text-white/90">
            <CloudSun className="w-3.5 h-3.5 text-[#ffe29b]" />
            <span>12° · Mostly cloudy</span>
            {settings.dnd && <BellOff className="w-3 h-3 ml-1 opacity-85" />}
          </div>
        </div>

        {/* Stacked Pixel Material You Clock */}
        <div
          className="flex flex-col items-center justify-center my-auto"
          style={{ transform: `translateY(${dragY * 0.14}px)` }}
        >
          <div className="font-display text-[104px] font-medium leading-[0.84] tracking-[-0.04em] text-[#ffece0] drop-shadow-[0_10px_28px_rgba(32,20,16,0.32)] font-mono-num">
            <div>{hh}</div>
            <div className="text-[#f4c7b2]">{mm}</div>
          </div>
        </div>

        {/* Notification Preview Cards */}
        <div className="space-y-2 mb-4">
          {notifications.slice(0, 2).map((n) => (
            <div
              key={n.id}
              onClick={onOpenPin}
              className="w-full rounded-[22px] px-3.5 py-2.5 bg-white/18 backdrop-blur-xl border border-white/15 flex items-center gap-3 active:scale-[0.98] transition"
            >
              <span className="w-8 h-8 rounded-full bg-[#fde4d6]/90 text-[#4f382d] flex items-center justify-center shrink-0">
                {APP_MAP[n.appId].icon('w-4 h-4')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold truncate">{n.title}</span>
                  <span className="text-[10px] text-white/75 font-mono-num">{n.time}</span>
                </div>
                <p className="text-[11.5px] text-white/85 truncate">{n.body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Shortcuts & Unlock Button */}
        <div className="flex items-end justify-between px-1">
          <button
            type="button"
            onClick={() => {
              playHapticTick();
              onToggleFlashlight();
            }}
            aria-label="Toggle flashlight"
            className={`w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-md transition active:scale-90 ${
              settings.flashlight
                ? 'bg-[#ffe9d6] text-[#2b211e]'
                : 'bg-black/35 text-white border border-white/15'
            }`}
          >
            <Flashlight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playHapticTick();
              onOpenPin();
            }}
            aria-label="Открыть ввод пароля"
            className="h-12 px-5 rounded-full flex items-center justify-center gap-2 backdrop-blur-md border border-white/30 bg-black/35 text-white text-[13px] font-medium tracking-wide active:scale-95 transition"
          >
            <Lock className="w-4 h-4 stroke-[2]" />
            <span>Ввести пароль</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playHapticTick();
              onOpenCamera();
            }}
            aria-label="Open camera"
            className="w-12 h-12 rounded-full bg-black/35 border border-white/15 text-white flex items-center justify-center backdrop-blur-md transition active:scale-90"
          >
            <Camera className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
