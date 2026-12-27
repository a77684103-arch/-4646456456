import {
  ArrowBigUp,
  ChevronDown,
  CornerDownLeft,
  Delete,
  Globe,
} from 'lucide-react';
import { useState } from 'react';
import { playHapticTick } from '../utils/audioSynth';

interface OnScreenKeyboardProps {
  visible: boolean;
  targetEl: HTMLInputElement | HTMLTextAreaElement | null;
  onDismiss: () => void;
}

const RU_ROWS = [
  ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х'],
  ['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
  ['я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю'],
];

const EN_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const NUM_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '₽', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

const RU_SUGGESTIONS = ['Привет!', 'Ок', '👍', 'Спасибо'];
const EN_SUGGESTIONS = ['Hello!', 'Ok', '👍', 'Thanks'];

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
  descriptor?.set?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

export function OnScreenKeyboard({ visible, targetEl, onDismiss }: OnScreenKeyboardProps) {
  const [lang, setLang] = useState<'ru' | 'en'>('ru');
  const [symbols, setSymbols] = useState(false);
  const [shifted, setShifted] = useState(false);

  if (!visible || !targetEl) return null;

  const insertText = (text: string) => {
    playHapticTick();
    if (!targetEl) return;
    const start = targetEl.selectionStart ?? targetEl.value.length;
    const end = targetEl.selectionEnd ?? targetEl.value.length;
    const nextValue = targetEl.value.slice(0, start) + text + targetEl.value.slice(end);
    setNativeValue(targetEl, nextValue);
    const caret = start + text.length;
    try {
      targetEl.setSelectionRange(caret, caret);
    } catch {
      // ignore on non-selectable input types
    }
    if (shifted) setShifted(false);
  };

  const handleBackspace = () => {
    playHapticTick();
    if (!targetEl) return;
    const start = targetEl.selectionStart ?? targetEl.value.length;
    const end = targetEl.selectionEnd ?? targetEl.value.length;
    if (start === 0 && end === 0) return;
    const nextValue =
      start !== end
        ? targetEl.value.slice(0, start) + targetEl.value.slice(end)
        : targetEl.value.slice(0, start - 1) + targetEl.value.slice(end);
    setNativeValue(targetEl, nextValue);
    const caret = start !== end ? start : Math.max(0, start - 1);
    try {
      targetEl.setSelectionRange(caret, caret);
    } catch {
      // ignore
    }
  };

  const handleEnter = () => {
    playHapticTick();
    if (!targetEl) return;
    if (targetEl instanceof HTMLTextAreaElement) {
      insertText('\n');
      return;
    }
    const form = targetEl.closest('form');
    if (form) {
      form.requestSubmit();
    } else {
      onDismiss();
    }
  };

  const rows = symbols ? NUM_ROWS : lang === 'ru' ? RU_ROWS : EN_ROWS;
  const suggestions = lang === 'ru' ? RU_SUGGESTIONS : EN_SUGGESTIONS;

  const keyCls =
    'h-[38px] rounded-[9px] bg-[var(--os-surface)] text-[var(--os-ink)] text-[14.5px] font-medium flex items-center justify-center shadow-[0_1px_0_rgba(0,0,0,0.18)] active:bg-[var(--os-accent-soft)] active:scale-[0.94] transition-transform duration-75 select-none';
  const modCls =
    'h-[38px] rounded-[9px] bg-[var(--os-surface-strong)]/75 text-[var(--os-ink)] text-[12px] font-semibold flex items-center justify-center shadow-[0_1px_0_rgba(0,0,0,0.14)] active:bg-[var(--os-accent-soft)] active:scale-[0.94] transition-transform duration-75 select-none';

  return (
    <div
      onPointerDown={(e) => e.preventDefault()}
      className="absolute bottom-0 inset-x-0 z-[50] bg-[var(--os-canvas-alt)]/97 backdrop-blur-xl border-t border-[var(--os-surface-border)] px-1.5 pt-1.5 pb-2.5 shadow-[0_-10px_28px_rgba(0,0,0,0.2)] animate-sheet-up select-none"
    >
      {/* Top Suggestions & Hide Toolbar */}
      <div className="flex items-center justify-between gap-1 px-1 mb-1.5">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {suggestions.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => insertText(chip === '👍' ? '👍' : `${chip} `)}
              className="px-2.5 py-1 rounded-full bg-[var(--os-surface-container)] text-[11.5px] font-medium text-[var(--os-ink)] whitespace-nowrap active:bg-[var(--os-accent-soft)]"
            >
              {chip}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Скрыть клавиатуру"
          className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--os-ink-muted)] active:bg-[var(--os-surface-container)] shrink-0"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Letter / Symbol Rows */}
      <div className="space-y-1.5">
        {/* Row 1 */}
        <div className="flex gap-[3px]">
          {rows[0].map((ch) => {
            const label = shifted && !symbols ? ch.toUpperCase() : ch;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => insertText(label)}
                className={`${keyCls} flex-1 min-w-0`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Row 2 */}
        <div className={`flex gap-[3px] ${lang === 'en' && !symbols ? 'px-3' : ''}`}>
          {rows[1].map((ch) => {
            const label = shifted && !symbols ? ch.toUpperCase() : ch;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => insertText(label)}
                className={`${keyCls} flex-1 min-w-0`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Row 3 with Shift & Backspace */}
        <div className="flex gap-[3px]">
          <button
            type="button"
            onClick={() => {
              playHapticTick();
              if (symbols) setSymbols(false);
              else setShifted((v) => !v);
            }}
            aria-label="Shift"
            className={`${modCls} w-[40px] shrink-0 ${shifted && !symbols ? '!bg-[var(--os-accent-deep)] !text-white' : ''}`}
          >
            <ArrowBigUp className={`w-4 h-4 ${shifted && !symbols ? 'fill-current' : ''}`} />
          </button>

          {rows[2].map((ch) => {
            const label = shifted && !symbols ? ch.toUpperCase() : ch;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => insertText(label)}
                className={`${keyCls} flex-1 min-w-0`}
              >
                {label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Удалить"
            className={`${modCls} w-[40px] shrink-0`}
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>

        {/* Row 4: ?123, Globe, Comma, Spacebar, Period, Enter */}
        <div className="flex gap-[4px]">
          <button
            type="button"
            onClick={() => {
              playHapticTick();
              setSymbols((v) => !v);
            }}
            className={`${modCls} w-[48px] shrink-0`}
          >
            {symbols ? 'АБВ' : '?123'}
          </button>

          <button
            type="button"
            onClick={() => {
              playHapticTick();
              setSymbols(false);
              setLang((l) => (l === 'ru' ? 'en' : 'ru'));
            }}
            aria-label="Сменить язык"
            className={`${modCls} w-[36px] shrink-0`}
          >
            <Globe className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => insertText(',')}
            className={`${keyCls} w-[30px] shrink-0`}
          >
            ,
          </button>

          <button
            type="button"
            onClick={() => insertText(' ')}
            className={`${keyCls} flex-1 text-[12px] text-[var(--os-ink-muted)] font-normal`}
          >
            {lang === 'ru' ? 'Русский' : 'English'}
          </button>

          <button
            type="button"
            onClick={() => insertText('.')}
            className={`${keyCls} w-[30px] shrink-0`}
          >
            .
          </button>

          <button
            type="button"
            onClick={handleEnter}
            aria-label="Ввод"
            className="h-[38px] w-[48px] rounded-[9px] bg-[var(--os-accent-deep)] text-white flex items-center justify-center shadow-[0_1px_0_rgba(0,0,0,0.2)] active:scale-[0.94] transition-transform shrink-0"
          >
            <CornerDownLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
