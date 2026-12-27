import { History, MoreVertical, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { CalcHistoryEntry } from '../../types';

interface CalculatorAppProps {
  history: CalcHistoryEntry[];
  onAddHistory: (entry: CalcHistoryEntry) => void;
  onClearHistory: () => void;
}

function safeEvaluate(raw: string): number | null {
  try {
    const cleaned = raw
      .replace(/,/g, '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/%/g, '/100');
    if (!/^[0-9+\-*/().\s]+$/.test(cleaned) || cleaned.trim() === '') return null;
    // Safe arithmetic parser via Function on strictly validated characters
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const val = fn();
    if (typeof val !== 'number' || !Number.isFinite(val)) return null;
    return val;
  } catch {
    return null;
  }
}

function formatNumberDisplay(val: string | number): string {
  if (typeof val === 'number') {
    const rounded = Math.round(val * 1e8) / 1e8;
    const [intPart, decPart] = String(rounded).split('.');
    const formattedInt = Number(intPart).toLocaleString('en-US');
    return decPart ? `${formattedInt}.${decPart}` : formattedInt;
  }
  return val;
}

export function CalculatorApp({ history, onAddHistory, onClearHistory }: CalculatorAppProps) {
  const [expression, setExpression] = useState('1,248 + 352');
  const [preview, setPreview] = useState('1,600');
  const [justEvaluated, setJustEvaluated] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);

  const updatePreview = (expr: string) => {
    const val = safeEvaluate(expr);
    if (val !== null) setPreview(formatNumberDisplay(val));
  };

  const handleDigit = (d: string) => {
    const next = justEvaluated ? d : expression === '0' ? d : expression + d;
    setExpression(next);
    setJustEvaluated(false);
    updatePreview(next);
  };

  const handleOperator = (op: string) => {
    const base = justEvaluated ? preview.replace(/,/g, '') : expression;
    const trimmed = base.trimEnd();
    const replaced = /[+−×÷]$/.test(trimmed)
      ? trimmed.slice(0, -1) + op
      : `${trimmed} ${op} `;
    setExpression(replaced);
    setJustEvaluated(false);
  };

  const handleParens = () => {
    const openCount = (expression.match(/\(/g) ?? []).length;
    const closeCount = (expression.match(/\)/g) ?? []).length;
    const char = openCount > closeCount && /[0-9)]$/.test(expression.trim()) ? ')' : '(';
    const next = justEvaluated && char === '(' ? '(' : expression + char;
    setExpression(next);
    setJustEvaluated(false);
    updatePreview(next);
  };

  const handlePercent = () => {
    const next = `${expression}%`;
    setExpression(next);
    setJustEvaluated(false);
    updatePreview(next);
  };

  const handleClear = () => {
    setExpression('0');
    setPreview('0');
    setJustEvaluated(true);
  };

  const handleBackspace = () => {
    if (expression.length <= 1) {
      handleClear();
      return;
    }
    const next = expression.trimEnd().slice(0, -1).trimEnd() || '0';
    setExpression(next);
    setJustEvaluated(false);
    updatePreview(next);
  };

  const handleEquals = () => {
    const val = safeEvaluate(expression);
    if (val === null) return;
    const formatted = formatNumberDisplay(val);
    onAddHistory({
      id: `calc_${Date.now()}`,
      expression,
      result: formatted,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setPreview(formatted);
    setJustEvaluated(true);
  };

  const keyBase =
    'h-full min-h-[44px] max-h-[58px] rounded-full flex items-center justify-center font-display text-[21px] font-medium transition-transform duration-100 active:scale-[0.93] select-none shadow-[0_1px_2px_rgba(43,33,30,0.04)]';

  return (
    <div className="relative h-full w-full flex flex-col bg-[var(--os-canvas)] text-[var(--os-ink)] pt-8 pb-3 overflow-hidden">
      {/* Top display container sized cleanly for 7" 10:16 screen */}
      <div className="rounded-b-[28px] bg-[var(--os-surface-strong)]/65 px-5 pt-2 pb-4 flex flex-col justify-between min-h-[145px] basis-[34%] shrink-0">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setHistoryOpen(true)}
            aria-label="Open calculation history"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink)]/80 active:bg-black/10"
          >
            <History className="w-5 h-5" />
          </button>
          <button
            onClick={handleBackspace}
            aria-label="Delete last digit"
            title="Delete last character"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink)]/80 active:bg-black/10"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-end justify-end gap-1.5 mt-2">
          <div className="text-[19px] font-medium text-[var(--os-ink-muted)] tracking-tight font-mono-num text-right break-all line-clamp-2">
            {expression}
          </div>
          <div className="font-display text-[44px] font-medium leading-none tracking-tight text-[var(--os-ink)] font-mono-num">
            {preview}
          </div>
        </div>
      </div>

      {/* Keypad fills remaining space cleanly so all 5 rows are always visible */}
      <div className="flex-1 min-h-0 px-4 pt-3 pb-1 grid grid-cols-4 grid-rows-5 gap-2.5 items-center">
        {/* Row 1 */}
        <button
          onClick={handleClear}
          className={`${keyBase} bg-[#f5bca4] dark:bg-[#704030] text-[var(--os-ink)] text-[19px] font-semibold`}
        >
          AC
        </button>
        <button
          onClick={handleParens}
          className={`${keyBase} bg-[#dad4b8] dark:bg-[#494a36] text-[var(--os-ink)] text-[20px]`}
        >
          ( )
        </button>
        <button
          onClick={handlePercent}
          className={`${keyBase} bg-[#dad4b8] dark:bg-[#494a36] text-[var(--os-ink)] text-[21px]`}
        >
          %
        </button>
        {/* Signature split terracotta/sage divide button from mockup */}
        <button
          onClick={() => handleOperator('÷')}
          className={`${keyBase} text-[var(--os-ink)] text-[26px] overflow-hidden relative`}
          style={{
            background: 'linear-gradient(to bottom, #d9886b 50%, #b6b88f 50%)',
          }}
        >
          <span className="relative z-10 text-[#2b211e]">÷</span>
        </button>

        {/* Row 2 */}
        {['7', '8', '9'].map((n) => (
          <button
            key={n}
            onClick={() => handleDigit(n)}
            className={`${keyBase} bg-[var(--os-surface)] text-[var(--os-ink)]`}
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => handleOperator('×')}
          className={`${keyBase} bg-[#d9886b] dark:bg-[#8d4b36] text-[#2b211e] dark:text-white text-[26px]`}
        >
          ×
        </button>

        {/* Row 3 */}
        {['4', '5', '6'].map((n) => (
          <button
            key={n}
            onClick={() => handleDigit(n)}
            className={`${keyBase} bg-[var(--os-surface)] text-[var(--os-ink)]`}
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => handleOperator('−')}
          className={`${keyBase} bg-[#d9886b] dark:bg-[#8d4b36] text-[#2b211e] dark:text-white text-[26px]`}
        >
          −
        </button>

        {/* Row 4 */}
        {['1', '2', '3'].map((n) => (
          <button
            key={n}
            onClick={() => handleDigit(n)}
            className={`${keyBase} bg-[var(--os-surface)] text-[var(--os-ink)]`}
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => handleOperator('+')}
          className={`${keyBase} bg-[#b7b992] dark:bg-[#53583d] text-[#2b211e] dark:text-white text-[26px]`}
        >
          +
        </button>

        {/* Row 5 */}
        <button
          onClick={() => handleDigit('0')}
          className={`${keyBase} bg-[var(--os-surface)] text-[var(--os-ink)]`}
        >
          0
        </button>
        <button
          onClick={() => handleDigit('.')}
          className={`${keyBase} bg-[var(--os-surface)] text-[var(--os-ink)] text-[26px]`}
        >
          .
        </button>
        <button
          onClick={handleEquals}
          className={`${keyBase} col-span-2 bg-[#f5b49b] dark:bg-[#b86248] text-[#2b211e] dark:text-white text-[28px]`}
        >
          =
        </button>
      </div>

      {/* History Drawer */}
      {historyOpen && (
        <div className="absolute inset-0 z-20 bg-[var(--os-canvas)]/96 backdrop-blur-md pt-12 pb-10 px-5 flex flex-col animate-sheet-up">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-[18px] font-semibold">История вычислений</h2>
            <div className="flex items-center gap-1">
              {history.length > 0 && (
                <button
                  onClick={onClearHistory}
                  aria-label="Clear history"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink-muted)] hover:bg-[var(--os-surface-container)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--os-ink)] hover:bg-[var(--os-surface-container)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5">
            {history.length === 0 ? (
              <p className="text-[13px] text-[var(--os-ink-muted)] py-12 text-center">
                История пока пуста
              </p>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setExpression(item.expression);
                    setPreview(item.result);
                    setJustEvaluated(true);
                    setHistoryOpen(false);
                  }}
                  className="w-full text-right p-4 rounded-2xl bg-[var(--os-surface)] hover:bg-[var(--os-surface-container)] transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--os-ink-muted)] mb-1">
                    <span>{item.timestamp}</span>
                    <span className="font-mono-num">{item.expression}</span>
                  </div>
                  <div className="text-[24px] font-semibold text-[var(--os-ink)] font-mono-num">
                    = {item.result}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
