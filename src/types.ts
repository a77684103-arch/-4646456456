export type AppId =
  | 'phone'
  | 'messages'
  | 'camera'
  | 'calculator'
  | 'clock'
  | 'recorder'
  | 'calendar'
  | 'gallery'
  | 'notes'
  | 'files'
  | 'music'
  | 'settings';

export type ThemePalette = 'terracotta' | 'sage';
export type WallpaperId = 'terracotta_waves' | 'sage_dunes' | 'warm_horizon';

export interface NotificationItem {
  id: string;
  appId: AppId;
  appName: string;
  title: string;
  body: string;
  time: string;
  unread?: boolean;
}

export interface CalcHistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export interface CalendarEvent {
  id: string;
  day: number; // day in December 2026
  title: string;
  timeRange: string;
  location: string;
  tone: 'peach' | 'sage' | 'outline';
  avatars?: number;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  category: 'Идеи' | 'Списки' | 'Учеба' | 'Работа';
  tone: 'peach' | 'sage' | 'sand' | 'blush';
  pinned?: boolean;
  isChecklist?: boolean;
  items?: { id: string; text: string; done: boolean }[];
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  fromMe: boolean;
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  name: string;
  subtitle?: string;
  category: 'Личные' | 'Рабочие' | 'Коды';
  avatarTone: string;
  initials: string;
  unreadCount: number;
  isOnline?: boolean;
  isGoogle?: boolean;
  starred?: boolean;
  archived?: boolean;
  messages: ChatMessage[];
}

export interface GalleryPhoto {
  id: string;
  title: string;
  group: 'Сегодня • 27 декабря' | 'Вчера • 26 декабря';
  location: string;
  artKey: 'park' | 'coffee' | 'portrait' | 'phone' | 'river' | 'building' | 'cat' | 'cafe' | 'snow';
  dataUrl?: string;
  favorite?: boolean;
  category: 'Фото' | 'Скриншоты';
}

export interface RecordingItem {
  id: string;
  title: string;
  durationSec: number;
  dateLabel: string;
  transcript: { time: string; speaker: string; text: string }[];
  bookmarks: string[];
  audioUrl?: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  artKey: 'dunes' | 'neon' | 'summer' | 'autumn';
  objectUrl?: string;
  synthFreqs: number[];
  lyrics: string[];
}

export interface AlarmItem {
  id: string;
  time: string;
  label: string;
  days: string;
  enabled: boolean;
}

export interface SystemSettings {
  palette: ThemePalette;
  darkMode: boolean;
  wallpaper: WallpaperId;
  wifi: boolean;
  bluetooth: boolean;
  flashlight: boolean;
  batterySaver: boolean;
  dnd: boolean;
  brightness: number; // 25..100
  useLiveClock: boolean;
  navMode: 'gesture' | 'buttons';
  ownerName: string;
}

export interface FileEntry {
  id: string;
  name: string;
  category: 'Скачанные' | 'Изображения' | 'Аудио' | 'Документы';
  size: string;
  date: string;
  kind: 'apk' | 'audio' | 'image' | 'doc';
  description: string;
}
