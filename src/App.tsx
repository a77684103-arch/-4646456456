import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { LockScreen } from './components/LockScreen';
import { NotificationShade } from './components/NotificationShade';
import { OnScreenKeyboard } from './components/OnScreenKeyboard';
import { PowerMenu, PowerTransitionOverlay } from './components/PowerMenu';
import { RecentsSwitcher } from './components/RecentsSwitcher';
import { StatusBar } from './components/StatusBar';
import { VolumeHud } from './components/VolumeHud';
import { CalculatorApp } from './components/apps/CalculatorApp';
import { CalendarApp } from './components/apps/CalendarApp';
import { CameraApp } from './components/apps/CameraApp';
import { ClockTimerApp } from './components/apps/ClockTimerApp';
import { FilesApp } from './components/apps/FilesApp';
import { GalleryApp } from './components/apps/GalleryApp';
import { MessagesApp } from './components/apps/MessagesApp';
import { MusicApp } from './components/apps/MusicApp';
import { NotesApp } from './components/apps/NotesApp';
import { PhoneApp } from './components/apps/PhoneApp';
import { RecorderApp } from './components/apps/RecorderApp';
import { SettingsApp } from './components/apps/SettingsApp';
import {
  DEFAULT_ALARMS,
  DEFAULT_CALC_HISTORY,
  DEFAULT_CHATS,
  DEFAULT_EVENTS,
  DEFAULT_FILES,
  DEFAULT_NOTES,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PHOTOS,
  DEFAULT_RECORDINGS,
  DEFAULT_SETTINGS,
  DEFAULT_TRACKS,
} from './data/defaults';
import type {
  AlarmItem,
  AppId,
  CalcHistoryEntry,
  CalendarEvent,
  ChatThread,
  GalleryPhoto,
  MusicTrack,
  NoteItem,
  NotificationItem,
  RecordingItem,
  SystemSettings,
} from './types';
import {
  playHapticTick,
  playLockClick,
  setMasterVolume,
  startAmbientSynth,
  stopAmbientSynth,
} from './utils/audioSynth';
import { loadState, saveState } from './utils/persistence';

