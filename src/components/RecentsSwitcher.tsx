import { X } from 'lucide-react';
import type { AppId } from '../types';
import { APP_MAP } from './appMeta';

interface RecentsSwitcherProps {
  open: boolean;
  recentApps: AppId[];
  onSelectApp: (id: AppId) => void;
  onCloseApp: (id: AppId) => void;
  onCloseAll: () => void;
  onDismiss: () => void;
}

export function RecentsSwitcher({
  open,
  recentApps,
  onSelectApp,
  onCloseApp,
  onCloseAll,
  onDismiss,
}: RecentsSwitcherProps) {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-between pt-16 pb-12 bg-[var(--os-desk)]/65 backdrop-blur-xl animate-pop-in">
      <div className="px-6 flex items-center justify-between">
        <span className="font-display text-[15px] font-semibold text-[var(--os-ink)]">
          Недавние приложения
        </span>
        <button
          onClick={onDismiss}
          className="text-[12px] font-medium text-[var(--os-ink-muted)] hover:text-[var(--os-ink)] cursor-pointer"
        >
          Назад
        </button>
      </div>

      {recentApps.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          <p className="font-display text-[15px] font-semibold text-[var(--os-ink)] mb-1">
            Нет запущенных приложений
          </p>
          <p className="text-[12.5px] text-[var(--os-ink-muted)]">
            Откройте любое приложение с главного экрана
          </p>
        </div>
      ) : (
        <div className="flex-1 flex items-center overflow-x-auto no-scrollbar gap-4 px-8 py-6 snap-x snap-mandatory">
          {recentApps.map((id) => {
            const meta = APP_MAP[id];
            return (
              <div
                key={id}
                className="snap-center shrink-0 w-[235px] flex flex-col items-center gap-3"
              >
                <div className="flex items-center justify-between w-full px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[var(--os-icon-bg)] text-[var(--os-icon-fg)] flex items-center justify-center shrink-0">
                      {meta.icon('w-3.5 h-3.5')}
                    </span>
                    <span className="text-[13px] font-semibold text-[var(--os-ink)] truncate">
                      {meta.name}
                    </span>
                  </div>
                  <button
                    onClick={() => onCloseApp(id)}
                    aria-label={`Close ${meta.name}`}
                    className="w-7 h-7 rounded-full bg-[var(--os-surface)] text-[var(--os-ink-muted)] hover:text-[var(--os-accent)] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Live card preview */}
                <button
                  onClick={() => onSelectApp(id)}
                  className="w-full h-[350px] rounded-[28px] bg-[var(--os-canvas)] border border-[var(--os-surface-border)] shadow-xl overflow-hidden flex flex-col text-left transition-transform duration-150 active:scale-[0.97]"
                >
                  <div className={`h-14 px-4 flex items-center gap-2 ${id === 'camera' ? 'bg-[#171311] text-white' : 'bg-[var(--os-surface-container)] text-[var(--os-ink)]'}`}>
                    <span className="font-display text-[14px] font-semibold">{meta.name}</span>
                  </div>
                  <div className={`flex-1 p-4 flex flex-col gap-3 ${id === 'camera' ? 'bg-[#201914]' : 'bg-[var(--os-canvas)]'}`}>
                    {id === 'calculator' ? (
                      <>
                        <div className="h-24 rounded-2xl bg-[var(--os-surface-strong)]/60 flex flex-col items-end justify-end p-3">
                          <span className="text-[11px] text-[var(--os-ink-muted)]">1,248 + 352</span>
                          <span className="text-[28px] font-semibold text-[var(--os-ink)] font-mono-num">1,600</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 flex-1">
                          {Array.from({ length: 16 }).map((_, idx) => (
                            <span
                              key={idx}
                              className={`rounded-full ${idx % 4 === 3 ? 'bg-[var(--os-accent)]/70' : 'bg-[var(--os-surface)]'}`}
                            />
                          ))}
                        </div>
                      </>
                    ) : id === 'camera' ? (
                      <div className="flex-1 rounded-2xl bg-gradient-to-b from-[#9c7960] to-[#3f2e22] flex items-end justify-center pb-5">
                        <div className="w-12 h-12 rounded-full bg-[var(--os-accent)] border-4 border-white/80" />
                      </div>
                    ) : id === 'calendar' ? (
                      <div className="flex flex-col gap-2.5">
                        <div className="h-16 rounded-2xl bg-[var(--os-accent-soft)] p-3">
                          <div className="text-[10px] opacity-75">10:30 AM</div>
                          <div className="text-[13px] font-semibold">Team Sync</div>
                        </div>
                        <div className="h-16 rounded-2xl bg-[var(--os-secondary)]/60 p-3">
                          <div className="text-[10px] opacity-75">2:00 PM</div>
                          <div className="text-[13px] font-semibold">Design Review</div>
                        </div>
                        <div className="h-14 rounded-2xl border border-[var(--os-accent)]/40 p-3">
                          <div className="text-[10px] opacity-75">4:30 PM</div>
                          <div className="text-[13px] font-semibold">Coffee with team</div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3 flex-1 justify-center items-center opacity-90">
                        <div className="w-16 h-16 rounded-[22px] bg-[var(--os-icon-bg)] text-[var(--os-icon-fg)] flex items-center justify-center">
                          {meta.icon('w-8 h-8')}
                        </div>
                        <span className="text-[13px] font-medium text-[var(--os-ink-muted)]">
                          Нажмите, чтобы вернуться
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Close all pill */}
      <div className="px-6 flex justify-center">
        <button
          onClick={onCloseAll}
          disabled={recentApps.length === 0}
          className="px-6 py-2.5 rounded-full bg-[var(--os-surface)] border border-[var(--os-surface-border)] text-[13px] font-medium text-[var(--os-ink)] hover:bg-[var(--os-surface-strong)] disabled:opacity-40 transition cursor-pointer shadow-sm"
        >
          Close All
        </button>
      </div>
    </div>
  );
}
