import {
  Clock,
  Delete,
  Disc,
  Grip,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneIncoming,
  PhoneOff,
  PhoneOutgoing,
  Search,
  UserPlus,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { playDialTone } from '../../utils/audioSynth';
import { formatTimeMMSS } from '../../utils/persistence';

const KEYS = [
  { d: '1', sub: '' },
  { d: '2', sub: 'ABC' },
  { d: '3', sub: 'DEF' },
  { d: '4', sub: 'GHI' },
  { d: '5', sub: 'JKL' },
  { d: '6', sub: 'MNO' },
  { d: '7', sub: 'PQRS' },
  { d: '8', sub: 'TUV' },
  { d: '9', sub: 'WXYZ' },
  { d: '*', sub: '' },
  { d: '0', sub: '+' },
  { d: '#', sub: '' },
];

interface CallRecord {
  id: string;
  name: string;
  detail: string;
  incoming?: boolean;
}

const CONTACTS = [
  { name: 'Мама', number: '+7 916 555-01-42', role: 'Избранное', tone: '#c87d62' },
  { name: 'Денис', number: '+7 903 444-18-90', role: 'Разработка', tone: '#7c8b68' },
  { name: 'Алексей (Дизайн)', number: '+7 926 221-77-05', role: 'Команда OS', tone: '#b8835a' },
  { name: 'Студия Cafe Blue', number: '+7 495 123-45-67', role: 'Заведение', tone: '#7c6f64' },
];

export function PhoneApp() {
  const [number, setNumber] = useState('');
  const [calling, setCalling] = useState(false);
  const [callerName, setCallerName] = useState('');
  const [callSec, setCallSec] = useState(0);
  const [tab, setTab] = useState<'recents' | 'keypad' | 'contacts'>('keypad');
  const [contactSearch, setContactSearch] = useState('');

  // Active call interactive states
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [onHold, setOnHold] = useState(false);
  const [recordingCall, setRecordingCall] = useState(false);
  const [showInCallPad, setShowInCallPad] = useState(false);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [dtmfLog, setDtmfLog] = useState('');

  const [recents, setRecents] = useState<CallRecord[]>([
    { id: 'rc1', name: 'Мама', detail: '09:20 · Входящий · 02:14', incoming: true },
    { id: 'rc2', name: 'Денис', detail: 'Вчера · Исходящий · 05:48' },
    { id: 'rc3', name: 'Алексей (Дизайн)', detail: '25 дек · Входящий · 01:32', incoming: true },
  ]);

  useEffect(() => {
    if (!calling || onHold) return;
    const id = window.setInterval(() => setCallSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [calling, onHold]);

  const startCall = (target?: string, label?: string) => {
    const num = target ?? number;
    if (!num) return;
    setNumber(num);
    setCallerName(label ?? num);
    setCallSec(0);
    setMuted(false);
    setSpeaker(false);
    setOnHold(false);
    setRecordingCall(false);
    setShowInCallPad(false);
    setShowAddSheet(false);
    setDtmfLog('');
    setCalling(true);
  };

  const endCall = () => {
    const displayName = callerName || number;
    setRecents((prev) => [
      {
        id: `rc_${Date.now()}`,
        name: displayName,
        detail: `Только что · Исходящий · ${formatTimeMMSS(callSec)}`,
      },
      ...prev.slice(0, 12),
    ]);
    setCalling(false);
  };

  // Upgraded Material You Active Call Screen
  if (calling) {
    const knownContact = CONTACTS.find((c) => c.number === number || c.name === callerName);
    const avatarLetter = (knownContact?.name ?? callerName ?? number)[0]?.toUpperCase() ?? 'П';

    return (
      <div className="relative h-full w-full flex flex-col justify-between bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-6 px-6 overflow-hidden animate-sheet-up">
        {/* Soft ambient radial halo behind caller */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-[12%] left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full blur-3xl transition-opacity duration-500 ${
            onHold ? 'opacity-15' : 'opacity-35'
          }`}
          style={{
            background: 'radial-gradient(circle, var(--os-accent), transparent 68%)',
          }}
        />

        {/* Top call badge & caller details */}
        <div className="relative z-10 flex flex-col items-center text-center mt-2">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-[var(--os-ink-muted)] mb-5">
            {recordingCall && (
              <span className="inline-flex items-center gap-1 text-[var(--os-accent)]">
                <span className="w-2 h-2 rounded-full bg-[var(--os-accent)] animate-pulse" />
                REC
              </span>
            )}
            <span>HD Voice · 5G</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              {onHold ? 'На удержании' : callSec < 2 ? 'Вызов...' : formatTimeMMSS(callSec)}
            </span>
          </div>

          {/* Caller Avatar with subtle active ring */}
          <div
            className={`relative w-[92px] h-[92px] rounded-full flex items-center justify-center mb-4 text-[34px] font-display font-semibold shadow-md transition-all ${
              onHold
                ? 'bg-[var(--os-surface-container)] text-[var(--os-ink-muted)]'
                : 'bg-[var(--os-accent-soft)] text-[var(--os-accent-deep)] ring-4 ring-[var(--os-accent)]/20'
            }`}
          >
            {avatarLetter}
          </div>

          <h2 className="font-display text-[26px] font-semibold tracking-tight leading-tight">
            {callerName}
          </h2>
          <p className="text-[12.5px] text-[var(--os-ink-muted)] mt-1">
            {knownContact ? knownContact.number : 'Мобильный'}
          </p>
        </div>

        {/* Either In-Call DTMF Keypad OR 2x3 Material You Call Controls */}
        {showInCallPad ? (
          <div className="relative z-10 my-auto py-2">
            <div className="h-8 text-center text-[18px] font-mono-num tracking-widest text-[var(--os-ink)] mb-2">
              {dtmfLog || 'Клавиатура'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {KEYS.map((k) => (
                <button
                  key={k.d}
                  onClick={() => {
                    playDialTone(k.d);
                    setDtmfLog((s) => (s + k.d).slice(-12));
                  }}
                  className="h-11 rounded-full bg-[var(--os-surface)] text-[17px] font-medium font-mono-num active:bg-[var(--os-accent-soft)] transition"
                >
                  {k.d}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowInCallPad(false)}
              className="mt-3 mx-auto block px-5 py-1.5 rounded-full bg-[var(--os-surface-container)] text-[12px] font-medium"
            >
              Скрыть
            </button>
          </div>
        ) : (
          <div className="relative z-10 rounded-[30px] bg-[var(--os-surface)]/85 border border-[var(--os-surface-border)] p-4 my-auto">
            <div className="grid grid-cols-3 gap-y-4 gap-x-2">
              {[
                {
                  id: 'mute',
                  label: muted ? 'Выкл.' : 'Микрофон',
                  active: muted,
                  icon: muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />,
                  onClick: () => setMuted((v) => !v),
                },
                {
                  id: 'pad',
                  label: 'Клавиатура',
                  active: showInCallPad,
                  icon: <Grip className="w-5 h-5" />,
                  onClick: () => setShowInCallPad(true),
                },
                {
                  id: 'speaker',
                  label: 'Динамик',
                  active: speaker,
                  icon: <Volume2 className="w-5 h-5" />,
                  onClick: () => setSpeaker((v) => !v),
                },
                {
                  id: 'hold',
                  label: onHold ? 'Снять' : 'Удержание',
                  active: onHold,
                  icon: <Pause className="w-5 h-5" />,
                  onClick: () => setOnHold((v) => !v),
                },
                {
                  id: 'rec',
                  label: recordingCall ? 'Запись...' : 'Запись',
                  active: recordingCall,
                  icon: <Disc className="w-5 h-5" />,
                  onClick: () => setRecordingCall((v) => !v),
                },
                {
                  id: 'add',
                  label: 'Добавить',
                  active: false,
                  icon: <UserPlus className="w-5 h-5" />,
                  onClick: () => setShowAddSheet(true),
                },
              ].map((ctrl) => (
                <button
                  key={ctrl.id}
                  onClick={ctrl.onClick}
                  className="flex flex-col items-center gap-1.5 active:scale-[0.92] transition-transform"
                >
                  <span
                    className={`w-[58px] h-[46px] rounded-[20px] flex items-center justify-center transition-colors ${
                      ctrl.active
                        ? 'bg-[var(--os-accent-deep)] text-white shadow-sm'
                        : 'bg-[var(--os-surface-container)] text-[var(--os-ink)]'
                    }`}
                  >
                    {ctrl.icon}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--os-ink-muted)] truncate max-w-[80px]">
                    {ctrl.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Prominent End Call Pill Button */}
        <div className="relative z-10 flex justify-center pt-1">
          <button
            onClick={endCall}
            aria-label="Завершить вызов"
            className="h-[60px] px-10 rounded-full bg-[#b93c30] text-white font-display text-[15px] font-semibold flex items-center gap-2.5 shadow-lg active:scale-[0.94] transition-transform"
          >
            <PhoneOff className="w-5 h-5" />
            <span>Завершить</span>
          </button>
        </div>

        {/* Add Call Quick Contacts Sheet */}
        {showAddSheet && (
          <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-sm flex items-end animate-sheet-up">
            <div className="w-full rounded-t-[28px] bg-[var(--os-canvas)] p-5 pb-7 space-y-2.5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-display text-[16px] font-semibold">Добавить вызов</h3>
                <button
                  onClick={() => setShowAddSheet(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center active:bg-[var(--os-surface-container)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {CONTACTS.map((c) => (
                <button
                  key={c.number}
                  onClick={() => startCall(c.number, c.name)}
                  className="w-full p-3 rounded-2xl bg-[var(--os-surface)] flex items-center justify-between active:bg-[var(--os-surface-container)]"
                >
                  <div className="text-left">
                    <p className="text-[13.5px] font-semibold">{c.name}</p>
                    <p className="text-[11.5px] text-[var(--os-ink-muted)] font-mono-num">{c.number}</p>
                  </div>
                  <Phone className="w-4 h-4 text-[var(--os-accent-deep)]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const filteredContacts = CONTACTS.filter(
    (c) =>
      !contactSearch.trim() ||
      c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
      c.number.includes(contactSearch)
  );

  return (
    <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-9 overflow-hidden">
      {tab === 'keypad' && (
        <div className="flex-1 min-h-0 flex flex-col justify-between px-7 pt-2 pb-2">
          <div className="h-12 shrink-0 flex items-center justify-center relative">
            <span className="font-display text-[28px] font-medium font-mono-num tracking-wide truncate max-w-[240px]">
              {number || ''}
            </span>
            {number && (
              <button
                onClick={() => setNumber((n) => n.slice(0, -1))}
                aria-label="Backspace"
                className="absolute right-0 w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink-muted)] active:bg-[var(--os-surface-container)]"
              >
                <Delete className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-4 gap-y-2 gap-x-4 my-2 items-center">
            {KEYS.map((k) => (
              <button
                key={k.d}
                onClick={() => {
                  playDialTone(k.d);
                  setNumber((n) => (n + k.d).slice(0, 15));
                }}
                className="h-full min-h-[42px] max-h-[56px] rounded-full bg-[var(--os-surface)] active:bg-[var(--os-surface-container)] active:scale-92 transition flex flex-col items-center justify-center"
              >
                <span className="font-display text-[21px] font-medium leading-none">{k.d}</span>
                {k.sub && (
                  <span className="text-[8.5px] text-[var(--os-ink-muted)] tracking-widest mt-0.5">
                    {k.sub}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="shrink-0 flex justify-center pb-1">
            <button
              onClick={() => startCall()}
              disabled={!number}
              aria-label="Call"
              className="w-14 h-14 rounded-full bg-[var(--os-accent-deep)] text-white flex items-center justify-center shadow-md disabled:opacity-40 active:scale-90 transition"
            >
              <Phone className="w-5 h-5 fill-current" />
            </button>
          </div>
        </div>
      )}

      {tab === 'recents' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 space-y-2 pt-2 pb-3">
          <h1 className="font-display text-[22px] font-medium mb-3">Недавние</h1>
          {recents.map((c) => (
            <button
              key={c.id}
              onClick={() => startCall(c.name, c.name)}
              className="w-full p-3.5 rounded-[22px] bg-[var(--os-surface)] flex items-center gap-3 active:bg-[var(--os-surface-container)]"
            >
              <span className="w-10 h-10 rounded-full bg-[var(--os-icon-bg)] text-[var(--os-accent-deep)] flex items-center justify-center shrink-0">
                {c.incoming ? (
                  <PhoneIncoming className="w-4 h-4" />
                ) : (
                  <PhoneOutgoing className="w-4 h-4" />
                )}
              </span>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[14px] font-semibold truncate">{c.name}</p>
                <p className="text-[11.5px] text-[var(--os-ink-muted)] font-mono-num truncate">
                  {c.detail}
                </p>
              </div>
              <Phone className="w-4 h-4 text-[var(--os-accent-deep)] shrink-0" />
            </button>
          ))}
        </div>
      )}

      {tab === 'contacts' && (
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 space-y-2.5 pt-2 pb-3">
          <h1 className="font-display text-[22px] font-medium mb-2">Контакты</h1>
          <div className="h-10 px-3.5 rounded-full bg-[var(--os-surface-container)] flex items-center gap-2 mb-3">
            <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
            <input
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              placeholder="Поиск контактов"
              className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--os-ink-muted)]"
            />
          </div>
          {filteredContacts.map((c) => (
            <button
              key={c.number}
              onClick={() => startCall(c.number, c.name)}
              className="w-full p-3 rounded-[22px] bg-[var(--os-surface)] flex items-center gap-3 active:bg-[var(--os-surface-container)]"
            >
              <span
                style={{ backgroundColor: c.tone }}
                className="w-10 h-10 rounded-full text-white font-semibold flex items-center justify-center shrink-0"
              >
                {c.name[0]}
              </span>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[14px] font-semibold truncate">{c.name}</p>
                <p className="text-[11.5px] text-[var(--os-ink-muted)] font-mono-num truncate">
                  {c.number} · {c.role}
                </p>
              </div>
              <Phone className="w-4 h-4 text-[var(--os-accent-deep)] shrink-0" />
            </button>
          ))}
        </div>
      )}

      {/* Bottom Tabs */}
      <div className="shrink-0 pt-2 pb-3 px-4 bg-[var(--os-surface-container)]/92 flex items-center justify-around">
        {[
          { id: 'recents' as const, label: 'Недавние', icon: <Clock className="w-4 h-4" /> },
          { id: 'keypad' as const, label: 'Клавиатура', icon: <Grip className="w-4 h-4" /> },
          { id: 'contacts' as const, label: 'Контакты', icon: <Users className="w-4 h-4" /> },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className="flex flex-col items-center gap-1 min-w-[74px]"
            >
              <span
                className={`w-14 h-7 rounded-full flex items-center justify-center ${
                  active ? 'bg-[var(--os-accent-soft)] text-[var(--os-ink)]' : 'text-[var(--os-ink-muted)]'
                }`}
              >
                {item.icon}
              </span>
              <span
                className={`text-[10.5px] ${
                  active ? 'font-semibold text-[var(--os-ink)]' : 'text-[var(--os-ink-muted)]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
