import {
  ArrowLeft,
  Cast,
  ChevronDown,
  FolderOpen,
  Heart,
  Library,
  ListMusic,
  Mic,
  MoreVertical,
  Music,
  Pause,
  Play,
  Repeat,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  TextQuote,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { MusicTrack } from '../../types';
import { formatTimeMMSS } from '../../utils/persistence';
import { AlbumArt, MusicFolderIllustration, UserAvatar } from '../Artwork';

interface MusicAppProps {
  tracks: MusicTrack[];
  currentTrackIdx: number;
  isPlaying: boolean;
  progress: number;
  shuffle: boolean;
  repeat: boolean;
  onSelectTrack: (idx: number) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (sec: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onAddLocalTracks: (files: FileList) => void;
}

export function MusicApp({
  tracks,
  currentTrackIdx,
  isPlaying,
  progress,
  shuffle,
  repeat,
  onSelectTrack,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onToggleShuffle,
  onToggleRepeat,
  onAddLocalTracks,
}: MusicAppProps) {
  const [screen, setScreen] = useState<'library' | 'picker' | 'now_playing'>('library');
  const [chip, setChip] = useState<'Треки' | 'Плейлисты' | 'Альбомы' | 'Папки'>('Треки');
  const [search, setSearch] = useState('');
  const [likedIds, setLikedIds] = useState<string[]>(['t1']);
  const [panel, setPanel] = useState<'none' | 'lyrics' | 'queue'>('none');
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  const track = tracks[currentTrackIdx] ?? tracks[0];
  const filteredTracks = tracks.filter(
    (t) =>
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.artist.toLowerCase().includes(search.toLowerCase())
  );

  const triggerFolderPick = () => {
    folderInputRef.current?.click();
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddLocalTracks(e.target.files);
      setScreen('library');
    }
  };

  // Hidden folder picker input (webkitdirectory)
  const fileInput = (
    <input
      ref={folderInputRef}
      type="file"
      accept="audio/*"
      multiple
      onChange={handleFiles}
      className="hidden"
      {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
    />
  );

  if (screen === 'picker') {
    return (
      <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-10 px-6">
        {fileInput}
        <div className="flex items-center justify-between py-2">
          <button
            onClick={() => setScreen('library')}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
            aria-label="Back to library"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-display text-[15px] font-medium">Music • Музыка</span>
          <span className="w-9" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <MusicFolderIllustration />
          <h2 className="font-display text-[22px] font-semibold mt-4 mb-2">
            Где ваша музыка?
          </h2>
          <p className="text-[12.5px] leading-relaxed text-[var(--os-ink-muted)] max-w-[260px]">
            Выберите папку на устройстве, чтобы плеер мог найти ваши аудиофайлы. Мы сканируем музыку только в выбранном месте.
          </p>

          <button
            onClick={triggerFolderPick}
            className="mt-8 w-full max-w-[250px] h-12 rounded-full bg-[var(--os-accent-deep)] text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition cursor-pointer"
          >
            <FolderOpen className="w-4 h-4" />
            <span>Выбрать папку</span>
          </button>

          <button
            onClick={() => setScreen('library')}
            className="mt-4 text-[13px] font-medium text-[var(--os-accent-deep)] hover:underline cursor-pointer"
          >
            Сканировать всё устройство
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'now_playing' && track) {
    const liked = likedIds.includes(track.id);
    const pct = track.durationSec > 0 ? Math.min(100, (progress / track.durationSec) * 100) : 0;

    return (
      <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-8 px-6 animate-sheet-up">
        {fileInput}
        {/* Header */}
        <div className="flex items-center justify-between py-2 mb-3">
          <button
            onClick={() => setScreen('library')}
            aria-label="Collapse player"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
          <span className="font-display text-[14.5px] font-medium">Сейчас играет</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setScreen('picker')}
              title="Выбрать папку с музыкой"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
            >
              <Cast className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPanel(panel === 'queue' ? 'none' : 'queue')}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Album art or Lyrics/Queue panel */}
        {panel === 'none' ? (
          <div className="w-full aspect-square rounded-[28px] overflow-hidden shadow-[0_18px_36px_-14px_rgba(168,82,56,0.38)] mb-6">
            <AlbumArt artKey={track.artKey} />
          </div>
        ) : (
          <div className="w-full aspect-square rounded-[28px] bg-[var(--os-surface)] p-5 mb-6 overflow-y-auto no-scrollbar">
            <h3 className="font-display text-[14px] font-semibold text-[var(--os-accent-deep)] mb-3">
              {panel === 'lyrics' ? 'Текст песни' : 'Очередь воспроизведения'}
            </h3>
            {panel === 'lyrics' ? (
              <div className="space-y-2.5">
                {track.lyrics.map((line, i) => (
                  <p key={i} className="text-[15px] leading-relaxed font-medium text-[var(--os-ink)]/90">
                    {line}
                  </p>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {tracks.map((t, i) => (
                  <button
                    key={t.id}
                    onClick={() => onSelectTrack(i)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left cursor-pointer ${
                      i === currentTrackIdx ? 'bg-[var(--os-accent-soft)]/60' : 'hover:bg-[var(--os-surface-container)]'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0">
                      <AlbumArt artKey={t.artKey} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold truncate">{t.title}</p>
                      <p className="text-[11px] text-[var(--os-ink-muted)] truncate">{t.artist}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Title + Artist + Heart */}
        <div className="flex items-center justify-between mb-4">
          <div className="min-w-0">
            <h2 className="font-display text-[22px] font-semibold truncate">{track.title}</h2>
            <p className="text-[13.5px] text-[var(--os-ink-muted)] truncate">{track.artist}</p>
          </div>
          <button
            onClick={() =>
              setLikedIds((prev) =>
                prev.includes(track.id) ? prev.filter((x) => x !== track.id) : [...prev, track.id]
              )
            }
            aria-label="Favorite track"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer shrink-0"
          >
            <Heart
              className={`w-5 h-5 ${liked ? 'fill-[var(--os-accent)] text-[var(--os-accent)]' : 'text-[var(--os-ink-muted)]'}`}
            />
          </button>
        </div>

        {/* Scrub bar */}
        <div className="mb-5">
          <input
            type="range"
            min={0}
            max={track.durationSec}
            value={Math.min(progress, track.durationSec)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Playback position"
            className="m3-slider w-full"
            style={{
              background: `linear-gradient(to right, var(--os-accent-deep) 0%, var(--os-accent-deep) ${pct}%, var(--os-surface-strong) ${pct}%, var(--os-surface-strong) 100%)`,
            }}
          />
          <div className="flex items-center justify-between text-[11px] text-[var(--os-ink-muted)] font-mono-num mt-1.5">
            <span>{formatTimeMMSS(progress)}</span>
            <span>{formatTimeMMSS(track.durationSec)}</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-between px-1 mb-6">
          <button
            onClick={onToggleShuffle}
            aria-label="Shuffle"
            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
              shuffle ? 'text-[var(--os-accent-deep)] bg-[var(--os-accent-soft)]/50' : 'text-[var(--os-ink-muted)]'
            }`}
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            onClick={onPrev}
            aria-label="Previous"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--os-ink)] hover:bg-[var(--os-surface-container)] cursor-pointer"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-16 h-16 rounded-full bg-[var(--os-accent-deep)] text-white flex items-center justify-center shadow-lg active:scale-90 transition cursor-pointer"
          >
            {isPlaying ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-0.5" />}
          </button>
          <button
            onClick={onNext}
            aria-label="Next"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[var(--os-ink)] hover:bg-[var(--os-surface-container)] cursor-pointer"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
          <button
            onClick={onToggleRepeat}
            aria-label="Repeat"
            className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
              repeat ? 'text-[var(--os-accent-deep)] bg-[var(--os-accent-soft)]/50' : 'text-[var(--os-ink-muted)]'
            }`}
          >
            <Repeat className="w-4 h-4" />
          </button>
        </div>

        {/* Lyrics & Queue bottom pills */}
        <div className="flex items-center gap-2.5 mt-auto">
          <button
            onClick={() => setPanel(panel === 'lyrics' ? 'none' : 'lyrics')}
            className={`h-10 px-4 rounded-full text-[12px] font-medium flex items-center gap-1.5 border cursor-pointer transition ${
              panel === 'lyrics'
                ? 'bg-[var(--os-accent-soft)] border-[var(--os-accent)] text-[var(--os-ink)]'
                : 'bg-[var(--os-surface)] border-[var(--os-surface-border)] text-[var(--os-ink)]'
            }`}
          >
            <TextQuote className="w-3.5 h-3.5" />
            <span>Текст песни</span>
          </button>
          <button
            onClick={() => setPanel(panel === 'queue' ? 'none' : 'queue')}
            className={`h-10 px-4 rounded-full text-[12px] font-medium flex items-center gap-1.5 border cursor-pointer transition ${
              panel === 'queue'
                ? 'bg-[var(--os-accent-soft)] border-[var(--os-accent)] text-[var(--os-ink)]'
                : 'bg-[var(--os-surface)] border-[var(--os-surface-border)] text-[var(--os-ink)]'
            }`}
          >
            <ListMusic className="w-3.5 h-3.5" />
            <span>Очередь</span>
          </button>
        </div>
      </div>
    );
  }

  // Screen 2: Main Library matching reference image 7 center phone
  return (
    <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-11">
      {fileInput}
      {/* Search bar */}
      <div className="px-4 mb-3">
        <div className="h-11 px-4 rounded-full bg-[var(--os-surface-container)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск треков, альбомов..."
            className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--os-ink-muted)]"
          />
          <Mic className="w-4 h-4 text-[var(--os-ink-muted)]" />
          <UserAvatar size={26} />
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="px-4 flex items-center gap-2 overflow-x-auto no-scrollbar mb-4">
        {(['Треки', 'Плейлисты', 'Альбомы', 'Папки'] as const).map((c) => (
          <button
            key={c}
            onClick={() => {
              if (c === 'Папки') setScreen('picker');
              else setChip(c);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition ${
              chip === c
                ? 'bg-[var(--os-accent-soft)] text-[var(--os-ink)]'
                : 'bg-[var(--os-surface-container)]/75 text-[var(--os-ink-muted)]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Scrollable Library */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-3 space-y-5">
        <div>
          <h2 className="font-display text-[15px] font-semibold mb-2.5">Недавно прослушанные</h2>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {tracks.map((t, i) => (
              <button
                key={t.id}
                onClick={() => {
                  onSelectTrack(i);
                  setScreen('now_playing');
                }}
                className="w-[104px] shrink-0 text-left cursor-pointer group"
              >
                <div className="w-[100px] h-[100px] rounded-[20px] overflow-hidden mb-1.5 shadow-sm transition-transform active:scale-[0.95]">
                  <AlbumArt artKey={t.artKey} />
                </div>
                <p className="text-[12px] font-semibold truncate">{t.title}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display text-[15px] font-semibold">Все треки</h2>
            <button
              onClick={() => setScreen('picker')}
              className="text-[11.5px] font-medium text-[var(--os-accent-deep)] cursor-pointer"
            >
              + Папка
            </button>
          </div>
          <div className="space-y-1.5">
            {filteredTracks.map((t) => {
              const idx = tracks.findIndex((x) => x.id === t.id);
              const active = idx === currentTrackIdx;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    onSelectTrack(idx);
                  }}
                  className={`w-full flex items-center gap-3 p-2 rounded-2xl text-left transition cursor-pointer ${
                    active ? 'bg-[var(--os-accent-soft)]/50' : 'hover:bg-[var(--os-surface-container)]/60'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <AlbumArt artKey={t.artKey} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13.5px] font-semibold truncate">{t.title}</p>
                    <p className="text-[11.5px] text-[var(--os-ink-muted)] truncate font-mono-num">
                      {t.artist} · {formatTimeMMSS(t.durationSec)}
                    </p>
                  </div>
                  <MoreVertical className="w-4 h-4 text-[var(--os-ink-muted)] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inline Mini Player Bar docked cleanly above bottom nav */}
      {track && (
        <div className="shrink-0 mx-3 mb-2 rounded-[20px] bg-[var(--os-surface-strong)]/92 p-2.5 flex items-center gap-3 shadow-sm">
          <button
            onClick={() => setScreen('now_playing')}
            className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0">
              <AlbumArt artKey={track.artKey} />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold truncate">{track.title}</p>
              <p className="text-[11px] text-[var(--os-ink-muted)] truncate font-mono-num">
                {track.artist} · {formatTimeMMSS(track.durationSec)}
              </p>
            </div>
          </button>
          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/10 shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>
        </div>
      )}

      {/* Bottom Tabs */}
      <div className="shrink-0 pt-2 pb-3 px-2 bg-[var(--os-surface-container)]/92 flex items-center justify-around">
        {[
          { label: 'Главная', icon: <Music className="w-4 h-4" />, active: true, onClick: () => setScreen('library') },
          { label: 'Библиотека', icon: <Library className="w-4 h-4" />, active: false, onClick: () => setScreen('picker') },
          { label: 'Плейлисты', icon: <ListMusic className="w-4 h-4" />, active: false, onClick: () => setChip('Плейлисты') },
          { label: 'Поиск', icon: <Search className="w-4 h-4" />, active: false, onClick: () => setChip('Треки') },
        ].map((item) => (
          <button
            key={item.label}
            onClick={item.onClick}
            className="flex flex-col items-center gap-1 min-w-[68px] cursor-pointer"
          >
            <span
              className={`w-14 h-7 rounded-full flex items-center justify-center ${
                item.active ? 'bg-[var(--os-accent-soft)] text-[var(--os-ink)]' : 'text-[var(--os-ink-muted)]'
              }`}
            >
              {item.icon}
            </span>
            <span className={`text-[10px] ${item.active ? 'font-semibold text-[var(--os-ink)]' : 'text-[var(--os-ink-muted)]'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
