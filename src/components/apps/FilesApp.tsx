import {
  Download,
  FileCode2,
  FileText,
  FolderSearch,
  HardDrive,
  Image as ImageIcon,
  MoreVertical,
  Music,
  Search,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { FileEntry } from '../../types';

interface FilesAppProps {
  files: FileEntry[];
}

export function FilesApp({ files }: FilesAppProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<FileEntry['category'] | null>(null);
  const [activeTab, setActiveTab] = useState<'clean' | 'browse' | 'share'>('browse');
  const [preview, setPreview] = useState<FileEntry | null>(null);
  const [cleaned, setCleaned] = useState(false);

  const visibleFiles = files.filter((f) => {
    if (selectedCat && f.category !== selectedCat) return false;
    if (search.trim() && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const categories: { name: FileEntry['category']; size: string; icon: React.ReactNode }[] = [
    { name: 'Скачанные', size: '1.2 GB', icon: <Download className="w-4 h-4 text-[var(--os-accent-deep)]" /> },
    { name: 'Изображения', size: '4.6 GB', icon: <ImageIcon className="w-4 h-4 text-[var(--os-accent-deep)]" /> },
    { name: 'Аудио', size: '520 MB', icon: <Music className="w-4 h-4 text-[var(--os-accent-deep)]" /> },
    { name: 'Документы', size: '150 MB', icon: <FileText className="w-4 h-4 text-[var(--os-accent-deep)]" /> },
  ];

  const fileIcon = (kind: FileEntry['kind']) => {
    if (kind === 'apk') return <FileCode2 className="w-5 h-5 text-[#5b7f48]" />;
    if (kind === 'audio') return <Music className="w-5 h-5 text-[#c86d51]" />;
    if (kind === 'image') return <ImageIcon className="w-5 h-5 text-[#b37c4d]" />;
    return <FileText className="w-5 h-5 text-[#7a6d62]" />;
  };

  return (
    <div className="relative h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-11">
      {/* Header matching Phone 5 in reference image 8 */}
      <div className="px-5 flex items-center justify-between mb-3">
        <h1 className="font-display text-[22px] font-medium tracking-tight">Файлы</h1>
        <MoreVertical className="w-5 h-5 text-[var(--os-ink-muted)]" />
      </div>

      {/* Search */}
      <div className="px-4 mb-4">
        <div className="h-11 px-4 rounded-full bg-[var(--os-surface-container)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск файлов"
            className="flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[var(--os-ink-muted)]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-5">
        {activeTab === 'clean' ? (
          <div className="rounded-[24px] bg-[var(--os-surface)] p-5 text-center space-y-3 mt-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[var(--os-accent-soft)] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-[var(--os-accent-deep)]" />
            </div>
            <h2 className="font-display text-[17px] font-semibold">
              {cleaned ? 'Память очищена' : 'Ненужные файлы: 340 МБ'}
            </h2>
            <p className="text-[12.5px] text-[var(--os-ink-muted)]">
              {cleaned ? 'Временный кэш успешно удалён' : 'Кэш приложений и временные эскизы'}
            </p>
            <button
              onClick={() => setCleaned(true)}
              disabled={cleaned}
              className="px-6 h-11 rounded-full bg-[var(--os-accent-deep)] text-white text-[13px] font-semibold disabled:opacity-50 cursor-pointer"
            >
              {cleaned ? 'Готово' : 'Очистить 340 МБ'}
            </button>
          </div>
        ) : activeTab === 'share' ? (
          <div className="rounded-[24px] bg-[var(--os-surface)] p-5 text-center space-y-3 mt-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[var(--os-secondary-soft)] flex items-center justify-center">
              <Share2 className="w-6 h-6 text-[var(--os-ink)]" />
            </div>
            <h2 className="font-display text-[17px] font-semibold">Обмен рядом</h2>
            <p className="text-[12.5px] text-[var(--os-ink-muted)]">
              Передавайте файлы на устройства Pixel поблизости без интернета
            </p>
          </div>
        ) : (
          <>
            {/* Categories 2x2 Grid */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="font-display text-[13.5px] font-semibold">Категории</h2>
                {selectedCat && (
                  <button
                    onClick={() => setSelectedCat(null)}
                    className="text-[11.5px] text-[var(--os-accent-deep)] font-medium cursor-pointer"
                  >
                    Сбросить
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {categories.map((cat) => {
                  const active = selectedCat === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCat(active ? null : cat.name)}
                      className={`p-3.5 rounded-[20px] text-left transition cursor-pointer ${
                        active
                          ? 'bg-[var(--os-accent-soft)]'
                          : 'bg-[var(--os-surface)] hover:bg-[var(--os-surface-container)]/70'
                      }`}
                    >
                      <div className="mb-2">{cat.icon}</div>
                      <p className="text-[13px] font-semibold">{cat.name}</p>
                      <p className="text-[11px] text-[var(--os-ink-muted)] font-mono-num">{cat.size}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Storage Card */}
            <div>
              <h2 className="font-display text-[13.5px] font-semibold mb-2.5">Хранилища</h2>
              <div className="p-4 rounded-[22px] bg-[var(--os-surface-strong)]/70 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--os-surface)]/80 flex items-center justify-center shrink-0">
                    <HardDrive className="w-4 h-4 text-[var(--os-accent-deep)]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold">Внутренняя память</p>
                    <p className="text-[11.5px] text-[var(--os-ink-muted)] font-mono-num">
                      {cleaned ? '64.3 ГБ из 128 ГБ свободно' : '64 ГБ из 128 ГБ свободно'}
                    </p>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-[var(--os-surface)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--os-accent-deep)] transition-all duration-500"
                    style={{ width: cleaned ? '48%' : '50%' }}
                  />
                </div>
              </div>
            </div>

            {/* Recent files */}
            <div>
              <h2 className="font-display text-[13.5px] font-semibold mb-2.5">Недавние файлы</h2>
              <div className="space-y-1.5">
                {visibleFiles.map((file) => (
                  <button
                    key={file.id}
                    onClick={() => setPreview(file)}
                    className="w-full p-2.5 rounded-2xl bg-[var(--os-surface)] flex items-center gap-3 text-left hover:bg-[var(--os-surface-container)] transition cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[var(--os-surface-container)] flex items-center justify-center shrink-0">
                      {fileIcon(file.kind)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold truncate">{file.name}</p>
                      <p className="text-[11px] text-[var(--os-ink-muted)] font-mono-num">
                        {file.size} · {file.date}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Tabs */}
      <div className="shrink-0 pt-2 pb-3 px-4 bg-[var(--os-surface-container)]/92 flex items-center justify-around">
        {[
          { id: 'clean' as const, label: 'Очистка', icon: <Sparkles className="w-4 h-4" /> },
          { id: 'browse' as const, label: 'Просмотр', icon: <FolderSearch className="w-4 h-4" /> },
          { id: 'share' as const, label: 'Поделиться', icon: <Share2 className="w-4 h-4" /> },
        ].map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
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

      {/* File Preview Sheet */}
      {preview && (
        <div className="absolute inset-0 z-30 bg-black/30 backdrop-blur-sm flex items-end animate-sheet-up">
          <div className="w-full rounded-t-[28px] bg-[var(--os-canvas)] p-5 pb-10 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[var(--os-surface-container)] flex items-center justify-center shrink-0">
                  {fileIcon(preview.kind)}
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-semibold truncate">{preview.name}</p>
                  <p className="text-[11.5px] text-[var(--os-ink-muted)] font-mono-num">
                    {preview.category} · {preview.size}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPreview(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[var(--os-ink-muted)] leading-relaxed">
              {preview.description}
            </p>
            <p className="text-[11.5px] text-[var(--os-ink-muted)]">Изменён: {preview.date}</p>
          </div>
        </div>
      )}
    </div>
  );
}
