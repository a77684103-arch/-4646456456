import { Bell, BellOff, Volume2, VolumeX } from 'lucide-react';

interface VolumeHudProps {
  visible: boolean;
  volume: number;
  dnd: boolean;
  onChangeVolume: (val: number) => void;
  onToggleDnd: () => void;
}

export function VolumeHud({
  visible,
  volume,
  dnd,
  onChangeVolume,
  onToggleDnd,
}: VolumeHudProps) {
  if (!visible) return null;

  return (
    <div className="absolute right-3 top-[132px] z-[58] flex flex-col items-center gap-2 p-2 rounded-full bg-[var(--os-surface)]/92 backdrop-blur-xl border border-[var(--os-surface-border)] shadow-xl animate-pop-in">
      <button
        type="button"
        onClick={onToggleDnd}
        aria-label="Toggle mute mode"
        className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
          dnd
            ? 'bg-[var(--os-accent-deep)] text-white'
            : 'bg-[var(--os-surface-container)] text-[var(--os-ink)]'
        }`}
      >
        {dnd ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
      </button>

      {/* Vertical Material You Volume Track */}
      <div className="relative w-9 h-32 rounded-full bg-[var(--os-surface-container)] overflow-hidden flex items-end justify-center">
        <div
          className="w-full bg-[var(--os-accent)] rounded-full transition-[height] duration-150"
          style={{ height: `${Math.max(4, volume)}%` }}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => onChangeVolume(Number(e.target.value))}
          aria-label="Media volume"
          className="absolute inset-0 opacity-0 cursor-pointer [writing-mode:vertical-lr] [direction:rtl]"
        />
        <div className="pointer-events-none absolute bottom-2.5 flex items-center justify-center text-[var(--os-ink)] mix-blend-difference opacity-80">
          {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </div>
      </div>

      <span className="text-[10px] font-mono-num font-semibold text-[var(--os-ink-muted)] pb-0.5">
        {volume}
      </span>
    </div>
  );
}
