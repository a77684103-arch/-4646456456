import {
  Archive,
  ArrowLeft,
  MessageSquarePlus,
  Search,
  Send,
  Star,
} from 'lucide-react';
import { useState } from 'react';
import type { ChatThread } from '../../types';
import { UserAvatar } from '../Artwork';

interface MessagesAppProps {
  chats: ChatThread[];
  onSendMessage: (threadId: string, text: string) => void;
  onMarkRead: (threadId: string) => void;
}

export function MessagesApp({ chats, onSendMessage, onMarkRead }: MessagesAppProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'Все' | 'Личные' | 'Рабочие' | 'Коды'>('Все');
  const [tab, setTab] = useState<'chats' | 'starred' | 'archive'>('chats');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');

  const activeThread = chats.find((c) => c.id === activeId) ?? null;

  const visibleChats = chats.filter((c) => {
    if (tab === 'starred' && !c.starred) return false;
    if (tab === 'archive' && !c.archived) return false;
    if (filter !== 'Все' && c.category !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.messages.some((m) => m.text.toLowerCase().includes(q));
    }
    return true;
  });

  if (activeThread) {
    return (
      <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-8 animate-sheet-up">
        {/* Conversation Header */}
        <div className="px-4 py-3 bg-[var(--os-surface-container)]/60 flex items-center gap-3">
          <button
            onClick={() => setActiveId(null)}
            aria-label="Back to chats"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div
            style={{ backgroundColor: activeThread.avatarTone }}
            className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-white shrink-0 border border-black/5"
          >
            {activeThread.isGoogle ? (
              <span className="text-[#4285F4] font-bold">G</span>
            ) : (
              activeThread.initials
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-[15px] font-semibold truncate">{activeThread.name}</h2>
            <p className="text-[11px] text-[var(--os-ink-muted)]">
              {activeThread.isOnline ? 'В сети' : activeThread.category}
            </p>
          </div>
        </div>

        {/* Message Bubbles */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-2.5">
          {activeThread.messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.fromMe ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[78%] px-4 py-2.5 rounded-[22px] text-[13.5px] leading-snug ${
                  m.fromMe
                    ? 'bg-[var(--os-accent-deep)] text-white rounded-br-md'
                    : 'bg-[var(--os-surface)] text-[var(--os-ink)] rounded-bl-md shadow-[0_1px_2px_rgba(43,33,30,0.05)]'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[10px] text-[var(--os-ink-muted)] mt-1 px-1 font-mono-num">
                {m.time}
              </span>
            </div>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onSendMessage(activeThread.id, draft.trim());
            setDraft('');
          }}
          className="px-3 pt-2 flex items-center gap-2"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Текстовое сообщение"
            className="flex-1 h-11 px-4 rounded-full bg-[var(--os-surface-container)] text-[13.5px] outline-none placeholder:text-[var(--os-ink-muted)]"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="w-11 h-11 rounded-full bg-[var(--os-accent-deep)] text-white flex items-center justify-center shrink-0 active:scale-90 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  // Chat list matching Phone 3 in reference image 8
  return (
    <div className="relative h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-11">
      <div className="px-5 flex items-center justify-between mb-3">
        <h1 className="font-display text-[22px] font-medium tracking-tight">Сообщения</h1>
        <UserAvatar size={32} />
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <div className="h-11 px-4 rounded-full bg-[var(--os-surface-container)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск в сообщениях"
            className="flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[var(--os-ink-muted)]"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="px-4 flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar">
        {(['Все', 'Личные', 'Рабочие', 'Коды'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1 rounded-full text-[12px] font-medium border whitespace-nowrap shrink-0 cursor-pointer transition ${
              filter === f
                ? 'bg-[var(--os-accent-soft)] border-transparent text-[var(--os-ink)]'
                : 'bg-transparent border-[var(--os-surface-border)] text-[var(--os-ink-muted)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Chat Rows */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3 pb-24 space-y-1">
        {visibleChats.length === 0 ? (
          <p className="text-center text-[13px] text-[var(--os-ink-muted)] py-12">
            В этом разделе пока нет чатов
          </p>
        ) : (
          visibleChats.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <button
                key={c.id}
                onClick={() => {
                  onMarkRead(c.id);
                  setActiveId(c.id);
                }}
                className="w-full px-3 py-3 rounded-[22px] flex items-center gap-3.5 text-left hover:bg-[var(--os-surface-container)]/60 transition cursor-pointer"
              >
                <div
                  style={{ backgroundColor: c.avatarTone }}
                  className="relative w-11 h-11 rounded-full flex items-center justify-center font-semibold text-white shrink-0 border border-black/5"
                >
                  {c.isGoogle ? (
                    <span className="text-[17px] font-bold text-[#4285F4]">G</span>
                  ) : (
                    <span>{c.initials}</span>
                  )}
                  {c.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#6f9d55] border-2 border-[var(--os-canvas)]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[14px] truncate ${c.unreadCount > 0 ? 'font-bold' : 'font-semibold'}`}>
                      {c.name}
                    </span>
                    <span className="text-[11px] text-[var(--os-ink-muted)] font-mono-num shrink-0">
                      {last?.time ?? ''}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-[12.5px] text-[var(--os-ink-muted)] truncate">
                      {last?.text ?? ''}
                    </p>
                    {c.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[var(--os-accent-deep)] text-white text-[10.5px] font-semibold flex items-center justify-center shrink-0">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Start Chat Pill FAB */}
      <button
        onClick={() => setActiveId(chats[0]?.id ?? null)}
        className="absolute bottom-[78px] right-4 h-12 px-4 rounded-[18px] bg-[var(--os-accent-deep)] text-white text-[13px] font-semibold flex items-center gap-2 shadow-lg active:scale-95 transition cursor-pointer"
      >
        <MessageSquarePlus className="w-4 h-4" />
        <span>Начать чат</span>
      </button>

      {/* Bottom Tabs */}
      <div className="shrink-0 pt-2 pb-3 px-4 bg-[var(--os-surface-container)]/92 flex items-center justify-around">
        {[
          { id: 'chats' as const, label: 'Чаты', icon: <MessageSquarePlus className="w-4 h-4" /> },
          { id: 'starred' as const, label: 'Избранное', icon: <Star className="w-4 h-4" /> },
          { id: 'archive' as const, label: 'Архив', icon: <Archive className="w-4 h-4" /> },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex flex-col items-center gap-1 min-w-[74px] cursor-pointer"
            >
              <span
                className={`w-14 h-7 rounded-full flex items-center justify-center ${
                  active ? 'bg-[var(--os-accent-soft)] text-[var(--os-ink)]' : 'text-[var(--os-ink-muted)]'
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
