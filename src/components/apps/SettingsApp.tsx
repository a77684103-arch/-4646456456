import {
  ArrowLeft,
  BatteryMedium,
  Bell,
  ChevronRight,
  Info,
  LayoutGrid,
  Palette,
  Search,
  Smartphone,
  Sun,
  Wifi,
} from 'lucide-react';
import { useState } from 'react';
import type { SystemSettings, ThemePalette, WallpaperId } from '../../types';
import { UserAvatar, WallpaperArt } from '../Artwork';

interface SettingsAppProps {
  settings: SystemSettings;
  onUpdateSettings: (patch: Partial<SystemSettings>) => void;
}

type SubPage = 'main' | 'wallpaper' | 'display' | 'about';

export function SettingsApp({ settings, onUpdateSettings }: SettingsAppProps) {
  const [sub, setSub] = useState<SubPage>('main');
  const [search, setSearch] = useState('');

  if (sub === 'wallpaper') {
    const wallpapers: { id: WallpaperId; label: string }[] = [
      { id: 'terracotta_waves', label: 'Терракотовые волны' },
      { id: 'sage_dunes', label: 'Шалфейные дюны' },
      { id: 'warm_horizon', label: 'Тёплый горизонт' },
    ];
    const palettes: { id: ThemePalette; label: string; dot: string }[] = [
      { id: 'terracotta', label: 'Terracotta Peach', dot: '#c86d51' },
      { id: 'sage', label: 'Sage Green', dot: '#6c8055' },
    ];

    return (
      <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-10 px-5 animate-sheet-up overflow-y-auto no-scrollbar">
        <div className="flex items-center gap-3 py-2 mb-4">
          <button
            onClick={() => setSub('main')}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-[19px] font-medium">Обои и стиль</h1>
        </div>

        {/* Wallpaper selector */}
        <p className="text-[12px] font-medium text-[var(--os-ink-muted)] mb-2.5">Обои рабочего стола</p>
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          {wallpapers.map((wp) => {
            const active = settings.wallpaper === wp.id;
            return (
              <button
                key={wp.id}
                onClick={() => onUpdateSettings({ wallpaper: wp.id })}
                className="text-center cursor-pointer group"
              >
                <div
                  className={`aspect-[9/16] rounded-[18px] overflow-hidden border-[3px] transition ${
                    active ? 'border-[var(--os-accent-deep)] shadow-md' : 'border-transparent'
                  }`}
                >
                  <WallpaperArt id={wp.id} dark={settings.darkMode} />
                </div>
                <span className="block text-[10.5px] mt-1.5 text-[var(--os-ink-muted)] leading-tight">
                  {wp.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Material You palette */}
        <p className="text-[12px] font-medium text-[var(--os-ink-muted)] mb-2.5">Палитра Material You</p>
        <div className="space-y-2 mb-6">
          {palettes.map((p) => {
            const active = settings.palette === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onUpdateSettings({ palette: p.id })}
                className={`w-full p-3.5 rounded-[20px] flex items-center justify-between cursor-pointer transition ${
                  active ? 'bg-[var(--os-accent-soft)]/70' : 'bg-[var(--os-surface)]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span style={{ backgroundColor: p.dot }} className="w-6 h-6 rounded-full" />
                  <span className="text-[13.5px] font-medium">{p.label}</span>
                </div>
                <span className={`w-4 h-4 rounded-full border-2 ${active ? 'bg-[var(--os-accent-deep)] border-[var(--os-accent-deep)]' : 'border-[var(--os-ink-muted)]/40'}`} />
              </button>
            );
          })}
        </div>

        {/* Dark Theme Toggle */}
        <div className="p-4 rounded-[22px] bg-[var(--os-surface)] flex items-center justify-between">
          <div>
            <p className="text-[14px] font-semibold">Тёмная тема</p>
            <p className="text-[11.5px] text-[var(--os-ink-muted)]">Мягкий тёплый графит</p>
          </div>
          <button
            onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              settings.darkMode ? 'bg-[var(--os-accent)]' : 'bg-[var(--os-surface-container)]'
            }`}
          >
            <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.darkMode ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </div>
    );
  }

  if (sub === 'display') {
    return (
      <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-10 px-5 animate-sheet-up space-y-4">
        <div className="flex items-center gap-3 py-2">
          <button
            onClick={() => setSub('main')}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-[19px] font-medium">Экран</h1>
        </div>

        <div className="p-4 rounded-[22px] bg-[var(--os-surface)] space-y-3">
          <p className="text-[13.5px] font-semibold">Яркость экрана · {settings.brightness}%</p>
          <input
            type="range"
            min={30}
            max={100}
            value={settings.brightness}
            onChange={(e) => onUpdateSettings({ brightness: Number(e.target.value) })}
            className="m3-slider w-full"
            style={{
              background: `linear-gradient(to right, var(--os-accent) 0%, var(--os-accent) ${((settings.brightness - 30) / 70) * 100}%, var(--os-surface-strong) ${((settings.brightness - 30) / 70) * 100}%, var(--os-surface-strong) 100%)`,
            }}
          />
        </div>

        <div className="p-4 rounded-[22px] bg-[var(--os-surface)] flex items-center justify-between">
          <div>
            <p className="text-[13.5px] font-semibold">Режим навигации</p>
            <p className="text-[11.5px] text-[var(--os-ink-muted)]">
              {settings.navMode === 'gesture' ? 'Жестовая полоса' : 'Три кнопки'}
            </p>
          </div>
          <button
            onClick={() => onUpdateSettings({ navMode: settings.navMode === 'gesture' ? 'buttons' : 'gesture' })}
            className="px-3.5 py-1.5 rounded-full bg-[var(--os-accent-soft)] text-[12px] font-medium cursor-pointer"
          >
            Переключить
          </button>
        </div>

        <div className="p-4 rounded-[22px] bg-[var(--os-surface)] flex items-center justify-between">
          <div>
            <p className="text-[13.5px] font-semibold">Живые часы в строке</p>
            <p className="text-[11.5px] text-[var(--os-ink-muted)]">
              {settings.useLiveClock ? 'Реальное время' : 'Фикс. 09:30 (как на макете)'}
            </p>
          </div>
          <button
            onClick={() => onUpdateSettings({ useLiveClock: !settings.useLiveClock })}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              settings.useLiveClock ? 'bg-[var(--os-accent)]' : 'bg-[var(--os-surface-container)]'
            }`}
          >
            <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.useLiveClock ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </div>
    );
  }

  if (sub === 'about') {
    return (
      <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-10 pb-10 px-5 animate-sheet-up space-y-3">
        <div className="flex items-center gap-3 py-2 mb-2">
          <button
            onClick={() => setSub('main')}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--os-surface-container)] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-[19px] font-medium">О телефоне</h1>
        </div>
        {[
          ['Устройство', 'Galaxy Tab 7"'],
          ['Экран', '7.0" · 800×1280 (10:16)'],
          ['Версия Android', '16 (Material You)'],
          ['Патч безопасности', '5 декабря 2026'],
          ['Память', '64 ГБ свободно из 128 ГБ'],
          ['Аккумулятор', '84% · Зарядки хватит надолго'],
        ].map(([k, v]) => (
          <div key={k} className="p-4 rounded-[20px] bg-[var(--os-surface)]">
            <p className="text-[11.5px] text-[var(--os-ink-muted)]">{k}</p>
            <p className="text-[14px] font-semibold mt-0.5">{v}</p>
          </div>
        ))}
      </div>
    );
  }

  const rows = [
    {
      title: 'Сеть и интернет',
      desc: settings.wifi ? 'Wi-Fi, мобильная сеть 5G' : 'Wi-Fi выключен',
      icon: <Wifi className="w-4 h-4 text-[#5e6e48]" />,
      bg: '#d7e0c6',
      action: () => onUpdateSettings({ wifi: !settings.wifi }),
    },
    {
      title: 'Подключенные устройства',
      desc: settings.bluetooth ? 'Bluetooth активен, NFC' : 'Bluetooth, NFC',
      icon: <Smartphone className="w-4 h-4 text-[#b35c40]" />,
      bg: '#f5d4c6',
      action: () => onUpdateSettings({ bluetooth: !settings.bluetooth }),
    },
    {
      title: 'Приложения',
      desc: 'Недавние, разрешения',
      icon: <LayoutGrid className="w-4 h-4 text-[#8c5a44]" />,
      bg: '#f0dfd4',
      action: () => setSub('about'),
    },
    {
      title: 'Уведомления',
      desc: settings.dnd ? 'Режим «Не беспокоить»' : 'История, настройки',
      icon: <Bell className="w-4 h-4 text-[#9a7340]" />,
      bg: '#f4e5c8',
      action: () => onUpdateSettings({ dnd: !settings.dnd }),
    },
    {
      title: 'Батарея',
      desc: settings.batterySaver ? '84% · Экономия заряда' : '84% · Хватит надолго',
      icon: <BatteryMedium className="w-4 h-4 text-[#5b6f47]" />,
      bg: '#dbe3ca',
      action: () => onUpdateSettings({ batterySaver: !settings.batterySaver }),
    },
    {
      title: 'Экран',
      desc: `Яркость ${settings.brightness}%, навигация`,
      icon: <Sun className="w-4 h-4 text-[#a85e3f]" />,
      bg: '#f5dcd0',
      action: () => setSub('display'),
    },
    {
      title: 'Обои и стиль',
      desc: 'Палитра Material You, тёмная тема',
      icon: <Palette className="w-4 h-4 text-[#b35c40]" />,
      bg: '#f6d4c4',
      action: () => setSub('wallpaper'),
    },
    {
      title: 'О телефоне',
      desc: 'Pixel 9 Pro · Android 16',
      icon: <Info className="w-4 h-4 text-[#6d5d54]" />,
      bg: '#e9dfd8',
      action: () => setSub('about'),
    },
  ].filter(
    (r) =>
      !search.trim() ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.desc.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-11 pb-8 px-4 overflow-y-auto no-scrollbar">
      {/* Header matching Phone 2 in reference image 8 */}
      <div className="flex items-center justify-between px-1 mb-4">
        <h1 className="font-display text-[26px] font-medium tracking-tight">Настройки</h1>
        <UserAvatar size={36} />
      </div>

      {/* Search */}
      <div className="h-11 px-4 rounded-full bg-[var(--os-surface)] flex items-center gap-2.5 mb-3 shadow-[0_1px_2px_rgba(43,33,30,0.04)]">
        <Search className="w-4 h-4 text-[var(--os-ink-muted)]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск в настройках"
          className="flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-[var(--os-ink-muted)]"
        />
      </div>

      {/* Finish setup banner */}
      <button
        onClick={() => setSub('wallpaper')}
        className="w-full mb-3 px-4 py-3.5 rounded-[22px] bg-[#f4cbb7] dark:bg-[#5c3629] flex items-center justify-between text-left cursor-pointer active:scale-[0.98] transition"
      >
        <span className="text-[13.5px] font-semibold text-[#2b211e] dark:text-[#fdf0e8]">
          Завершите настройку Pixel
        </span>
        <ChevronRight className="w-4 h-4 text-[#2b211e] dark:text-[#fdf0e8]" />
      </button>

      {/* Settings List */}
      <div className="space-y-1.5">
        {rows.map((r) => (
          <button
            key={r.title}
            onClick={r.action}
            className="w-full px-3.5 py-3 rounded-[22px] bg-[var(--os-surface)] flex items-center gap-3.5 text-left hover:bg-[var(--os-surface-container)]/70 transition cursor-pointer active:scale-[0.99]"
          >
            <span
              style={{ backgroundColor: settings.darkMode ? 'var(--os-surface-container)' : r.bg }}
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            >
              {r.icon}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13.5px] font-semibold truncate">{r.title}</p>
              <p className="text-[11.5px] text-[var(--os-ink-muted)] truncate">{r.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
