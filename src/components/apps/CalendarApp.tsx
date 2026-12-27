import { Menu, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { CalendarEvent } from '../../types';
import { UserAvatar } from '../Artwork';

interface CalendarAppProps {
  events: CalendarEvent[];
  onAddEvent: (ev: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

const WEEK_ROW_1 = [20, 21, 22, 23, 24, 25, 26];
const WEEK_ROW_2 = [
  { day: 27, inDec: true },
  { day: 28, inDec: true },
  { day: 29, inDec: true },
  { day: 30, inDec: true },
  { day: 31, inDec: true },
  { day: 1, inDec: false },
  { day: 2, inDec: false },
];

const DAY_NAMES: Record<number, string> = {
  20: 'Sunday, Dec 20',
  21: 'Monday, Dec 21',
  22: 'Tuesday, Dec 22',
  23: 'Wednesday, Dec 23',
  24: 'Thursday, Dec 24',
  25: 'Friday, Dec 25',
  26: 'Saturday, Dec 26',
  27: 'Sunday, Dec 27',
  28: 'Monday, Dec 28',
  29: 'Tuesday, Dec 29',
  30: 'Wednesday, Dec 30',
  31: 'Thursday, Dec 31',
};

export function CalendarApp({ events, onAddEvent, onDeleteEvent }: CalendarAppProps) {
  const [selectedDay, setSelectedDay] = useState(27);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [timeRange, setTimeRange] = useState('6:00 PM – 7:00 PM');
  const [location, setLocation] = useState('');
  const [tone, setTone] = useState<CalendarEvent['tone']>('peach');

  const dayEvents = events.filter((e) => e.day === selectedDay);

  const handleSave = () => {
    if (!title.trim()) return;
    onAddEvent({
      id: `ev_${Date.now()}`,
      day: selectedDay,
      title: title.trim(),
      timeRange: timeRange.trim() || '12:00 PM – 1:00 PM',
      location: location.trim() || 'Personal Event',
      tone,
    });
    setTitle('');
    setLocation('');
    setModalOpen(false);
  };

  return (
    <div className="relative h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-8">
      {/* Header & Month Strip matching reference image 5 */}
      <div className="bg-[var(--os-surface-container)]/55 px-5 pt-2 pb-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <Menu className="w-5 h-5 text-[var(--os-ink)]" />
            <h1 className="font-display text-[19px] font-medium tracking-tight">December 2026</h1>
          </div>
          <div className="flex items-center gap-2.5">
            <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
            <UserAvatar size={30} />
          </div>
        </div>

        {/* Day of week letters */}
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[var(--os-ink-muted)] mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>

        {/* Row 1 */}
        <div className="grid grid-cols-7 text-center mb-2">
          {WEEK_ROW_1.map((d) => {
            const active = selectedDay === d;
            return (
              <button
                key={d}
                onClick={() => setSelectedDay(d)}
                className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-[13.5px] font-medium font-mono-num transition cursor-pointer ${
                  active
                    ? 'bg-[var(--os-accent-deep)] text-white shadow-sm'
                    : 'text-[var(--os-ink)] hover:bg-black/5'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-7 text-center">
          {WEEK_ROW_2.map((item) => {
            const active = item.inDec && selectedDay === item.day;
            return (
              <button
                key={`${item.inDec ? 'd' : 'j'}-${item.day}`}
                onClick={() => item.inDec && setSelectedDay(item.day)}
                className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-[13.5px] font-medium font-mono-num transition cursor-pointer ${
                  active
                    ? 'bg-[var(--os-accent-deep)] text-white shadow-sm'
                    : item.inDec
                      ? 'text-[var(--os-ink)] hover:bg-black/5'
                      : 'text-[var(--os-ink-muted)]/55'
                }`}
              >
                {item.day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day Agenda */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5 pb-20 space-y-3">
        <p className="text-[13px] font-medium text-[var(--os-ink-muted)] mb-1">
          {DAY_NAMES[selectedDay] ?? `Dec ${selectedDay}, 2026`}
        </p>

        {dayEvents.length === 0 ? (
          <div className="py-12 text-center rounded-[24px] border border-dashed border-[var(--os-surface-border)]">
            <p className="text-[13.5px] font-medium text-[var(--os-ink-muted)]">Нет событий на этот день</p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 px-4 py-1.5 rounded-full bg-[var(--os-accent-soft)] text-[12px] font-medium text-[var(--os-ink)] cursor-pointer"
            >
              Добавить событие
            </button>
          </div>
        ) : (
          dayEvents.map((ev) => {
            const cardCls =
              ev.tone === 'peach'
                ? 'bg-[#f6c7b2] dark:bg-[#6b3c2d] text-[#2b211e] dark:text-[#fdf0e8]'
                : ev.tone === 'sage'
                  ? 'bg-[#c5c497] dark:bg-[#494e33] text-[#2b211e] dark:text-[#f2f4e6]'
                  : 'bg-[var(--os-surface)] border border-[var(--os-accent)]/35 text-[var(--os-ink)]';

            return (
              <div
                key={ev.id}
                className={`rounded-[22px] p-4 transition-all group relative ${cardCls}`}
              >
                <button
                  onClick={() => onDeleteEvent(ev.id)}
                  aria-label={`Delete ${ev.title}`}
                  className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-black/10 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <p className="text-[11.5px] opacity-80 font-medium">{ev.timeRange}</p>
                <h3 className="font-display text-[15.5px] font-semibold mt-0.5">{ev.title}</h3>
                <p className="text-[12px] opacity-80 mt-0.5">{ev.location}</p>
                {ev.avatars && (
                  <div className="mt-2.5 flex items-center -space-x-1.5">
                    <UserAvatar size={22} />
                    <div className="w-[22px] h-[22px] rounded-full bg-[#6d5948] border border-white/70" />
                    <span className="w-[22px] h-[22px] rounded-full bg-[var(--os-surface)] text-[10px] font-semibold text-[#2b211e] flex items-center justify-center border border-white/70">
                      +1
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Event FAB */}
      <button
        onClick={() => setModalOpen(true)}
        aria-label="Add event"
        className="absolute bottom-11 right-5 w-14 h-14 rounded-[18px] bg-[#ffd4be] dark:bg-[var(--os-accent)] text-[#2b211e] shadow-lg flex items-center justify-center active:scale-90 transition cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add Event Modal */}
      {modalOpen && (
        <div className="absolute inset-0 z-20 bg-black/30 backdrop-blur-sm flex items-end animate-sheet-up">
          <div className="w-full rounded-t-[28px] bg-[var(--os-canvas)] p-5 pb-10 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold">
                Новое событие · {selectedDay} дек
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Название события"
              className="w-full h-11 px-4 rounded-2xl bg-[var(--os-surface-container)] text-[14px] outline-none"
            />
            <input
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              placeholder="Время (например 6:00 PM – 7:00 PM)"
              className="w-full h-11 px-4 rounded-2xl bg-[var(--os-surface-container)] text-[13.5px] outline-none"
            />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Место или ссылка"
              className="w-full h-11 px-4 rounded-2xl bg-[var(--os-surface-container)] text-[13.5px] outline-none"
            />
            <div className="flex items-center gap-2 pt-1">
              {(['peach', 'sage', 'outline'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setTone(c)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium cursor-pointer border ${
                    tone === c ? 'border-[var(--os-ink)]' : 'border-transparent'
                  } ${
                    c === 'peach' ? 'bg-[#f6c7b2] text-[#2b211e]' : c === 'sage' ? 'bg-[#c5c497] text-[#2b211e]' : 'bg-[var(--os-surface)] text-[var(--os-ink)]'
                  }`}
                >
                  {c === 'peach' ? 'Персик' : c === 'sage' ? 'Шалфей' : 'Контур'}
                </button>
              ))}
            </div>
            <button
              onClick={handleSave}
              className="w-full h-12 rounded-full bg-[var(--os-accent-deep)] text-white text-[14px] font-semibold cursor-pointer active:scale-[0.98] transition"
            >
              Сохранить в календарь
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
