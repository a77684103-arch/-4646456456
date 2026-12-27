import { AlarmClock, Clock, Flag, Hourglass, Pause, Play, Plus, RotateCcw, Timer as StopwatchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AlarmItem } from '../../types';
import { playTimerChime } from '../../utils/audioSynth';
import { formatTimeMMSS } from '../../utils/persistence';

interface ClockTimerAppProps {
  now: Date;
  alarms: AlarmItem[];
  onToggleAlarm: (id: string) => void;
  onAddAlarm: (alarm: AlarmItem) => void;
}

type ClockTab = 'alarm' | 'clock' | 'timer' | 'stopwatch';

export function ClockTimerApp({ now, alarms, onToggleAlarm, onAddAlarm }: ClockTimerAppProps) {
  const [tab, setTab] = useState<ClockTab>('timer');

  // Timer state matching reference image 3 (05:00 initial, 04:59 running/ready)
  const [timerInitial, setTimerInitial] = useState(300);
  const [timerRemaining, setTimerRemaining] = useState(299);
  const [timerRunning, setTimerRunning] = useState(true);

  // Stopwatch state
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  // Quick add alarm state
  const [addingAlarm, setAddingAlarm] = useState(false);
  const [newAlarmTime, setNewAlarmTime] = useState('08:00');
  const [newAlarmLabel, setNewAlarmLabel] = useState('Утренняя пробежка');

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playTimerChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!swRunning) return;
    const start = Date.now() - swMs;
    const id = window.setInterval(() => {
      setSwMs(Date.now() - start);
    }, 45);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swRunning]);

  const progress = timerInitial > 0 ? timerRemaining / timerInitial : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const swMins = Math.floor(swMs / 60000);
  const swSecs = Math.floor((swMs % 60000) / 1000);
  const swCentis = Math.floor((swMs % 1000) / 10);

  const tabs: { id: ClockTab; label: string; icon: React.ReactNode }[] = [
    { id: 'alarm', label: 'Alarm', icon: <AlarmClock className="w-4 h-4" /> },
    { id: 'clock', label: 'Clock', icon: <Clock className="w-4 h-4" /> },
    { id: 'timer', label: 'Timer', icon: <Hourglass className="w-4 h-4" /> },
    { id: 'stopwatch', label: 'Stopwatch', icon: <StopwatchIcon className="w-4 h-4" /> },
  ];

  const tabTitle: Record<ClockTab, string> = {
    alarm: 'Alarm',
    clock: 'Clock',
    timer: 'Timer',
    stopwatch: 'Stopwatch',
  };

  return (
    <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10">
      {/* Soft tinted header strip matching reference */}
      <div className="px-6 py-4 bg-[var(--os-surface-container)]/55 flex items-center justify-between">
        <h1 className="font-display text-[20px] font-medium tracking-tight">{tabTitle[tab]}</h1>
        {tab === 'alarm' && (
          <button
            onClick={() => setAddingAlarm((v) => !v)}
            className="w-9 h-9 rounded-full bg-[var(--os-accent-soft)] text-[var(--os-ink)] flex items-center justify-center cursor-pointer active:scale-90 transition"
            aria-label="Add alarm"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 flex flex-col overflow-y-auto no-scrollbar px-5 py-3">
        {tab === 'timer' && (
          <div className="flex-1 flex flex-col items-center justify-between py-2">
            <div className="relative w-[224px] h-[224px] flex items-center justify-center mt-2">
              <svg viewBox="0 0 240 240" className="w-full h-full -rotate-90">
                {/* Soft peach outer track */}
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  fill="none"
                  stroke="var(--os-accent-soft)"
                  strokeWidth="12"
                />
                {/* Deep terracotta active progress arc */}
                <circle
                  cx="120"
                  cy="120"
                  r={radius}
                  fill="none"
                  stroke="var(--os-accent-deep)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-700 linear"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[14px] font-medium text-[var(--os-ink-muted)] font-mono-num mb-1">
                  {formatTimeMMSS(timerInitial)}
                </span>
                <span className="font-display text-[52px] font-medium leading-none tracking-tight text-[var(--os-ink)] font-mono-num">
                  {formatTimeMMSS(timerRemaining)}
                </span>
              </div>
            </div>

            {/* Action Pills matching reference image 3 */}
            <div className="w-full flex items-center justify-center gap-2.5 pb-4">
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setTimerRemaining(timerInitial);
                }}
                className="h-12 px-4 rounded-full bg-[var(--os-surface-strong)]/80 text-[var(--os-ink)] text-[13px] font-medium flex items-center gap-1.5 hover:bg-[var(--os-surface-strong)] active:scale-95 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                onClick={() => {
                  if (timerRemaining === 0) setTimerRemaining(timerInitial);
                  setTimerRunning((v) => !v);
                }}
                className="h-14 px-7 rounded-full bg-[#ffb799] dark:bg-[var(--os-accent)] text-[#2b211e] text-[14px] font-semibold flex items-center gap-2 shadow-sm active:scale-95 transition cursor-pointer"
              >
                {timerRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{timerRunning ? 'Pause' : 'Start'}</span>
              </button>
              <button
                onClick={() => {
                  setTimerInitial((prev) => prev + 60);
                  setTimerRemaining((prev) => prev + 60);
                }}
                className="h-12 px-4 rounded-full bg-[var(--os-surface-strong)]/80 text-[var(--os-ink)] text-[13px] font-medium font-mono-num hover:bg-[var(--os-surface-strong)] active:scale-95 transition cursor-pointer"
              >
                +1:00
              </button>
            </div>
          </div>
        )}

        {tab === 'alarm' && (
          <div className="space-y-3">
            {addingAlarm && (
              <div className="p-4 rounded-3xl bg-[var(--os-surface)] space-y-3 border border-[var(--os-surface-border)] animate-pop-in">
                <input
                  type="time"
                  value={newAlarmTime}
                  onChange={(e) => setNewAlarmTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--os-surface-container)] text-[18px] font-mono-num outline-none"
                />
                <input
                  value={newAlarmLabel}
                  onChange={(e) => setNewAlarmLabel(e.target.value)}
                  placeholder="Название будильника"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--os-surface-container)] text-[13px] outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setAddingAlarm(false)}
                    className="px-3 py-1.5 text-[12px] text-[var(--os-ink-muted)] cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={() => {
                      onAddAlarm({
                        id: `al_${Date.now()}`,
                        time: newAlarmTime,
                        label: newAlarmLabel || 'Будильник',
                        days: 'Каждый день',
                        enabled: true,
                      });
                      setAddingAlarm(false);
                    }}
                    className="px-4 py-1.5 rounded-full bg-[var(--os-accent)] text-[var(--os-accent-on)] text-[12px] font-medium cursor-pointer"
                  >
                    Сохранить
                  </button>
                </div>
              </div>
            )}

            {alarms.map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-[26px] bg-[var(--os-surface)] flex items-center justify-between shadow-[0_1px_2px_rgba(43,33,30,0.04)]"
              >
                <div>
                  <div className="font-display text-[32px] font-medium leading-none font-mono-num">
                    {a.time}
                  </div>
                  <div className="mt-1.5 text-[12.5px] text-[var(--os-ink-muted)]">
                    {a.label} · {a.days}
                  </div>
                </div>
                <button
                  onClick={() => onToggleAlarm(a.id)}
                  aria-label={`Toggle alarm ${a.time}`}
                  className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                    a.enabled ? 'bg-[var(--os-accent)]' : 'bg-[var(--os-surface-container)]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      a.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'clock' && (
          <div className="space-y-6">
            <div className="text-center py-6">
              <div className="font-display text-[56px] font-medium tracking-tight leading-none font-mono-num">
                {String(now.getHours()).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}
              </div>
              <p className="mt-2 text-[13px] text-[var(--os-ink-muted)]">
                Sunday, Dec 27 · Местное время
              </p>
            </div>
            <div className="space-y-2.5">
              {[
                { city: 'Лондон', diff: '-3 ч', offset: -3 },
                { city: 'Токио', diff: '+6 ч', offset: 6 },
                { city: 'Нью-Йорк', diff: '-8 ч', offset: -8 },
              ].map((w) => {
                const h = (now.getHours() + w.offset + 24) % 24;
                return (
                  <div
                    key={w.city}
                    className="p-4 rounded-[24px] bg-[var(--os-surface)] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[14px] font-semibold">{w.city}</p>
                      <p className="text-[11.5px] text-[var(--os-ink-muted)]">{w.diff}</p>
                    </div>
                    <div className="font-display text-[24px] font-medium font-mono-num">
                      {String(h).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'stopwatch' && (
          <div className="flex-1 flex flex-col items-center justify-between py-4">
            <div className="text-center mt-8">
              <div className="font-display text-[52px] font-medium font-mono-num leading-none">
                {String(swMins).padStart(2, '0')}:{String(swSecs).padStart(2, '0')}
                <span className="text-[28px] text-[var(--os-ink-muted)]">
                  .{String(swCentis).padStart(2, '0')}
                </span>
              </div>
            </div>

            <div className="w-full max-h-[180px] overflow-y-auto no-scrollbar space-y-1.5 my-4">
              {laps.map((lap, idx) => (
                <div
                  key={idx}
                  className="px-4 py-2 rounded-xl bg-[var(--os-surface)] flex items-center justify-between text-[12.5px] font-mono-num"
                >
                  <span className="text-[var(--os-ink-muted)]">Круг {laps.length - idx}</span>
                  <span className="font-medium">
                    {formatTimeMMSS(lap / 1000)}.{String(Math.floor((lap % 1000) / 10)).padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 pb-4">
              <button
                onClick={() => {
                  if (swRunning) setLaps((prev) => [swMs, ...prev]);
                  else {
                    setSwMs(0);
                    setLaps([]);
                  }
                }}
                className="h-12 px-5 rounded-full bg-[var(--os-surface-strong)] text-[13px] font-medium flex items-center gap-1.5 cursor-pointer"
              >
                {swRunning ? <Flag className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
                <span>{swRunning ? 'Lap' : 'Reset'}</span>
              </button>
              <button
                onClick={() => setSwRunning((v) => !v)}
                className="h-14 px-8 rounded-full bg-[#ffb799] dark:bg-[var(--os-accent)] text-[#2b211e] text-[14px] font-semibold flex items-center gap-2 cursor-pointer"
              >
                {swRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{swRunning ? 'Pause' : 'Start'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Tabs */}
      <div className="shrink-0 pt-2 pb-3 px-2 bg-[var(--os-surface-container)]/92 flex items-center justify-around">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex flex-col items-center gap-1 min-w-[68px] cursor-pointer"
            >
              <span
                className={`w-14 h-7 rounded-full flex items-center justify-center transition-colors ${
                  active ? 'bg-[#ffb799] dark:bg-[var(--os-accent)] text-[#2b211e]' : 'text-[var(--os-ink-muted)]'
                }`}
              >
                {t.icon}
              </span>
              <span className={`text-[10.5px] ${active ? 'font-semibold text-[var(--os-ink)]' : 'text-[var(--os-ink-muted)]'}`}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
