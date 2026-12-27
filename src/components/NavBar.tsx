import { ChevronLeft, Circle, Square } from 'lucide-react';
import { useRef } from 'react';

interface NavBarProps {
  mode: 'gesture' | 'buttons';
  lightContent?: boolean;
  onBack: () => void;
  onHome: () => void;
  onRecents: () => void;
}

export function NavBar({ mode, lightContent, onBack, onHome, onRecents }: NavBarProps) {
  const startY = useRef<number | null>(null);
  const barColor = lightContent ? 'bg-white/75' : 'bg-[var(--os-ink)]/45';
  const iconColor = lightContent ? 'text-white/85' : 'text-[var(--os-ink)]/75';

  if (mode === 'buttons') {
    return (
      <div className={`absolute bottom-0 left-0 right-0 z-40 h-10 px-10 flex items-center justify-between ${iconColor} bg-gradient-to-t from-black/5 to-transparent`}>
        <button
          onClick={onBack}
          aria-label="Back"
          className="w-10 h-8 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-90 transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={2.4} />
        </button>
        <button
          onClick={onHome}
          aria-label="Home"
          className="w-10 h-8 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-90 transition cursor-pointer"
        >
          <Circle className="w-3.5 h-3.5" strokeWidth={2.4} />
        </button>
        <button
          onClick={onRecents}
          aria-label="Recent apps"
          className="w-10 h-8 flex items-center justify-center rounded-full hover:bg-black/10 active:scale-90 transition cursor-pointer"
        >
          <Square className="w-3 h-3" strokeWidth={2.4} />
        </button>
      </div>
    );
  }

  return (
    <div
      className="absolute bottom-0 left-0 right-0 z-40 h-7 flex items-center justify-center select-none touch-none"
      onPointerDown={(e) => {
        startY.current = e.clientY;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerUp={(e) => {
        if (startY.current === null) return;
        const delta = startY.current - e.clientY;
        if (delta > 32) onRecents();
        else onHome();
        startY.current = null;
      }}
      onPointerCancel={() => {
        startY.current = null;
      }}
    >
      <button
        type="button"
        onDoubleClick={onRecents}
        title="Нажмите или потяните вверх"
        aria-label="Home gesture bar"
        className="w-40 h-7 flex items-center justify-center cursor-pointer group"
      >
        <span
          className={`block w-28 h-[4.5px] rounded-full ${barColor} group-hover:w-32 group-active:scale-95 transition-all duration-150`}
        />
      </button>
    </div>
  );
}
