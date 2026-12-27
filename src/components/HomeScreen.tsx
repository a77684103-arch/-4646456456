import {
  BatteryMedium,
  CalendarDays,
  Camera,
  CloudSun,
  Grip,
  Headphones,
  Mic,
  Search,
  Settings2,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { AppId, CalendarEvent, NoteItem, SystemSettings } from '../types';
import { APP_LIST, APP_MAP } from './appMeta';
import { ScallopedClockWidget, WallpaperArt } from './Artwork';

interface HomeScreenProps {
  settings: SystemSettings;
  now: Date;
  events: CalendarEvent[];
  notes: NoteItem[];
  onOpenApp: (id: AppId) => void;
  onOpenShade: () => void;
  onOpenRecents: () => void;
}

const TABLET_DOCK: (AppId | 'drawer')[] = ['phone', 'messages', 'drawer', 'music', 'camera'];

export function HomeScreen({
  settings,
  now,
  events,
  notes,
  onOpenApp,
  onOpenShade,
  onOpenRecents,
}: HomeScreenProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const gestureStartRef = useRef<{ x: number; y: number } | null>(null);

  const nextEvent = useMemo(() => {
    return events.find((e) => e.day === 27) ?? events[0];
  }, [events]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedApps = APP_LIST.filter(
      (a) => !q || a.name.toLowerCase().includes(q) || a.enName.toLowerCase().includes(q)
    );
    const matchedNotes = q
      ? notes.filter((n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      : [];
    const matchedEvents = q
      ? events.filter((e) => e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q))
      : [];
    return { matchedApps, matchedNotes, matchedEvents };
  }, [query, notes, events]);

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none touch-none"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button,input')) return;
        gestureStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const start = gestureStartRef.current;
        if (!start) return;
        const dy = e.clientY - start.y;
        const dx = Math.abs(e.clientX - start.x);
        if (dy > 52 && dy > dx) onOpenShade();
        else if (dy < -54 && Math.abs(dy) > dx) setDrawerOpen(true);
        gestureStartRef.current = null;
      }}
      onPointerCancel={() => {
        gestureStartRef.current = null;
      }}
    >
      {/* Dynamic Material You Wallpaper */}
      <div className="absolute inset-0">
        <WallpaperArt id={settings.wallpaper} dark={settings.darkMode} />
      </div>

      {/* Subtle readability scrim at top */}
      <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-black/24 via-black/10 to-transparent pointer-events-none" />

      {/* Clean single-page 7" Tablet Home Screen */}
      <div className="relative z-10 h-full flex flex-col justify-between pt-10 pb-3.5 px-5 animate-home-in">
        {/* Top At a Glance & Widgets */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => onOpenApp('calendar')}
            className="text-left text-white drop-shadow-[0_1px_4px_rgba(43,33,30,0.38)] active:opacity-75 transition w-fit"
          >
            <h1 className="font-display text-[21px] font-semibold tracking-tight leading-tight">
              Sunday, Dec 27
            </h1>
            <div className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-white/95">
              <CloudSun className="w-3.5 h-3.5 text-[#ffe29b]" />
              <span>12° • Mostly cloudy</span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] font-medium text-white/90">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>{nextEvent ? `10:30 AM • ${nextEvent.title}` : '10:30 AM • Team Sync'}</span>
            </div>
          </button>

          {/* Scalloped Analog Clock + Battery/Headphones Pill */}
          <div className="flex items-center gap-3.5 mt-0.5">
            <button
              onClick={() => onOpenApp('clock')}
              aria-label="Open Clock & Timer"
              className="w-[98px] h-[98px] shrink-0 active:scale-[0.95] transition-transform"
            >
              <ScallopedClockWidget date={now} />
            </button>

            <button
              onClick={() => onOpenApp('settings')}
              className="flex-1 p-1.5 rounded-full bg-[var(--os-icon-bg)]/92 border border-white/25 shadow-sm active:scale-[0.97] transition-transform"
            >
              <div className="h-9 px-3 rounded-full bg-[var(--os-icon-bg-alt)] text-[var(--os-icon-fg)] flex items-center justify-center gap-2 text-[11.5px] font-semibold font-mono-num">
                <BatteryMedium className="w-4 h-4 fill-current" />
                <span>84%</span>
                <span aria-hidden="true" className="opacity-45">•</span>
                <Headphones className="w-3.5 h-3.5" />
                <span>90%</span>
              </div>
            </button>
          </div>
        </div>

        {/* Spacious 4-column App Icon Grid */}
        <div className="grid grid-cols-4 gap-x-2.5 gap-y-4 my-auto py-1">
          {APP_LIST.map((app) => (
            <button
              key={app.id}
              onClick={() => onOpenApp(app.id)}
              className="flex flex-col items-center gap-1.5 focus:outline-none active:scale-[0.92] transition-transform duration-100"
            >
              <div
                className={`w-[52px] h-[52px] rounded-full flex items-center justify-center shadow-[0_2px_10px_rgba(43,33,30,0.16)] ${
                  app.tone === 'peach'
                    ? 'bg-[var(--os-icon-bg)] text-[var(--os-icon-fg)]'
                    : 'bg-[var(--os-icon-bg-alt)] text-[var(--os-icon-fg)]'
                }`}
              >
                {app.icon('w-[22px] h-[22px]')}
              </div>
              <span className="text-[10.5px] font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.58)] tracking-tight truncate max-w-[78px]">
                {app.name}
              </span>
            </button>
          ))}
        </div>

        {/* Bottom 5-Icon Dock + Floating Search Pill */}
        <div className="shrink-0 flex flex-col gap-3">
          <div className="flex items-center justify-between px-2">
            {TABLET_DOCK.map((item) => {
              if (item === 'drawer') {
                return (
                  <button
                    key="drawer"
                    onClick={() => setDrawerOpen(true)}
                    aria-label="Все приложения"
                    className="w-[48px] h-[48px] rounded-full bg-[var(--os-surface)]/92 text-[var(--os-icon-fg)] flex items-center justify-center shadow-[0_3px_10px_rgba(43,33,30,0.16)] active:scale-[0.92] transition-transform duration-100"
                  >
                    <Grip className="w-5 h-5" />
                  </button>
                );
              }
              const app = APP_MAP[item];
              return (
                <button
                  key={item}
                  onClick={() => onOpenApp(item)}
                  aria-label={app.name}
                  className={`w-[48px] h-[48px] rounded-full flex items-center justify-center shadow-[0_3px_10px_rgba(43,33,30,0.16)] active:scale-[0.92] transition-transform duration-100 ${
                    app.tone === 'peach'
                      ? 'bg-[var(--os-icon-bg)] text-[var(--os-icon-fg)]'
                      : 'bg-[var(--os-icon-bg-alt)] text-[var(--os-icon-fg)]'
                  }`}
                >
                  {app.icon('w-[21px] h-[21px]')}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex-1 h-[40px] px-4 rounded-full bg-[var(--os-surface)]/92 shadow-[0_4px_14px_rgba(43,33,30,0.16)] flex items-center justify-between active:scale-[0.985] transition-transform"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Search className="w-4 h-4 text-[var(--os-accent-deep)] shrink-0" />
                <span className="text-[12.5px] text-[var(--os-ink-muted)] truncate">
                  Поиск приложений...
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <Mic className="w-3.5 h-3.5 text-[#4285F4]" />
                <Camera className="w-3.5 h-3.5 text-[#c86d51]" />
              </div>
            </button>
            <button
              onClick={() => onOpenApp('settings')}
              aria-label="Настройки"
              className="w-[40px] h-[40px] rounded-full bg-[var(--os-surface)]/92 text-[var(--os-icon-fg)] shadow-[0_4px_14px_rgba(43,33,30,0.14)] flex items-center justify-center shrink-0 active:scale-[0.92] transition-transform"
            >
              <Settings2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* App Drawer Overlay (opens via 9-dot icon or swipe up) */}
      {drawerOpen && (
        <div
          className="absolute inset-0 z-30 bg-[var(--os-canvas)]/96 backdrop-blur-xl pt-10 px-6 pb-6 flex flex-col animate-sheet-up"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            gestureStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const start = gestureStartRef.current;
            if (!start) return;
            if (e.clientY - start.y > 55) setDrawerOpen(false);
            gestureStartRef.current = null;
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-[18px] font-semibold text-[var(--os-ink)]">
              Все приложения
            </h2>
            <button
              onClick={() => setDrawerOpen(false)}
              aria-label="Close app drawer"
              className="w-9 h-9 rounded-full flex items-center justify-center active:bg-[var(--os-surface-container)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-x-3 gap-y-5 overflow-y-auto no-scrollbar">
            {APP_LIST.map((app) => (
              <button
                key={app.id}
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenApp(app.id);
                }}
                className="flex flex-col items-center gap-2 active:scale-[0.92] transition-transform"
              >
                <div className="w-13 h-13 rounded-full bg-[var(--os-icon-bg)] text-[var(--os-icon-fg)] flex items-center justify-center shadow-sm">
                  {app.icon('w-5 h-5')}
                </div>
                <span className="text-[11px] font-medium text-[var(--os-ink)] truncate max-w-[80px]">
                  {app.name}
                </span>
              </button>
            ))}
          </div>
          <button
            onClick={onOpenRecents}
            className="mt-auto pt-4 text-center text-[12px] font-medium text-[var(--os-ink-muted)]"
          >
            Недавние приложения
          </button>
        </div>
      )}

      {/* Interactive Universal Search Overlay */}
      {searchOpen && (
        <div className="absolute inset-0 z-30 bg-[var(--os-canvas)]/96 backdrop-blur-xl pt-10 px-5 pb-6 flex flex-col animate-sheet-up">
          <div className="flex items-center gap-2 h-11 px-4 rounded-full bg-[var(--os-surface-container)] mb-4">
            <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск приложений, заметок, событий"
              className="flex-1 bg-transparent text-[13.5px] text-[var(--os-ink)] placeholder:text-[var(--os-ink-muted)] outline-none"
            />
            <button
              onClick={() => {
                setQuery('');
                setSearchOpen(false);
              }}
              aria-label="Close search"
              className="w-7 h-7 rounded-full flex items-center justify-center active:bg-black/5"
            >
              <X className="w-4 h-4 text-[var(--os-ink-muted)]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-5">
            <div>
              <p className="text-[11.5px] font-medium text-[var(--os-ink-muted)] mb-2.5 px-1">
                Приложения
              </p>
              <div className="grid grid-cols-4 gap-3">
                {searchResults.matchedApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                      onOpenApp(app.id);
                    }}
                    className="flex flex-col items-center gap-1.5 active:scale-[0.92] transition-transform"
                  >
                    <div className="w-12 h-12 rounded-full bg-[var(--os-icon-bg)] text-[var(--os-icon-fg)] flex items-center justify-center">
                      {app.icon('w-5 h-5')}
                    </div>
                    <span className="text-[11px] text-[var(--os-ink)] truncate max-w-[78px]">
                      {app.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {searchResults.matchedNotes.length > 0 && (
              <div>
                <p className="text-[11.5px] font-medium text-[var(--os-ink-muted)] mb-2 px-1">
                  Заметки
                </p>
                <div className="space-y-2">
                  {searchResults.matchedNotes.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        setSearchOpen(false);
                        onOpenApp('notes');
                      }}
                      className="w-full text-left p-3 rounded-2xl bg-[var(--os-surface)]"
                    >
                      <p className="text-[13px] font-semibold text-[var(--os-ink)]">{n.title}</p>
                      <p className="text-[11.5px] text-[var(--os-ink-muted)] truncate">{n.body || 'Чек-лист'}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchResults.matchedEvents.length > 0 && (
              <div>
                <p className="text-[11.5px] font-medium text-[var(--os-ink-muted)] mb-2 px-1">
                  События календаря
                </p>
                <div className="space-y-2">
                  {searchResults.matchedEvents.map((ev) => (
                    <button
                      key={ev.id}
                      onClick={() => {
                        setSearchOpen(false);
                        onOpenApp('calendar');
                      }}
                      className="w-full text-left p-3 rounded-2xl bg-[var(--os-surface)]"
                    >
                      <p className="text-[13px] font-semibold text-[var(--os-ink)]">{ev.title}</p>
                      <p className="text-[11.5px] text-[var(--os-ink-muted)]">{ev.timeRange} · {ev.location}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
