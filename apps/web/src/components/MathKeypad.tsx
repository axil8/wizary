// Maths keypad for the free self-check: a docked tray that types into whichever step field is active.
// The phone keyboard stays shut (inputMode="none"); a physical keyboard still works. The grid is LTR.
import { useState, type RefObject } from 'react';
import './keypad.css';

type Key = { label: string; insert?: string; act?: 'back' | 'left' | 'right' | 'clear'; cls?: string; aria?: string };

const NUMBERS: Key[] = [
  { label: '7' }, { label: '8' }, { label: '9' }, { label: '(', cls: 'op' }, { label: ')', cls: 'op' }, { label: '⌫', act: 'back', cls: 'op', aria: 'امسح' },
  { label: '4' }, { label: '5' }, { label: '6' }, { label: '×', cls: 'op' }, { label: '÷', cls: 'op' }, { label: '√', insert: '√(', cls: 'op', aria: 'جذر' },
  { label: '1' }, { label: '2' }, { label: '3' }, { label: '+', cls: 'op' }, { label: '−', insert: '-', cls: 'op', aria: 'ناقص' }, { label: 'xⁿ', insert: '^', cls: 'op', aria: 'أس' },
  { label: '0' }, { label: '.' }, { label: '/', cls: 'op', aria: 'كسر' }, { label: 'x', cls: 'op' }, { label: 'π', cls: 'op' }, { label: '=', cls: 'op' },
];
const MORE: Key[] = [
  { label: 'y', cls: 'op' }, { label: '<', cls: 'op' }, { label: '>', cls: 'op' }, { label: '≤', cls: 'op' }, { label: '≥', cls: 'op' }, { label: '⌫', act: 'back', cls: 'op', aria: 'امسح' },
  { label: ',', cls: 'op', aria: 'فاصلة' }, { label: '±', cls: 'op' }, { label: '∞', cls: 'op' }, { label: '[', cls: 'op' }, { label: ']', cls: 'op' }, { label: '°', cls: 'op', aria: 'درجة' },
  { label: 'جا', insert: 'جا(', cls: 'op' }, { label: 'جتا', insert: 'جتا(', cls: 'op' }, { label: 'ظا', insert: 'ظا(', cls: 'op' }, { label: '{', cls: 'op' }, { label: '}', cls: 'op' }, { label: 'أو', insert: ' أو ', cls: 'op' },
  { label: '◀', act: 'left', cls: 'op', aria: 'حرّك المؤشر يساراً' }, { label: '▶', act: 'right', cls: 'op', aria: 'حرّك المؤشر يميناً' }, { label: 'z', cls: 'op' }, { label: '|', cls: 'op', aria: 'القيمة المطلقة' }, { label: 'مسح', act: 'clear', cls: 'op wide' },
];

/** Applies a key to a value at the caret; returns the new value and caret. */
export function applyKey(value: string, caret: number, k: Key): { value: string; caret: number } {
  const at = Math.max(0, Math.min(caret, value.length));
  if (k.act === 'back') return at === 0 ? { value, caret: 0 } : { value: value.slice(0, at - 1) + value.slice(at), caret: at - 1 };
  if (k.act === 'left') return { value, caret: Math.max(0, at - 1) };
  if (k.act === 'right') return { value, caret: Math.min(value.length, at + 1) };
  if (k.act === 'clear') return { value: '', caret: 0 };
  const ins = k.insert ?? k.label;
  return { value: value.slice(0, at) + ins + value.slice(at), caret: at + ins.length };
}

export function MathKeypad({ target, value, onChange, onDone }: { target: RefObject<HTMLInputElement | null>; value: string; onChange: (v: string) => void; onDone: () => void }) {
  const [layer, setLayer] = useState<0 | 1>(0);
  const press = (k: Key) => {
    const el = target.current;
    const caret = el?.selectionStart ?? value.length;
    const next = applyKey(value, caret, k);
    onChange(next.value);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus({ preventScroll: true });
      el.setSelectionRange(next.caret, next.caret);
    });
  };
  const keys = layer === 0 ? NUMBERS : MORE;
  return (
    <div className="mk-tray" role="group" aria-label="لوحة الرياضيات" onPointerDown={(e) => e.preventDefault() /* keep the field focused */}>
      <div>
        <div className="mk-bar">
          <button className="btn btn-ghost" style={{ minBlockSize: 40 }} onClick={() => setLayer(layer === 0 ? 1 : 0)}>
            {layer === 0 ? 'رموز وحروف' : 'أرقام'}
          </button>
          <button className="btn btn-primary" style={{ minBlockSize: 40 }} onClick={onDone}>تم</button>
        </div>
        <div className="mk-grid">
          {keys.map((k, i) => (
            <button key={`${layer}-${i}`} type="button" className={`mk-key ${k.cls ?? ''}`} aria-label={k.aria ?? k.label} onClick={() => press(k)}>
              {k.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
