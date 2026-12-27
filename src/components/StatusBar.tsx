import { BatteryMedium, BellOff, WifiOff } from 'lucide-react';
import { useRef } from 'react';
import type { SystemSettings } from '../types';

interface StatusBarProps {
  timeLabel: string;
  lightContent?: boolean;
  settings: SystemSettings;
  onOpenShade: () => void;
}

export function StatusBar({ timeLabel, lightContent, settings, onOpenShade }: StatusBarProps) {
  const startY = useRef<number | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    startY.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (startY.current !== null && Math.abs(e.clientY - startY.current) >= 0) {
      onOpenShade();
    }
    startY.current = null;
  };

  const textColor = lightContent
    ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]'
    : 'text-[var(--os-ink)]';

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Open notification shade"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onOpenShade();
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startY.current = null;
      }}
      className={`absolute top-0 left-0 right-0 z-40 h-8 px-4 flex items-center justify-between select-none touch-none cursor-pointer ${textColor} transition-colors duration-200`}
    >
      {/* Left time + subtle status icons (no punch-hole — camera sits on the 7" top bezel) */}
      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold tracking-tight font-mono-num">
        <span>{timeLabel}</span>
        {settings.dnd && <BellOff className="w-3 h-3 opacity-85" />}
        {!settings.wifi && <WifiOff className="w-3 h-3 opacity-85" />}
      </div>

      {/* Right signal + Wi-Fi + battery */}
      <div className="flex items-center gap-2 text-[11px] font-semibold">
        {settings.wifi && (
          <svg viewBox="0 0 18 14" className="w-3.5 h-3 fill-current" aria-hidden="true">
            <path d="M9 13.2a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4Zm-4.2-4a6.2 6.2 0 0 1 8.4 0l1.4-1.4a8.2 8.2 0 0 0-11.2 0l1.4 1.4Zm-3-3a10.4 10.4 0 0 1 14.4 0l1.4-1.4a12.4 12.4 0 0 0-17.2 0L1.8 6.2Z" />
          </svg>
        )}
        <span className="tracking-tight text-[10.5px]">5G</span>
        <div className="flex items-center gap-1 font-mono-num" title="84%">
          <BatteryMedium className="w-4 h-4 fill-current opacity-95" />
          <span className="text-[10.5px]">84%</span>
        </div>
      </div>
    </div>
  );
}
