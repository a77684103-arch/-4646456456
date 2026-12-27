import {
  Camera,
  CheckSquare,
  LayoutGrid,
  Mic,
  PenTool,
  Pin,
  Plus,
  Rows3,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { NoteItem } from '../../types';
import { UserAvatar } from '../Artwork';

interface NotesAppProps {
  notes: NoteItem[];
  onSaveNote: (note: NoteItem) => void;
  onDeleteNote: (id: string) => void;
}

const TONE_BG: Record<NoteItem['tone'], string> = {
  peach: 'bg-[#f4c7b3] dark:bg-[#5e382b] text-[#2b211e] dark:text-[#faeae1]',
  sage: 'bg-[#d5dec2] dark:bg-[#3c4530] text-[#2b211e] dark:text-[#eef3e6]',
  sand: 'bg-[#f5e5cc] dark:bg-[#4c4030] text-[#2b211e] dark:text-[#f8efe2]',
  blush: 'bg-[#f8dcd0] dark:bg-[#513429] text-[#2b211e] dark:text-[#faece6]',
};

export function NotesApp({ notes, onSaveNote, onDeleteNote }: NotesAppProps) {
  const [filter, setFilter] = useState<'Все' | 'Идеи' | 'Списки' | 'Учеба' | 'Работа'>('Все');
  const [search, setSearch] = useState('');
  const [gridView, setGridView] = useState(true);
  const [editing, setEditing] = useState<NoteItem | null>(null);

  const visible = notes.filter((n) => {
    if (filter !== 'Все' && n.category !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        (n.items?.some((i) => i.text.toLowerCase().includes(q)) ?? false)
      );
    }
    return true;
  });

  const openNewNote = (isChecklist = false) => {
    setEditing({
      id: `note_${Date.now()}`,
      title: '',
      body: '',
      category: isChecklist ? 'Списки' : 'Идеи',
      tone: isChecklist ? 'sage' : 'peach',
      isChecklist,
      items: isChecklist ? [{ id: `i_${Date.now()}`, text: '', done: false }] : undefined,
      updatedAt: 'Только что',
    });
  };

  const toggleCheckItem = (note: NoteItem, itemId: string) => {
    if (!note.items) return;
    onSaveNote({
      ...note,
      items: note.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)),
    });
  };

  return (
    <div className="relative h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-11">
      {/* Header matching Phone 2 in reference image 6 */}
      <div className="px-5 flex items-center justify-between mb-3">
        <h1 className="font-display text-[22px] font-medium tracking-tight">Заметки</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setGridView((v) => !v)}
            aria-label="Toggle layout"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
          >
            {gridView ? <Rows3 className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
          </button>
          <UserAvatar size={30} />
        </div>
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <div className="h-11 px-4 rounded-full bg-[var(--os-surface-container)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск в заметках"
            className="flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[var(--os-ink-muted)]"
          />
        </div>
      </div>

      {/* Category Chips */}
      <div className="px-4 flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar">
        {(['Все', 'Идеи', 'Списки', 'Учеба', 'Работа'] as const).map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-3.5 py-1 rounded-full text-[12px] font-medium border whitespace-nowrap shrink-0 cursor-pointer transition ${
              filter === c
                ? 'bg-[var(--os-accent-soft)] border-transparent text-[var(--os-ink)]'
                : 'bg-transparent border-[var(--os-surface-border)] text-[var(--os-ink-muted)]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Masonry / List Notes */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-24">
        {visible.length === 0 ? (
          <p className="text-center text-[13px] text-[var(--os-ink-muted)] py-12">
            Заметок пока нет. Нажмите +, чтобы создать.
          </p>
        ) : (
          <div className={gridView ? 'columns-2 gap-3 space-y-3' : 'space-y-3'}>
            {visible.map((note) => (
              <div
                key={note.id}
                onClick={() => setEditing(note)}
                className={`break-inside-avoid rounded-[20px] p-3.5 cursor-pointer transition-transform active:scale-[0.98] ${TONE_BG[note.tone]}`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="font-display text-[13.5px] font-semibold leading-snug">
                    {note.title || 'Без названия'}
                  </h3>
                  {note.pinned && <Pin className="w-3 h-3 shrink-0 mt-0.5 opacity-60" />}
                </div>
                {note.isChecklist && note.items ? (
                  <ul className="space-y-1">
                    {note.items.map((item) => (
                      <li key={item.id} className="flex items-start gap-1.5 text-[11.5px] leading-snug">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleCheckItem(note, item.id)}
                          className="mt-0.5 accent-[#a95238] cursor-pointer"
                        />
                        <span className={item.done ? 'line-through opacity-55' : ''}>
                          {item.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11.5px] leading-relaxed opacity-85 whitespace-pre-wrap">
                    {note.body}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add FAB */}
      <button
        onClick={() => openNewNote(false)}
        aria-label="Create note"
        className="absolute bottom-[68px] right-4 w-13 h-13 rounded-[16px] bg-[var(--os-accent-deep)] text-white shadow-lg flex items-center justify-center active:scale-90 transition cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Bottom Toolbar */}
      <div className="shrink-0 h-[52px] px-6 bg-[var(--os-surface-container)]/85 flex items-center justify-between text-[var(--os-ink-muted)]">
        <button onClick={() => openNewNote(true)} aria-label="New checklist" className="p-2 hover:text-[var(--os-ink)] cursor-pointer">
          <CheckSquare className="w-4 h-4" />
        </button>
        <button onClick={() => openNewNote(false)} aria-label="Write note" className="p-2 hover:text-[var(--os-ink)] cursor-pointer">
          <PenTool className="w-4 h-4" />
        </button>
        <button onClick={() => openNewNote(false)} aria-label="Voice note" className="p-2 hover:text-[var(--os-ink)] cursor-pointer">
          <Mic className="w-4 h-4" />
        </button>
        <button onClick={() => openNewNote(false)} aria-label="Photo note" className="p-2 hover:text-[var(--os-ink)] cursor-pointer">
          <Camera className="w-4 h-4" />
        </button>
        <button
          onClick={() => setFilter(filter === 'Все' ? 'Идеи' : 'Все')}
          aria-label="Pinned filter"
          className="p-2 hover:text-[var(--os-ink)] cursor-pointer"
        >
          <Pin className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="absolute inset-0 z-30 bg-[var(--os-canvas)] pt-12 pb-10 px-5 flex flex-col animate-sheet-up">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setEditing(null)}
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setEditing({ ...editing, pinned: !editing.pinned })}
                className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                  editing.pinned ? 'bg-[var(--os-accent-soft)] text-[var(--os-accent-deep)]' : 'hover:bg-[var(--os-surface-container)]'
                }`}
              >
                <Pin className="w-4 h-4" />
              </button>
              {notes.some((n) => n.id === editing.id) && (
                <button
                  onClick={() => {
                    onDeleteNote(editing.id);
                    setEditing(null);
                  }}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink-muted)] hover:text-[var(--os-accent)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <input
            value={editing.title}
            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            placeholder="Заголовок"
            className="font-display text-[22px] font-semibold bg-transparent outline-none mb-3"
          />

          <div className="flex items-center gap-2 mb-4">
            {(['peach', 'sage', 'sand', 'blush'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setEditing({ ...editing, tone: t })}
                aria-label={`Color ${t}`}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                  editing.tone === t ? 'border-[var(--os-ink)] scale-110' : 'border-transparent'
                } ${TONE_BG[t].split(' ')[0]}`}
              />
            ))}
            <select
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value as NoteItem['category'] })}
              className="ml-auto h-8 px-3 rounded-full bg-[var(--os-surface-container)] text-[12px] outline-none"
            >
              <option value="Идеи">Идеи</option>
              <option value="Списки">Списки</option>
              <option value="Учеба">Учеба</option>
              <option value="Работа">Работа</option>
            </select>
          </div>

          {editing.isChecklist ? (
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2">
              {(editing.items ?? []).map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() =>
                      setEditing({
                        ...editing,
                        items: (editing.items ?? []).map((x) =>
                          x.id === item.id ? { ...x, done: !x.done } : x
                        ),
                      })
                    }
                    className="accent-[#a95238]"
                  />
                  <input
                    value={item.text}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        items: (editing.items ?? []).map((x) =>
                          x.id === item.id ? { ...x, text: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Пункт списка"
                    className="flex-1 bg-transparent text-[14px] outline-none border-b border-[var(--os-surface-border)] py-1"
                  />
                </div>
              ))}
              <button
                onClick={() =>
                  setEditing({
                    ...editing,
                    items: [...(editing.items ?? []), { id: `i_${Date.now()}`, text: '', done: false }],
                  })
                }
                className="text-[13px] font-medium text-[var(--os-accent-deep)] pt-2 cursor-pointer"
              >
                + Добавить пункт
              </button>
            </div>
          ) : (
            <textarea
              value={editing.body}
              onChange={(e) => setEditing({ ...editing, body: e.target.value })}
              placeholder="Начните вводить текст заметки..."
              className="flex-1 bg-transparent text-[14.5px] leading-relaxed outline-none resize-none"
            />
          )}

          <button
            onClick={() => {
              onSaveNote({
                ...editing,
                title: editing.title.trim() || 'Новая заметка',
                updatedAt: 'Только что',
              });
              setEditing(null);
            }}
            className="mt-4 w-full h-12 rounded-full bg-[var(--os-accent-deep)] text-white text-[14px] font-semibold cursor-pointer active:scale-[0.98] transition"
          >
            Сохранить заметку
          </button>
        </div>
      )}
    </div>
  );
}
