import {
  BatteryCharging,
  BellOff,
  Bluetooth,
  ChevronDown,
  Contrast,
  Flashlight,
  Pause,
  Play,
  SkipForward,
  Sun,
  SunDim,
  Wifi,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { AppId, MusicTrack, NotificationItem, SystemSettings } from '../types';
import { formatTimeMMSS } from '../utils/persistence';
import { APP_MAP } from './appMeta';
import { AlbumArt } from './Artwork';

interface NotificationShadeProps {
  open: boolean;
  onClose: () => void;
  settings: SystemSettings;
  onUpdateSettings: (patch: Partial<SystemSettings>) => void;
  notifications: NotificationItem[];
  onClearNotifications: () => void;
  onDismissNotification: (id: string) => void;
  onOpenApp: (id: AppId) => void;
  currentTrack: MusicTrack;
  isPlaying: boolean;
  trackProgress: number;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onSeekTrack: (sec: number) => void;
}

export function NotificationShade({
  open,
  onClose,
  settings,
  onUpdateSettings,
  notifications,
  onClearNotifications,
  onDismissNotification,
  onOpenApp,
  currentTrack,
  isPlaying,
  trackProgress,
  onTogglePlay,
  onNextTrack,
  onSeekTrack,
}: NotificationShadeProps) {
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);
  const [expandedNotifId, setExpandedNotifId] = useState<string | null>(null);

  if (!open) return null;

  const tiles: {
    key: keyof SystemSettings;
    label: string;
    active: boolean;
    icon: React.ReactNode;
  }[] = [
    { key: 'wifi', label: 'Wi-Fi', active: settings.wifi, icon: <Wifi className="w-4 h-4" /> },
    { key: 'bluetooth', label: 'Bluetooth', active: settings.bluetooth, icon: <Bluetooth className="w-4 h-4" /> },
    { key: 'flashlight', label: 'Flashlight', active: settings.flashlight, icon: <Flashlight className="w-4 h-4" /> },
    { key: 'batterySaver', label: 'Battery Saver', active: settings.batterySaver, icon: <BatteryCharging className="w-4 h-4" /> },
    { key: 'dnd', label: 'Do Not Disturb', active: settings.dnd, icon: <BellOff className="w-4 h-4" /> },
    { key: 'darkMode', label: 'Dark Theme', active: settings.darkMode, icon: <Contrast className="w-4 h-4" /> },
  ];

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button,input')) return;
    startYRef.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startYRef.current === null) return;
    const diff = e.clientY - startYRef.current;
    if (diff < 0) setDragY(diff);
  };

  const handlePointerUp = () => {
    if (dragY < -65) {
      onClose();
    }
    setDragY(0);
    startYRef.current = null;
  };

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Dim backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/25 backdrop-blur-sm transition-opacity duration-200"
      />

      {/* Shade body matching Phone 1 in reference 8 */}
      <div
        style={{ transform: `translateY(${Math.min(0, dragY)}px)` }}
        className="relative z-10 flex flex-col h-full pt-12 pb-6 px-4 bg-[var(--os-canvas-alt)]/95 backdrop-blur-xl animate-sheet-up overflow-y-auto no-scrollbar transition-transform duration-150"
      >
        {/* Date & Clear all header */}
        <div className="flex items-center justify-between px-1 mb-4">
          <span className="text-[12px] font-medium text-[var(--os-ink-muted)]">
            Sunday, Dec 27 · 2026
          </span>
          <button
            onClick={onClearNotifications}
            className="text-[12px] font-medium text-[var(--os-ink-muted)] hover:text-[var(--os-accent)] transition-colors cursor-pointer"
          >
            Clear all
          </button>
        </div>

        {/* 2x3 Quick Settings pill toggles */}
        <div className="grid grid-cols-2 gap-2.5 mb-5">
          {tiles.map((tile) => (
            <button
              key={tile.key}
              onClick={() => onUpdateSettings({ [tile.key]: !tile.active })}
              className={`h-[50px] px-3.5 rounded-full flex items-center gap-2.5 text-left transition-all duration-200 active:scale-[0.96] cursor-pointer ${
                tile.active
                  ? 'bg-[var(--os-accent-deep)] text-[var(--os-accent-on)] shadow-sm'
                  : 'bg-[var(--os-surface)] text-[var(--os-ink)] hover:bg-[var(--os-surface-container)]'
              }`}
            >
              <span className="shrink-0">{tile.icon}</span>
              <span className="text-[12.5px] font-medium truncate">{tile.label}</span>
            </button>
          ))}
        </div>

        {/* Brightness slider */}
        <div className="flex items-center gap-3 px-2 mb-6">
          <SunDim className="w-4 h-4 text-[var(--os-ink-muted)] shrink-0" />
          <input
            type="range"
            min={30}
            max={100}
            value={settings.brightness}
            onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
            aria-label="Screen brightness"
            className="m3-slider flex-1"
            style={{
              background: `linear-gradient(to right, var(--os-accent) 0%, var(--os-accent) ${((settings.brightness - 30) / 70) * 100}%, var(--os-surface-strong) ${((settings.brightness - 30) / 70) * 100}%, var(--os-surface-strong) 100%)`,
            }}
          />
          <Sun className="w-4 h-4 text-[var(--os-ink-muted)] shrink-0" />
        </div>

        {/* Notification section */}
        <div className="flex-1 rounded-[28px] bg-[var(--os-surface-container)]/75 p-3.5 flex flex-col gap-2.5">
          <div className="text-[12px] font-medium text-[var(--os-ink-muted)] px-1">Notification</div>

          {/* Mini-player card */}
          <div className="rounded-[22px] bg-[var(--os-surface)] p-3.5 shadow-[0_1px_2px_rgba(43,33,30,0.05)]">
            <div className="flex items-center gap-3 mb-2.5">
              <button
                onClick={() => {
                  onOpenApp('music');
                  onClose();
                }}
                className="w-11 h-11 rounded-xl overflow-hidden shrink-0 cursor-pointer"
                aria-label="Open Music Player"
              >
                <AlbumArt artKey={currentTrack.artKey} />
              </button>
              <div
                onClick={() => {
                  onOpenApp('music');
                  onClose();
                }}
                className="flex-1 min-w-0 cursor-pointer"
              >
                <p className="text-[13px] font-semibold text-[var(--os-ink)] truncate">
                  {currentTrack.title}
                </p>
                <p className="text-[11.5px] text-[var(--os-ink-muted)] truncate">
                  {currentTrack.artist}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink)] hover:bg-[var(--os-surface-container)] transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
                <button
                  onClick={onNextTrack}
                  aria-label="Next track"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink)] hover:bg-[var(--os-surface-container)] transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono-num text-[var(--os-ink-muted)] w-8">
                {formatTimeMMSS(trackProgress)}
              </span>
              <input
                type="range"
                min={0}
                max={currentTrack.durationSec}
                value={Math.min(trackProgress, currentTrack.durationSec)}
                onChange={(e) => onSeekTrack(Number(e.target.value))}
                aria-label="Seek track"
                className="m3-slider flex-1"
                style={{
                  background: `linear-gradient(to right, var(--os-ink) 0%, var(--os-ink) ${(trackProgress / Math.max(1, currentTrack.durationSec)) * 100}%, var(--os-surface-strong) ${(trackProgress / Math.max(1, currentTrack.durationSec)) * 100}%, var(--os-surface-strong) 100%)`,
                }}
              />
              <span className="text-[10px] font-mono-num text-[var(--os-ink-muted)] w-8 text-right">
                {formatTimeMMSS(currentTrack.durationSec)}
              </span>
            </div>
          </div>

          {/* Notification items */}
          {notifications.length === 0 ? (
            <div className="py-8 text-center text-[12.5px] text-[var(--os-ink-muted)]">
              Нет новых уведомлений
            </div>
          ) : (
            notifications.map((n) => {
              const expanded = expandedNotifId === n.id;
              const meta = APP_MAP[n.appId];
              return (
                <div
                  key={n.id}
                  className="rounded-[20px] bg-[var(--os-surface)] px-3.5 py-3 shadow-[0_1px_2px_rgba(43,33,30,0.04)] transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--os-icon-bg)] text-[var(--os-icon-fg)] flex items-center justify-center shrink-0 mt-0.5">
                      {meta.icon('w-4 h-4')}
                    </div>
                    <button
                      onClick={() => {
                        onOpenApp(n.appId);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--os-ink-muted)]">
                        <span className="font-medium">{n.appName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{n.time}</span>
                      </div>
                      <p className="text-[13px] font-semibold text-[var(--os-ink)] truncate">{n.title}</p>
                      <p className="text-[12px] text-[var(--os-ink-muted)] truncate">{n.body}</p>
                    </button>
                    <button
                      onClick={() => setExpandedNotifId(expanded ? null : n.id)}
                      aria-label="Toggle notification details"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--os-ink-muted)] hover:bg-[var(--os-surface-container)] transition-transform cursor-pointer"
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {expanded && (
                    <div className="mt-2.5 pt-2 border-t border-[var(--os-surface-border)] flex items-center justify-end gap-2">
                      <button
                        onClick={() => onDismissNotification(n.id)}
                        className="px-3 py-1 rounded-full text-[11.5px] font-medium text-[var(--os-ink-muted)] hover:bg-[var(--os-surface-container)] cursor-pointer"
                      >
                        Скрыть
                      </button>
                      <button
                        onClick={() => {
                          onOpenApp(n.appId);
                          onClose();
                        }}
                        className="px-3 py-1 rounded-full text-[11.5px] font-medium bg-[var(--os-accent-soft)] text-[var(--os-ink)] cursor-pointer"
                      >
                        Открыть
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Manage & Clear all bottom row */}
          <div className="mt-auto pt-3 flex items-center justify-between px-1">
            <button
              onClick={() => {
                onOpenApp('settings');
                onClose();
              }}
              className="px-4 py-2 rounded-full bg-[var(--os-surface)] text-[12px] font-medium text-[var(--os-ink)] hover:bg-[var(--os-surface-strong)] transition-colors cursor-pointer"
            >
              Manage
            </button>
            <button
              onClick={onClearNotifications}
              className="px-4 py-2 rounded-full bg-[var(--os-surface)] text-[12px] font-medium text-[var(--os-ink)] hover:bg-[var(--os-surface-strong)] transition-colors cursor-pointer"
            >
              Clear all
            </button>
          </div>
        </div>

        {/* Bottom pull-up handle */}
        <button
          onClick={onClose}
          aria-label="Close notification shade"
          className="mx-auto mt-3 w-24 h-1.5 rounded-full bg-[var(--os-ink)]/25 hover:bg-[var(--os-ink)]/45 transition-colors cursor-pointer"
        />
      </div>
    </div>
  );
}
