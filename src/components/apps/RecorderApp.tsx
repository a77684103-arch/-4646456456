import { BookmarkPlus, ListMusic, Mic, Pause, Play, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { RecordingItem } from '../../types';
import { formatTimeMMSS } from '../../utils/persistence';

interface RecorderAppProps {
  recordings: RecordingItem[];
  onSaveRecording: (rec: RecordingItem) => void;
  onDeleteRecording: (id: string) => void;
}

const LIVE_LINES = [
  '...and this is how the new Material You audio recording interface organizes speech into transcripts...',
  '...with live audio waveforms and automatic speaker detection in real-time.',
  '...all recordings stay safely saved locally on your Pixel device.',
];

export function RecorderApp({ recordings, onSaveRecording, onDeleteRecording }: RecorderAppProps) {
  const [isRecording, setIsRecording] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(84); // 01:24 matching reference image 4
  const [phase, setPhase] = useState(0);
  const [bookmarks, setBookmarks] = useState<string[]>(['01:02']);
  const [showList, setShowList] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!isRecording) return;
    const secTimer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    const waveTimer = window.setInterval(() => {
      setPhase((p) => p + 0.14);
    }, 60);
    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(waveTimer);
    };
  }, [isRecording]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1800);
  };

  // Build organic layered wave SVG paths matching reference image 4
  const buildWavePath = (ampScale: number, freq: number, offset: number) => {
    const w = 360;
    const mid = 70;
    const topPts: string[] = [];
    const botPts: string[] = [];
    for (let x = 0; x <= w; x += 6) {
      const norm = x / w;
      const envelope = Math.sin(norm * Math.PI);
      const amp =
        (16 +
          Math.sin(x * freq + phase + offset) * 20 +
          Math.cos(x * (freq * 1.9) - phase * 1.2) * 14) *
        envelope *
        ampScale;
      const h = isRecording ? Math.max(4, Math.abs(amp)) : 5 * envelope + 2;
      topPts.push(`${x},${(mid - h).toFixed(1)}`);
      botPts.unshift(`${x},${(mid + h).toFixed(1)}`);
    }
    return `M ${topPts.join(' L ')} L ${botPts.join(' L ')} Z`;
  };

  const handleSave = () => {
    onSaveRecording({
      id: `rec_${Date.now()}`,
      title: `Запись ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      durationSec: elapsedSec,
      dateLabel: 'Только что',
      bookmarks,
      transcript: [
        { time: '01:02', speaker: 'Speaker 1', text: LIVE_LINES[0] },
        { time: '01:15', speaker: 'Speaker 1', text: LIVE_LINES[1] },
      ],
    });
    setIsRecording(false);
    setElapsedSec(0);
    setBookmarks([]);
    showToast('Аудиозапись сохранена');
  };

  return (
    <div className="relative h-full w-full flex flex-col bg-[#f9e9de] dark:bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-8">
      {/* Header */}
      <div className="px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Mic className="w-4 h-4 text-[var(--os-accent-deep)]" />
          <h1 className="font-display text-[19px] font-medium">Recorder</h1>
        </div>
        <button
          onClick={() => setShowList(true)}
          aria-label="Saved recordings"
          className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer"
        >
          <ListMusic className="w-5 h-5 text-[var(--os-ink-muted)]" />
        </button>
      </div>

      {/* Timer display */}
      <div className="text-center mt-2 mb-3">
        <p className="text-[12.5px] font-medium text-[var(--os-ink-muted)]">
          {isRecording ? 'Recording' : 'Paused'}
        </p>
        <div className="font-display text-[54px] font-medium leading-none tracking-tight mt-1 font-mono-num">
          {formatTimeMMSS(elapsedSec)}
        </div>
        <p className="text-[11.5px] text-[var(--os-ink-muted)] mt-2 flex items-center justify-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-[var(--os-accent)]' : 'bg-[var(--os-ink-muted)]/40'}`} />
          <span>Voice · Standard quality</span>
        </p>
      </div>

      {/* Layered Organic Waveform matching reference image 4 */}
      <div className="w-full h-[140px] flex items-center justify-center my-2">
        <svg viewBox="0 0 360 140" className="w-full h-full" preserveAspectRatio="none">
          <path d={buildWavePath(1.15, 0.045, 0.8)} fill="var(--os-secondary)" opacity="0.65" />
          <path d={buildWavePath(1.0, 0.055, 2.2)} fill="#f3b69f" opacity="0.72" />
          <path d={buildWavePath(0.78, 0.068, 0)} fill="var(--os-accent)" opacity="0.9" />
        </svg>
      </div>

      {/* Live Transcript Card */}
      <div className="mx-4 flex-1 rounded-[26px] bg-[var(--os-surface)]/90 p-4 overflow-y-auto no-scrollbar space-y-3.5 shadow-[0_1px_3px_rgba(43,33,30,0.05)]">
        <div>
          <p className="text-[11px] font-medium text-[var(--os-ink-muted)] font-mono-num mb-1">
            01:02 - Speaker 1
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--os-ink)]">
            {LIVE_LINES[0]}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-[var(--os-ink-muted)] font-mono-num mb-1">
            01:15 - Speaker 1
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--os-ink)]">
            {LIVE_LINES[1]}
          </p>
        </div>
        {bookmarks.length > 1 && (
          <div className="pt-2 border-t border-[var(--os-surface-border)] text-[11.5px] text-[var(--os-accent-deep)]">
            Закладки: {bookmarks.join(' · ')}
          </div>
        )}
      </div>

      {/* Bottom Controls matching reference image 4 */}
      <div className="px-4 pt-4 flex items-center justify-between gap-2">
        <button
          onClick={() => {
            const mark = formatTimeMMSS(elapsedSec);
            setBookmarks((prev) => (prev.includes(mark) ? prev : [...prev, mark]));
            showToast(`Закладка ${mark}`);
          }}
          className="h-11 px-3 rounded-full bg-[var(--os-accent-soft)]/85 text-[var(--os-ink)] flex items-center gap-1.5 text-[10.5px] font-medium leading-tight cursor-pointer active:scale-95 transition"
        >
          <BookmarkPlus className="w-4 h-4 shrink-0" />
          <span className="text-left">Add bookmark</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsRecording((v) => !v)}
            aria-label={isRecording ? 'Pause recording' : 'Resume recording'}
            className="w-14 h-14 rounded-full bg-[var(--os-accent-deep)] text-white flex items-center justify-center shadow-md active:scale-90 transition cursor-pointer"
          >
            {isRecording ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
          </button>
          <button
            onClick={() => {
              setElapsedSec(0);
              setBookmarks([]);
              setIsRecording(true);
            }}
            aria-label="New recording"
            className="w-10 h-10 rounded-full bg-[var(--os-accent-soft)] flex items-center justify-center active:scale-90 transition cursor-pointer"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-[var(--os-accent-deep)]" />
          </button>
        </div>

        <button
          onClick={handleSave}
          className="h-11 px-3.5 rounded-full bg-[var(--os-surface)] text-[var(--os-ink)] text-[11px] font-semibold flex flex-col items-center justify-center leading-tight cursor-pointer active:scale-95 transition"
        >
          <span>Save</span>
          <span className="text-[9.5px] text-[var(--os-ink-muted)] font-normal">Audio</span>
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[var(--os-ink)] text-[var(--os-surface)] text-[12px] font-medium shadow-lg animate-pop-in whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Saved Recordings Sheet */}
      {showList && (
        <div className="absolute inset-0 z-20 bg-[var(--os-canvas)]/96 backdrop-blur-md pt-12 pb-10 px-5 flex flex-col animate-sheet-up">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[18px] font-semibold">Сохранённые записи</h2>
            <button
              onClick={() => setShowList(false)}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5">
            {recordings.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-[var(--os-surface)] flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold truncate">{r.title}</p>
                  <p className="text-[11.5px] text-[var(--os-ink-muted)] font-mono-num">
                    {formatTimeMMSS(r.durationSec)} · {r.dateLabel}
                  </p>
                  {r.transcript[0] && (
                    <p className="text-[12px] text-[var(--os-ink-muted)] mt-1.5 line-clamp-2">
                      {r.transcript[0].text}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => onDeleteRecording(r.id)}
                  aria-label="Delete recording"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--os-ink-muted)] hover:text-[var(--os-accent)] cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
