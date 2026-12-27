import {
  Calculator,
  Calendar,
  Camera,
  FolderOpen,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Music2,
  NotebookPen,
  Phone,
  Settings,
  Timer,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { AppId } from '../types';

export interface AppMeta {
  id: AppId;
  name: string;
  enName: string;
  tone: 'peach' | 'sand';
  icon: (className?: string) => ReactNode;
}

export const APP_LIST: AppMeta[] = [
  {
    id: 'phone',
    name: 'Телефон',
    enName: 'Phone',
    tone: 'peach',
    icon: (cls = 'w-5 h-5') => <Phone className={cls} strokeWidth={2} />,
  },
  {
    id: 'messages',
    name: 'Сообщения',
    enName: 'Messages',
    tone: 'sand',
    icon: (cls = 'w-5 h-5') => <MessageSquare className={cls} strokeWidth={2} />,
  },
  {
    id: 'camera',
    name: 'Камера',
    enName: 'Camera',
    tone: 'sand',
    icon: (cls = 'w-5 h-5') => <Camera className={cls} strokeWidth={2} />,
  },
  {
    id: 'calculator',
    name: 'Калькулятор',
    enName: 'Calculator',
    tone: 'peach',
    icon: (cls = 'w-5 h-5') => <Calculator className={cls} strokeWidth={2} />,
  },
  {
    id: 'clock',
    name: 'Таймер',
    enName: 'Timer',
    tone: 'sand',
    icon: (cls = 'w-5 h-5') => <Timer className={cls} strokeWidth={2} />,
  },
  {
    id: 'recorder',
    name: 'Диктофон',
    enName: 'Recorder',
    tone: 'peach',
    icon: (cls = 'w-5 h-5') => <Mic className={cls} strokeWidth={2} />,
  },
  {
    id: 'calendar',
    name: 'Календарь',
    enName: 'Calendar',
    tone: 'sand',
    icon: (cls = 'w-5 h-5') => <Calendar className={cls} strokeWidth={2} />,
  },
  {
    id: 'gallery',
    name: 'Галерея',
    enName: 'Gallery',
    tone: 'sand',
    icon: (cls = 'w-5 h-5') => <ImageIcon className={cls} strokeWidth={2} />,
  },
  {
    id: 'notes',
    name: 'Заметки',
    enName: 'Notes',
    tone: 'peach',
    icon: (cls = 'w-5 h-5') => <NotebookPen className={cls} strokeWidth={2} />,
  },
  {
    id: 'files',
    name: 'Файлы',
    enName: 'Files',
    tone: 'sand',
    icon: (cls = 'w-5 h-5') => <FolderOpen className={cls} strokeWidth={2} />,
  },
  {
    id: 'music',
    name: 'Музыка',
    enName: 'Music',
    tone: 'peach',
    icon: (cls = 'w-5 h-5') => <Music2 className={cls} strokeWidth={2} />,
  },
  {
    id: 'settings',
    name: 'Настройки',
    enName: 'Settings',
    tone: 'sand',
    icon: (cls = 'w-5 h-5') => <Settings className={cls} strokeWidth={2} />,
  },
];

export const APP_MAP: Record<AppId, AppMeta> = APP_LIST.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<AppId, AppMeta>);

export const DOCK_APPS: AppId[] = ['phone', 'messages', 'music', 'camera'];
