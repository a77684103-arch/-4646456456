import { Album, BookImage, Heart, Image as ImageIcon, Mic, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { GalleryPhoto } from '../../types';
import { GalleryPhotoArt, UserAvatar } from '../Artwork';

interface GalleryAppProps {
  photos: GalleryPhoto[];
  onToggleFavorite: (id: string) => void;
  onDeletePhoto: (id: string) => void;
}

export function GalleryApp({ photos, onToggleFavorite, onDeletePhoto }: GalleryAppProps) {
  const [chip, setChip] = useState<'Фото' | 'Альбомы' | 'Избранное' | 'Скриншоты'>('Фото');
  const [search, setSearch] = useState('');
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);

  const filtered = photos.filter((p) => {
    if (chip === 'Избранное' && !p.favorite) return false;
    if (chip === 'Скриншоты' && p.category !== 'Скриншоты') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
    }
    return true;
  });

  const todayPhotos = filtered.filter((p) => p.group === 'Сегодня • 27 декабря');
  const yesterdayPhotos = filtered.filter((p) => p.group === 'Вчера • 26 декабря');
  const activePhoto = photos.find((p) => p.id === activePhotoId) ?? null;

  return (
    <div className="relative h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-11">
      {/* Header matching Phone 1 in reference image 6 */}
      <div className="px-5 flex items-center justify-between mb-3">
        <h1 className="font-display text-[22px] font-medium tracking-tight">Галерея</h1>
        <UserAvatar size={32} />
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <div className="h-11 px-4 rounded-full bg-[var(--os-surface-container)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск в Галерее"
            className="flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[var(--os-ink-muted)]"
          />
          <Mic className="w-4 h-4 text-[var(--os-ink-muted)]" />
        </div>
      </div>

      {/* Chips */}
      <div className="px-4 flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar">
        {(['Фото', 'Альбомы', 'Избранное', 'Скриншоты'] as const).map((c) => (
          <button
            key={c}
            onClick={() => setChip(c)}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 border cursor-pointer transition ${
              chip === c
                ? 'bg-[var(--os-accent-soft)] border-transparent text-[var(--os-ink)]'
                : 'bg-transparent border-[var(--os-surface-border)] text-[var(--os-ink-muted)]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Photo Grid */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6 space-y-5">
        {chip === 'Альбомы' ? (
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'Камера', count: photos.filter((p) => p.category === 'Фото').length, sample: photos[0] },
              { name: 'Избранное', count: photos.filter((p) => p.favorite).length, sample: photos[2] ?? photos[0] },
              { name: 'Скриншоты', count: photos.filter((p) => p.category === 'Скриншоты').length, sample: photos[4] ?? photos[0] },
              { name: 'Воспоминания', count: 3, sample: photos[5] ?? photos[0] },
            ].map((alb) => (
              <button
                key={alb.name}
                onClick={() => {
                  if (alb.name === 'Избранное') setChip('Избранное');
                  else if (alb.name === 'Скриншоты') setChip('Скриншоты');
                  else setChip('Фото');
                }}
                className="text-left cursor-pointer group"
              >
                <div className="aspect-square rounded-[22px] overflow-hidden mb-1.5">
                  {alb.sample && <GalleryPhotoArt photo={alb.sample} />}
                </div>
                <p className="text-[13px] font-semibold">{alb.name}</p>
                <p className="text-[11px] text-[var(--os-ink-muted)] font-mono-num">{alb.count} фото</p>
              </button>
            ))}
          </div>
        ) : (
          <>
            {todayPhotos.length > 0 && (
              <div>
                <h2 className="font-display text-[13.5px] font-semibold">Сегодня • 27 декабря</h2>
                <p className="text-[11.5px] text-[var(--os-ink-muted)] mb-2.5">Парк, Прогулка</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {todayPhotos.map((p) => {
                    const isMemory = p.artKey === 'snow';
                    return (
                      <button
                        key={p.id}
                        onClick={() => setActivePhotoId(p.id)}
                        className={`relative aspect-square rounded-[12px] overflow-hidden cursor-pointer active:scale-95 transition-transform ${
                          isMemory ? 'row-span-1' : ''
                        }`}
                      >
                        <GalleryPhotoArt photo={p} />
                        {isMemory && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent p-2 flex flex-col justify-between text-left text-white">
                            <span className="text-[9.5px] font-semibold leading-tight">
                              Воспоминания
                              <span className="block font-normal opacity-85">Год назад</span>
                            </span>
                            <span className="text-[9.5px] font-medium">Снежный день</span>
                          </div>
                        )}
                        {p.favorite && !isMemory && (
                          <Heart className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 fill-white text-white drop-shadow" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {yesterdayPhotos.length > 0 && (
              <div>
                <h2 className="font-display text-[13.5px] font-semibold mb-2.5">Вчера • 26 декабря</h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {yesterdayPhotos.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setActivePhotoId(p.id)}
                      className="relative aspect-square rounded-[12px] overflow-hidden cursor-pointer active:scale-95 transition-transform"
                    >
                      <GalleryPhotoArt photo={p} />
                      {p.favorite && (
                        <Heart className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 fill-white text-white drop-shadow" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="shrink-0 pt-2 pb-3 px-2 bg-[var(--os-surface-container)]/92 flex items-center justify-around">
        {[
          { label: 'Фото', icon: <ImageIcon className="w-4 h-4" />, active: chip === 'Фото', onClick: () => setChip('Фото') },
          { label: 'Поиск', icon: <Search className="w-4 h-4" />, active: false, onClick: () => setChip('Фото') },
          { label: 'Альбомы', icon: <Album className="w-4 h-4" />, active: chip === 'Альбомы', onClick: () => setChip('Альбомы') },
          { label: 'Библиотека', icon: <BookImage className="w-4 h-4" />, active: chip === 'Избранное', onClick: () => setChip('Избранное') },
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

      {/* Fullscreen Photo Modal */}
      {activePhoto && (
        <div className="absolute inset-0 z-30 bg-black/95 text-white flex flex-col pt-12 pb-10 px-4 animate-pop-in">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setActivePhotoId(null)}
              aria-label="Close photo"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center">
              <p className="text-[13.5px] font-semibold">{activePhoto.title}</p>
              <p className="text-[11px] text-white/70">{activePhoto.location}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onToggleFavorite(activePhoto.id)}
                aria-label="Favorite photo"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${activePhoto.favorite ? 'fill-[#f6c7b2] text-[#f6c7b2]' : ''}`}
                />
              </button>
              <button
                onClick={() => {
                  onDeletePhoto(activePhoto.id);
                  setActivePhotoId(null);
                }}
                aria-label="Delete photo"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 rounded-[24px] overflow-hidden flex items-center justify-center">
            <GalleryPhotoArt photo={activePhoto} className="w-full h-full max-h-[540px] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