export default function App() {
  // System & navigation state
  const [settings, setSettings] = useState<SystemSettings>(() =>
    loadState('settings', DEFAULT_SETTINGS)
  );
  const [screenMode, setScreenMode] = useState<'active' | 'sleep' | 'lock' | 'pin'>('lock');
  const [powerMode, setPowerMode] = useState<'on' | 'shutting_down' | 'restarting' | 'booting' | 'off'>('on');
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);
  const powerHoldTimer = useRef<number | null>(null);
  const powerLongFired = useRef(false);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [appHistory, setAppHistory] = useState<AppId[]>([]);
  const [recentApps, setRecentApps] = useState<AppId[]>(['calculator', 'calendar', 'music', 'messages']);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date(2026, 11, 27, 9, 30, 38));

  // Hardware capacitive button backlight glow feedback
  const [pressedBtn, setPressedBtn] = useState<'recents' | 'home' | 'back' | null>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [keyboardTarget, setKeyboardTarget] = useState<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);

  // Hardware volume state
  const [volume, setVolume] = useState<number>(() => loadState('volume', 70));
  const [volumeHudVisible, setVolumeHudVisible] = useState(false);
  const volumeHideTimer = useRef<number | null>(null);

  // Persistent app data
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEFAULT_NOTIFICATIONS);
  const [calcHistory, setCalcHistory] = useState<CalcHistoryEntry[]>(() =>
    loadState('calc_history', DEFAULT_CALC_HISTORY)
  );
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    loadState('calendar_events', DEFAULT_EVENTS)
  );
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    loadState('notes', DEFAULT_NOTES)
  );
  const [chats, setChats] = useState<ChatThread[]>(() =>
    loadState('chats', DEFAULT_CHATS)
  );
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() =>
    loadState('photos', DEFAULT_PHOTOS)
  );
  const [recordings, setRecordings] = useState<RecordingItem[]>(() =>
    loadState('recordings', DEFAULT_RECORDINGS)
  );
  const [alarms, setAlarms] = useState<AlarmItem[]>(() =>
    loadState('alarms', DEFAULT_ALARMS)
  );

  // Global Music state (synced between Music app & Notification Shade)
  const [tracks, setTracks] = useState<MusicTrack[]>(DEFAULT_TRACKS);
  const [currentTrackIdx, setCurrentTrackIdx] = useState<number>(() =>
    loadState('music_track_idx', 0)
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackProgress, setTrackProgress] = useState<number>(() =>
    loadState('music_progress', 102)
  );
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Keep localStorage in sync
  useEffect(() => saveState('settings', settings), [settings]);
  useEffect(() => saveState('volume', volume), [volume]);
  useEffect(() => saveState('calc_history', calcHistory), [calcHistory]);
  useEffect(() => saveState('calendar_events', events), [events]);
  useEffect(() => saveState('notes', notes), [notes]);
  useEffect(() => saveState('chats', chats), [chats]);
  useEffect(() => saveState('photos', photos.slice(0, 24)), [photos]);
  useEffect(() => saveState('recordings', recordings), [recordings]);
  useEffect(() => saveState('alarms', alarms), [alarms]);
  useEffect(() => saveState('music_track_idx', currentTrackIdx), [currentTrackIdx]);
  useEffect(() => saveState('music_progress', Math.floor(trackProgress)), [trackProgress]);

  // Apply volume to Web Audio synth + HTML5 audio element
  useEffect(() => {
    setMasterVolume(settings.dnd ? 0 : volume);
    if (audioElRef.current) {
      audioElRef.current.volume = settings.dnd ? 0 : volume / 100;
    }
  }, [volume, settings.dnd]);

  // Apply Material You palette & Tailwind v4 dark class to documentElement
  useEffect(() => {
    document.documentElement.setAttribute('data-palette', settings.palette);
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.palette, settings.darkMode]);

  // Auto-open On-Screen Keyboard when any text input inside the tablet display gets focus
  useEffect(() => {
    const root = screenRef.current;
    if (!root) return;

    const isTextField = (el: EventTarget | null): el is HTMLInputElement | HTMLTextAreaElement => {
      if (el instanceof HTMLTextAreaElement) return true;
      if (el instanceof HTMLInputElement) {
        const t = (el.type || 'text').toLowerCase();
        return t === 'text' || t === 'search' || t === 'email' || t === 'tel' || t === 'url' || t === 'password';
      }
      return false;
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isTextField(e.target)) {
        setKeyboardTarget(e.target);
      }
    };

    const handleFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget;
      if (!isTextField(next)) {
        window.setTimeout(() => {
          const active = document.activeElement;
          if (!root.contains(active) || !isTextField(active)) {
            setKeyboardTarget(null);
          }
        }, 80);
      }
    };

    root.addEventListener('focusin', handleFocusIn);
    root.addEventListener('focusout', handleFocusOut);
    return () => {
      root.removeEventListener('focusin', handleFocusIn);
      root.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  // Clock ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      if (settings.useLiveClock) {
        setNow(new Date());
      } else {
        setNow((prev) => new Date(prev.getTime() + 1000));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [settings.useLiveClock]);

  const timeLabel = useMemo(() => {
    if (!settings.useLiveClock) return '09:30';
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }, [now, settings.useLiveClock]);

  const currentTrack = tracks[currentTrackIdx] ?? tracks[0];

  // Music playback engine
  useEffect(() => {
    const audioEl = audioElRef.current;
    if (!currentTrack) return;

    if (isPlaying) {
      if (currentTrack.objectUrl && audioEl) {
        stopAmbientSynth();
        if (audioEl.src !== currentTrack.objectUrl) {
          audioEl.src = currentTrack.objectUrl;
        }
        void audioEl.play().catch(() => {});
      } else {
        if (audioEl) audioEl.pause();
        startAmbientSynth(currentTrack.synthFreqs);
      }
    } else {
      stopAmbientSynth();
      if (audioEl) audioEl.pause();
    }

    return () => {
      if (!isPlaying) stopAmbientSynth();
    };
  }, [isPlaying, currentTrack]);

  // Progress timer for synth tracks
  useEffect(() => {
    if (!isPlaying || currentTrack?.objectUrl) return;
    const id = window.setInterval(() => {
      setTrackProgress((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeat) return 0;
          setCurrentTrackIdx((idx) =>
            shuffle ? Math.floor(Math.random() * tracks.length) : (idx + 1) % tracks.length
          );
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack, repeat, shuffle, tracks.length]);

  const pulseBtn = useCallback((btn: 'recents' | 'home' | 'back') => {
    setPressedBtn(btn);
    playHapticTick();
    window.setTimeout(() => setPressedBtn((cur) => (cur === btn ? null : cur)), 200);
  }, []);

  const showVolumeHud = useCallback(() => {
    setVolumeHudVisible(true);
    if (volumeHideTimer.current !== null) {
      window.clearTimeout(volumeHideTimer.current);
    }
    volumeHideTimer.current = window.setTimeout(() => {
      setVolumeHudVisible(false);
    }, 2200);
  }, []);

  const handleVolumeStep = useCallback(
    (delta: number) => {
      playHapticTick();
      setVolume((v) => Math.max(0, Math.min(100, v + delta)));
      showVolumeHud();
    },
    [showVolumeHud]
  );

  const startBootSequence = useCallback(() => {
    playLockClick();
    setPowerMenuOpen(false);
    setShadeOpen(false);
    setRecentsOpen(false);
    setActiveApp(null);
    setAppHistory([]);
    setKeyboardTarget(null);
    setPowerMode('booting');
    window.setTimeout(() => {
      setScreenMode('lock');
      setPowerMode('on');
    }, 2200);
  }, []);

  const handlePowerOff = useCallback(() => {
    playLockClick();
    setPowerMenuOpen(false);
    setShadeOpen(false);
    setRecentsOpen(false);
    setKeyboardTarget(null);
    setIsPlaying(false);
    stopAmbientSynth();
    setPowerMode('shutting_down');
    window.setTimeout(() => {
      setPowerMode('off');
    }, 1500);
  }, []);

  const handleRestart = useCallback(() => {
    playLockClick();
    setPowerMenuOpen(false);
    setShadeOpen(false);
    setRecentsOpen(false);
    setKeyboardTarget(null);
    setIsPlaying(false);
    stopAmbientSynth();
    setPowerMode('restarting');
    window.setTimeout(() => {
      setActiveApp(null);
      setAppHistory([]);
      setPowerMode('booting');
      window.setTimeout(() => {
        setScreenMode('lock');
        setPowerMode('on');
      }, 2200);
    }, 1300);
  }, []);

  const handlePowerDown = useCallback(() => {
    powerLongFired.current = false;
    if (powerHoldTimer.current !== null) {
      window.clearTimeout(powerHoldTimer.current);
    }
    powerHoldTimer.current = window.setTimeout(() => {
      powerLongFired.current = true;
      playHapticTick();
      if (powerMode === 'off') {
        startBootSequence();
      } else if (powerMode === 'on') {
        keyboardTarget?.blur();
        setKeyboardTarget(null);
        setPowerMenuOpen(true);
      }
    }, 520);
  }, [powerMode, keyboardTarget, startBootSequence]);

  const handlePowerUp = useCallback(() => {
    if (powerHoldTimer.current !== null) {
      window.clearTimeout(powerHoldTimer.current);
      powerHoldTimer.current = null;
    }
    if (powerLongFired.current) return;

    playLockClick();
    playHapticTick();
    if (powerMode === 'off') {
      startBootSequence();
      return;
    }
    if (powerMode !== 'on') return;
    if (powerMenuOpen) {
      setPowerMenuOpen(false);
      return;
    }
    keyboardTarget?.blur();
    setKeyboardTarget(null);
    setShadeOpen(false);
    setRecentsOpen(false);
    setScreenMode((prev) => (prev === 'sleep' ? 'lock' : 'sleep'));
  }, [powerMode, powerMenuOpen, keyboardTarget, startBootSequence]);

  const cancelPowerHold = useCallback(() => {
    if (powerHoldTimer.current !== null) {
      window.clearTimeout(powerHoldTimer.current);
      powerHoldTimer.current = null;
    }
  }, []);

  const updateSettings = useCallback((patch: Partial<SystemSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const openApp = useCallback(
    (id: AppId) => {
      playHapticTick();
      keyboardTarget?.blur();
      setKeyboardTarget(null);
      setScreenMode('active');
      setShadeOpen(false);
      setRecentsOpen(false);
      if (activeApp && activeApp !== id) {
        setAppHistory((prev) => [...prev.slice(-6), activeApp]);
      }
      setActiveApp(id);
      setRecentApps((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 8));
    },
    [activeApp, keyboardTarget]
  );

  // Hardware Center Oval Home Button
  const handleHomeButton = useCallback(() => {
    pulseBtn('home');
    if (powerMode !== 'on') return;
    playLockClick();
    setPowerMenuOpen(false);
    keyboardTarget?.blur();
    setKeyboardTarget(null);
    if (screenMode === 'sleep') {
      setScreenMode('lock');
      return;
    }
    if (screenMode === 'lock') {
      setScreenMode('pin');
      return;
    }
    if (screenMode === 'pin') {
      return;
    }
    setVolumeHudVisible(false);
    setShadeOpen(false);
    setRecentsOpen(false);
    setActiveApp(null);
    setAppHistory([]);
  }, [pulseBtn, powerMode, screenMode, keyboardTarget]);

  // Hardware Left Capacitive Recents Button
  const handleRecentsButton = useCallback(() => {
    pulseBtn('recents');
    if (powerMode !== 'on') return;
    setPowerMenuOpen(false);
    keyboardTarget?.blur();
    setKeyboardTarget(null);
    if (screenMode !== 'active') return;
    setVolumeHudVisible(false);
    setShadeOpen(false);
    setRecentsOpen((v) => !v);
  }, [pulseBtn, powerMode, screenMode, keyboardTarget]);

  // Hardware Right Capacitive Back Button
  const handleBackButton = useCallback(() => {
    pulseBtn('back');
    if (powerMode !== 'on') return;
    if (powerMenuOpen) {
      setPowerMenuOpen(false);
      return;
    }
    if (keyboardTarget) {
      keyboardTarget.blur();
      setKeyboardTarget(null);
      return;
    }
    if (screenMode === 'pin') {
      setScreenMode('lock');
      return;
    }
    if (screenMode === 'lock') {
      setScreenMode('sleep');
      return;
    }
    if (screenMode !== 'active') return;
    if (volumeHudVisible) {
      setVolumeHudVisible(false);
      return;
    }
    if (shadeOpen) {
      setShadeOpen(false);
      return;
    }
    if (recentsOpen) {
      setRecentsOpen(false);
      return;
    }
    if (appHistory.length > 0) {
      const prev = appHistory[appHistory.length - 1];
      setAppHistory((h) => h.slice(0, -1));
      setActiveApp(prev);
      return;
    }
    if (activeApp !== null) {
      setActiveApp(null);
    }
  }, [pulseBtn, screenMode, volumeHudVisible, shadeOpen, recentsOpen, appHistory, activeApp]);

  const handleNextTrack = useCallback(() => {
    setTrackProgress(0);
    setCurrentTrackIdx((idx) =>
      shuffle ? Math.floor(Math.random() * tracks.length) : (idx + 1) % tracks.length
    );
  }, [shuffle, tracks.length]);

  const handlePrevTrack = useCallback(() => {
    setTrackProgress(0);
    setCurrentTrackIdx((idx) => (idx - 1 + tracks.length) % tracks.length);
  }, [tracks.length]);

  const handleSeek = useCallback(
    (sec: number) => {
      setTrackProgress(sec);
      if (currentTrack?.objectUrl && audioElRef.current) {
        audioElRef.current.currentTime = sec;
      }
    },
    [currentTrack]
  );

  const handleAddLocalTracks = useCallback((fileList: FileList) => {
    const audioFiles = Array.from(fileList).filter((f) => f.type.startsWith('audio/'));
    if (audioFiles.length === 0) return;
    const artKeys: MusicTrack['artKey'][] = ['dunes', 'neon', 'summer', 'autumn'];
    const imported: MusicTrack[] = audioFiles.map((file, idx) => ({
      id: `local_${Date.now()}_${idx}`,
      title: file.name.replace(/\.[^.]+$/, ''),
      artist: 'Локальный файл',
      album: 'Устройство',
      durationSec: 210,
      artKey: artKeys[idx % artKeys.length],
      objectUrl: URL.createObjectURL(file),
      synthFreqs: [],
      lyrics: ['Локальный аудиофайл, загруженный с устройства.'],
    }));
    setTracks((prev) => [...imported, ...prev]);
    setCurrentTrackIdx(0);
    setTrackProgress(0);
    setIsPlaying(true);
  }, []);

  const lightStatusBar =
    screenMode === 'lock' ||
    screenMode === 'pin' ||
    (!shadeOpen && (activeApp === null || activeApp === 'camera'));
  const brightnessOpacity = Math.max(0, (100 - settings.brightness) * 0.0068);

  return (
    <div className="relative h-screen w-screen flex items-center justify-center overflow-hidden bg-[var(--os-desk)] p-2 sm:p-4 select-none">
      {/* Studio desk lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: settings.darkMode
            ? 'radial-gradient(circle at 50% 40%, rgba(200,109,81,0.12), rgba(14,12,11,0.92) 65%)'
            : 'radial-gradient(circle at 50% 30%, rgba(255,249,242,0.92), rgba(214,207,196,0.5) 75%)',
        }}
      />

      {/* Hidden HTML5 audio element for local music files */}
      <audio
        ref={audioElRef}
        onTimeUpdate={(e) => setTrackProgress(e.currentTarget.currentTime)}
        onEnded={handleNextTrack}
      />

      {/* Authentic 7-inch White Tablet Shell (10:16 / 800x1280 proportions) */}
      <div className="relative flex items-center justify-center h-[min(96vh,900px)] max-w-[96vw]">
        {/* Flashlight ambient halo */}
        {settings.flashlight && (
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[240px] rounded-full bg-[#fff5d6]/65 blur-3xl pointer-events-none"
          />
        )}

        {/* Right-edge physical Power & Volume Rocker */}
        <div className="hidden sm:flex flex-col gap-3 absolute -right-[5px] top-[156px] z-0">
          <button
            type="button"
            onPointerDown={handlePowerDown}
            onPointerUp={handlePowerUp}
            onPointerLeave={cancelPowerHold}
            onPointerCancel={cancelPowerHold}
            title="Клик: блокировка · Зажатие: меню питания"
            aria-label="Power button"
            className="w-[7px] h-12 rounded-r-[3px] bg-gradient-to-r from-[#8f8f93] via-[#d8d8dc] to-[#b8b8be] shadow-md hover:brightness-110 active:translate-x-[-2px] transition-transform cursor-pointer touch-none"
          />
          <div className="flex flex-col mt-2 rounded-r-[3px] overflow-hidden shadow-md">
            <button
              type="button"
              onClick={() => handleVolumeStep(10)}
              title="Громче"
              aria-label="Volume up"
              className="w-[6px] h-12 bg-gradient-to-r from-[#8f8f93] via-[#d8d8dc] to-[#b8b8be] hover:brightness-110 active:translate-x-[-2px] transition-transform cursor-pointer border-b border-black/15"
            />
            <button
              type="button"
              onClick={() => handleVolumeStep(-10)}
              title="Тише"
              aria-label="Volume down"
              className="w-[6px] h-12 bg-gradient-to-r from-[#8f8f93] via-[#d8d8dc] to-[#b8b8be] hover:brightness-110 active:translate-x-[-2px] transition-transform cursor-pointer"
            />
          </div>
        </div>

        {/* Metallic outer edge + crisp white classic 7" tablet bezel */}
        <div className="relative z-10 h-full aspect-[10/16] rounded-[34px] p-[3px] bg-gradient-to-b from-[#3f3f42] via-[#27272a] to-[#323236] shadow-[0_30px_70px_-16px_rgba(24,20,18,0.42),0_10px_28px_-10px_rgba(24,20,18,0.22)]">
          <div className="w-full h-full rounded-[31px] bg-gradient-to-b from-[#f4f2f4] via-[#eeebef] to-[#e9e6ea] flex flex-col items-center px-[18px] sm:px-[24px] py-[10px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.85)]">
            {/* TOP WHITE BEZEL: Proximity Sensor, Earpiece Speaker Grill, Front Camera */}
            <div className="w-full h-[54px] shrink-0 flex flex-col items-center justify-center gap-1.5 select-none">
              <div className="flex items-center justify-center gap-5">
                {/* Proximity Sensor */}
                <div className="w-2 h-2 rounded-full bg-[#2a272a] shadow-inner opacity-70" />
                {/* Earpiece speaker grill */}
                <div className="w-16 h-[5px] rounded-full bg-gradient-to-b from-[#504d52] to-[#2e2c30] shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]" />
                {/* Front Camera Lens */}
                <div className="w-3 h-3 rounded-full bg-[#1a1a1f] ring-1 ring-[#b8b4ba] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2e3d56]" />
                </div>
              </div>
              <span className="font-display text-[11px] font-bold tracking-[0.26em] text-[#454148]/85 leading-none">
                SAMSUNG
              </span>
            </div>

            {/* 7-INCH (10:16) DISPLAY PANEL — fingertip touch cursor + ripple */}
            <div
              ref={screenRef}
              onPointerDown={(e) => {
                const rect = screenRef.current?.getBoundingClientRect();
                if (!rect) return;
                const id = Date.now() + Math.random();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
                window.setTimeout(() => {
                  setRipples((prev) => prev.filter((r) => r.id !== id));
                }, 380);
              }}
              className="touch-screen relative flex-1 w-full rounded-[5px] overflow-hidden bg-[var(--os-canvas)] ring-2 ring-[#1c1a1c] shadow-[inset_0_0_6px_rgba(0,0,0,0.3)]"
            >
              {/* Persistent Home Screen */}
              <HomeScreen
                settings={settings}
                now={now}
                events={events}
                notes={notes}
                onOpenApp={openApp}
                onOpenShade={() => {
                  setRecentsOpen(false);
                  setShadeOpen(true);
                }}
                onOpenRecents={handleRecentsButton}
              />

              {/* Active App Layer — auto-resizes above OnScreenKeyboard like Android adjustResize */}
              {activeApp && (
                <div
                  key={activeApp}
                  style={{ bottom: keyboardTarget && screenMode === 'active' ? 204 : 0 }}
                  className="absolute inset-x-0 top-0 z-20 animate-app-launch overflow-hidden transition-[bottom] duration-200"
                >
                  {activeApp === 'calculator' && (
                    <CalculatorApp
                      history={calcHistory}
                      onAddHistory={(entry) => setCalcHistory((prev) => [entry, ...prev].slice(0, 20))}
                      onClearHistory={() => setCalcHistory([])}
                    />
                  )}
                  {activeApp === 'clock' && (
                    <ClockTimerApp
                      now={now}
                      alarms={alarms}
                      onToggleAlarm={(id) =>
                        setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)))
                      }
                      onAddAlarm={(alarm) => setAlarms((prev) => [...prev, alarm])}
                    />
                  )}
                  {activeApp === 'recorder' && (
                    <RecorderApp
                      recordings={recordings}
                      onSaveRecording={(rec) => setRecordings((prev) => [rec, ...prev])}
                      onDeleteRecording={(id) => setRecordings((prev) => prev.filter((r) => r.id !== id))}
                    />
                  )}
                  {activeApp === 'calendar' && (
                    <CalendarApp
                      events={events}
                      onAddEvent={(ev) => setEvents((prev) => [...prev, ev])}
                      onDeleteEvent={(id) => setEvents((prev) => prev.filter((e) => e.id !== id))}
                    />
                  )}
                  {activeApp === 'music' && (
                    <MusicApp
                      tracks={tracks}
                      currentTrackIdx={currentTrackIdx}
                      isPlaying={isPlaying}
                      progress={trackProgress}
                      shuffle={shuffle}
                      repeat={repeat}
                      onSelectTrack={(idx) => {
                        setCurrentTrackIdx(idx);
                        setTrackProgress(0);
                        setIsPlaying(true);
                      }}
                      onTogglePlay={() => setIsPlaying((v) => !v)}
                      onNext={handleNextTrack}
                      onPrev={handlePrevTrack}
                      onSeek={handleSeek}
                      onToggleShuffle={() => setShuffle((v) => !v)}
                      onToggleRepeat={() => setRepeat((v) => !v)}
                      onAddLocalTracks={handleAddLocalTracks}
                    />
                  )}
                  {activeApp === 'messages' && (
                    <MessagesApp
                      chats={chats}
                      onSendMessage={(threadId, text) =>
                        setChats((prev) =>
                          prev.map((c) =>
                            c.id === threadId
                              ? {
                                  ...c,
                                  messages: [
                                    ...c.messages,
                                    {
                                      id: `msg_${Date.now()}`,
                                      fromMe: true,
                                      text,
                                      time: timeLabel,
                                    },
                                  ],
                                }
                              : c
                          )
                        )
                      }
                      onMarkRead={(threadId) =>
                        setChats((prev) =>
                          prev.map((c) => (c.id === threadId ? { ...c, unreadCount: 0 } : c))
                        )
                      }
                    />
                  )}
                  {activeApp === 'camera' && (
                    <CameraApp
                      latestPhoto={photos[0]}
                      onCapturePhoto={(photo) => setPhotos((prev) => [photo, ...prev])}
                      onOpenGallery={() => openApp('gallery')}
                    />
                  )}
                  {activeApp === 'gallery' && (
                    <GalleryApp
                      photos={photos}
                      onToggleFavorite={(id) =>
                        setPhotos((prev) =>
                          prev.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p))
                        )
                      }
                      onDeletePhoto={(id) => setPhotos((prev) => prev.filter((p) => p.id !== id))}
                    />
                  )}
                  {activeApp === 'notes' && (
                    <NotesApp
                      notes={notes}
                      onSaveNote={(note) =>
                        setNotes((prev) => {
                          const exists = prev.some((n) => n.id === note.id);
                          return exists
                            ? prev.map((n) => (n.id === note.id ? note : n))
                            : [note, ...prev];
                        })
                      }
                      onDeleteNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
                    />
                  )}
                  {activeApp === 'files' && <FilesApp files={DEFAULT_FILES} />}
                  {activeApp === 'settings' && (
                    <SettingsApp settings={settings} onUpdateSettings={updateSettings} />
                  )}
                  {activeApp === 'phone' && <PhoneApp />}
                </div>
              )}

              {/* Recents / App Switcher Carousel */}
              <RecentsSwitcher
                open={recentsOpen}
                recentApps={recentApps}
                onSelectApp={openApp}
                onCloseApp={(id) => setRecentApps((prev) => prev.filter((x) => x !== id))}
                onCloseAll={() => {
                  setRecentApps([]);
                  setActiveApp(null);
                  setRecentsOpen(false);
                }}
                onDismiss={() => setRecentsOpen(false)}
              />

              {/* Notification Shade & Quick Settings */}
              <NotificationShade
                open={shadeOpen}
                onClose={() => setShadeOpen(false)}
                settings={settings}
                onUpdateSettings={updateSettings}
                notifications={notifications}
                onClearNotifications={() => setNotifications([])}
                onDismissNotification={(id) =>
                  setNotifications((prev) => prev.filter((n) => n.id !== id))
                }
                onOpenApp={openApp}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                trackProgress={trackProgress}
                onTogglePlay={() => setIsPlaying((v) => !v)}
                onNextTrack={handleNextTrack}
                onSeekTrack={handleSeek}
              />

              {/* Classic Tablet Status Bar (no punch-hole) */}
              {screenMode !== 'sleep' && (
                <StatusBar
                  timeLabel={timeLabel}
                  lightContent={lightStatusBar}
                  settings={settings}
                  onOpenShade={() => {
                    if (screenMode === 'active') {
                      playHapticTick();
                      setRecentsOpen(false);
                      setShadeOpen((v) => !v);
                    }
                  }}
                />
              )}

              {/* Hardware Volume HUD */}
              <VolumeHud
                visible={volumeHudVisible && screenMode !== 'sleep'}
                volume={volume}
                dnd={settings.dnd}
                onChangeVolume={(val) => {
                  setVolume(val);
                  showVolumeHud();
                }}
                onToggleDnd={() => {
                  updateSettings({ dnd: !settings.dnd });
                  showVolumeHud();
                }}
              />

              {/* On-Screen Material You Gboard Keyboard */}
              <OnScreenKeyboard
                visible={Boolean(keyboardTarget) && screenMode === 'active'}
                targetEl={keyboardTarget}
                onDismiss={() => {
                  keyboardTarget?.blur();
                  setKeyboardTarget(null);
                }}
              />

              {/* Plain Black Screen-Off Sleep State (no AOD) */}
              {screenMode === 'sleep' && (
                <button
                  type="button"
                  onClick={() => {
                    playLockClick();
                    setScreenMode('lock');
                  }}
                  aria-label="Разбудить экран"
                  className="absolute inset-0 z-[55] bg-black cursor-pointer"
                />
              )}

              {/* Lock Screen / PIN Password Menu */}
              {(screenMode === 'lock' || screenMode === 'pin') && (
                <LockScreen
                  mode={screenMode}
                  timeLabel={timeLabel}
                  settings={settings}
                  notifications={notifications}
                  onOpenPin={() => setScreenMode('pin')}
                  onBackToLock={() => setScreenMode('lock')}
                  onUnlock={() => {
                    playLockClick();
                    setScreenMode('active');
                  }}
                  onOpenCamera={() => openApp('camera')}
                  onToggleFlashlight={() => updateSettings({ flashlight: !settings.flashlight })}
                />
              )}

              {/* Power Menu (Hold Power Button) */}
              <PowerMenu
                visible={powerMenuOpen && powerMode === 'on'}
                onPowerOff={handlePowerOff}
                onRestart={handleRestart}
                onLock={() => {
                  setPowerMenuOpen(false);
                  setScreenMode('sleep');
                }}
                onClose={() => setPowerMenuOpen(false)}
              />

              {/* Shutting Down / Restarting / Booting / Off Overlay */}
              {powerMode !== 'on' && (
                <PowerTransitionOverlay
                  mode={powerMode}
                  onBootTrigger={startBootSequence}
                />
              )}

              {/* Subtle display glass reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[59]"
                style={{
                  background:
                    'linear-gradient(128deg, rgba(255,255,255,0.06) 0%, transparent 30%, transparent 74%, rgba(255,255,255,0.02) 100%)',
                }}
              />

              {/* Live fingertip touch ripples */}
              {ripples.map((r) => (
                <span
                  key={r.id}
                  aria-hidden="true"
                  style={{ left: r.x, top: r.y }}
                  className="pointer-events-none absolute z-[65] w-10 h-10 rounded-full border-2 border-white/75 bg-[var(--os-accent)]/25 animate-touch-ripple"
                />
              ))}

              {/* Screen Brightness Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[60] bg-black transition-opacity duration-150"
                style={{ opacity: brightnessOpacity }}
              />
            </div>

            {/* BOTTOM WHITE BEZEL: 3 REAL FUNCTIONAL HARDWARE / CAPACITIVE BUTTONS */}
            <div className="w-full h-[54px] shrink-0 grid grid-cols-3 items-center px-6 select-none">
              {/* Left Capacitive Button: Recents / Overview */}
              <button
                type="button"
                onClick={handleRecentsButton}
                aria-label="Недавние приложения"
                title="Недавние приложения"
                className="mx-auto w-14 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group"
              >
                <svg
                  viewBox="0 0 24 20"
                  className={`w-[21px] h-[17px] transition-all duration-150 ${
                    pressedBtn === 'recents' || recentsOpen
                      ? 'stroke-[#c86d51] drop-shadow-[0_0_5px_rgba(200,109,81,0.55)]'
                      : 'stroke-[#6c676f] group-hover:stroke-[#3a363c]'
                  }`}
                  fill="none"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="6" width="14" height="11" rx="2" />
                  <path d="M7 6V4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 21 4v9a1.5 1.5 0 0 1-1.5 1.5H17" />
                </svg>
              </button>

              {/* Center Physical Oval Home Button */}
              <button
                type="button"
                onClick={handleHomeButton}
                onDoubleClick={handleRecentsButton}
                aria-label="Домой"
                title="Домой (двойное нажатие: Недавние)"
                className={`mx-auto w-[72px] h-[25px] rounded-full border-[2px] border-[#b7b3ba] bg-gradient-to-b from-[#f9f8fa] to-[#e4e1e6] shadow-[0_2px_4px_rgba(0,0,0,0.12),inset_0_1px_1px_rgba(255,255,255,0.95)] cursor-pointer transition-all duration-100 hover:brightness-[0.98] ${
                  pressedBtn === 'home'
                    ? 'scale-[0.94] shadow-[inset_0_2px_4px_rgba(0,0,0,0.16)]'
                    : 'active:scale-[0.94]'
                }`}
              />

              {/* Right Capacitive Button: Back */}
              <button
                type="button"
                onClick={handleBackButton}
                aria-label="Назад"
                title="Назад"
                className="mx-auto w-14 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-150 active:scale-90 group"
              >
                <svg
                  viewBox="0 0 24 20"
                  className={`w-[21px] h-[17px] transition-all duration-150 ${
                    pressedBtn === 'back'
                      ? 'stroke-[#c86d51] drop-shadow-[0_0_5px_rgba(200,109,81,0.55)]'
                      : 'stroke-[#6c676f] group-hover:stroke-[#3a363c]'
                  }`}
                  fill="none"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 14H15.5a4 4 0 0 0 0-8H6" />
                  <path d="M9 3 5 6l4 3" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
