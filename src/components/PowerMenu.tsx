import { Lock, Power, RotateCcw, X } from 'lucide-react';
import { playHapticTick } from '../utils/audioSynth';

interface PowerMenuProps {
  visible: boolean;
  onPowerOff: () => void;
  onRestart: () => void;
  onLock: () => void;
  onClose: () => void;
}

export function PowerMenu({
  visible,
  onPowerOff,
  onRestart,
  onLock,
  onClose,
}: PowerMenuProps) {
  if (!visible) return null;

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-[58] bg-[#140f0e]/68 backdrop-blur-2xl flex flex-col items-center justify-center px-7 animate-pop-in select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[270px] flex flex-col items-center gap-4"
      >
        <p className="font-display text-[13px] font-medium text-white/70 tracking-wide mb-1">
          Меню питания
        </p>

        {/* Main 2-button Power Off & Restart row */}
        <div className="w-full grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => {
              playHapticTick();
              onPowerOff();
            }}
            className="h-[116px] rounded-[28px] bg-[#b93c30]/92 active:scale-[0.94] transition-transform flex flex-col items-center justify-center gap-2.5 text-white shadow-xl"
          >
            <span className="w-12 h-12 rounded-full bg-white/18 flex items-center justify-center">
              <Power className="w-6 h-6" />
            </span>
            <span className="text-[13.5px] font-semibold">Выключить</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playHapticTick();
              onRestart();
            }}
            className="h-[116px] rounded-[28px] bg-[#e9c8b4] active:scale-[0.94] transition-transform flex flex-col items-center justify-center gap-2.5 text-[#2b211e] shadow-xl"
          >
            <span className="w-12 h-12 rounded-full bg-black/10 flex items-center justify-center">
              <RotateCcw className="w-5 h-5" />
            </span>
            <span className="text-[13.5px] font-semibold">Перезагрузить</span>
          </button>
        </div>

        {/* Secondary Lock action */}
        <button
          type="button"
          onClick={() => {
            playHapticTick();
            onLock();
          }}
          className="w-full h-12 rounded-full bg-white/14 active:bg-white/25 text-white text-[13.5px] font-medium flex items-center justify-center gap-2 transition"
        >
          <Lock className="w-4 h-4" />
          <span>Заблокировать экран</span>
        </button>

        {/* Cancel */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Отмена"
          className="mt-2 w-11 h-11 rounded-full bg-white/10 active:bg-white/25 text-white/80 flex items-center justify-center transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

interface PowerTransitionProps {
  mode: 'shutting_down' | 'restarting' | 'booting' | 'off';
  onBootTrigger: () => void;
}

export function PowerTransitionOverlay({ mode, onBootTrigger }: PowerTransitionProps) {
  if (mode === 'off') {
    return (
      <div className="absolute inset-0 z-[70] bg-black flex flex-col items-center justify-center text-white/25 select-none">
        <button
          type="button"
          onClick={onBootTrigger}
          className="px-4 py-2 rounded-full text-[11px] text-white/30 active:text-white/75 transition"
        >
          Зажмите или нажмите питание, чтобы включить
        </button>
      </div>
    );
  }

  if (mode === 'shutting_down' || mode === 'restarting') {
    return (
      <div className="absolute inset-0 z-[70] bg-[#120e0d] text-[#f6e8df] flex flex-col items-center justify-center gap-4 select-none animate-pop-in">
        <div className="w-10 h-10 rounded-full border-[3px] border-white/15 border-t-[#e59376] animate-spin" />
        <p className="font-display text-[16px] font-medium tracking-tight">
          {mode === 'shutting_down' ? 'Выключение...' : 'Перезагрузка...'}
        </p>
      </div>
    );
  }

  // Authentic Booting Screen
  return (
    <div className="absolute inset-0 z-[70] bg-black text-white flex flex-col items-center justify-between py-20 px-8 select-none animate-pop-in">
      <div />
      <div className="flex flex-col items-center gap-4">
        <span className="font-display text-[26px] font-bold tracking-[0.28em] text-white/95">
          SAMSUNG
        </span>
        <span className="text-[12px] tracking-[0.18em] text-[#e59376]/90 uppercase">
          Galaxy Tab 7"
        </span>
        <div className="mt-4 w-32 h-1 rounded-full bg-white/15 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-[#e59376] animate-pulse" />
        </div>
      </div>
      <div className="flex flex-col items-center gap-1 opacity-75">
        <span className="text-[10.5px] tracking-[0.2em] uppercase text-white/70">
          Powered by Android · Material You
        </span>
      </div>
    </div>
  );
}
